import { orderCategories } from '../src/utils/categories.js';
import { beforeEach, describe, expect, it } from 'vitest';
import { cartCount, cartReducer, cartSubtotal } from '../src/utils/cart.js';
import { centsToInput, formatCents, parseToCents } from '../src/utils/money.js';
import { consumeOrder, rememberOrder } from '../src/utils/pendingOrder.js';
import { productSchema } from '../src/utils/productSchema.js';
import { readStorage } from '../src/utils/storage.js';

beforeEach(() => localStorage.clear());

describe('dinheiro', () => {
  it.each([
    ['29,90', 2990],
    ['29.90', 2990],
    ['29', 2900],
    ['29,9', 2990],
    ['1.234,56', 123456],
    ['1.234', 123400],
    ['R$ 19,99', 1999],
  ])('%s vira %i centavos', (text, cents) => {
    expect(parseToCents(text)).toBe(cents);
  });

  it.each(['', 'abc', '1,2,3', '-5', '1,234', undefined])('recusa %s', (text) =>
    expect(parseToCents(text)).toBeNaN(),
  );

  it('formata em reais e volta para o campo sem perder valor', () => {
    expect(formatCents(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56');
    expect(parseToCents(centsToInput(1999))).toBe(1999);
  });
});

describe('carrinho', () => {
  const burger = { id: 'a', name: 'X-Burger', price: 2490, url: 'u' };
  const fries = { id: 'b', name: 'Batata', price: 1690, url: 'v' };
  const run = (...actions) => actions.reduce(cartReducer, []);

  it('soma quantidades do mesmo produto e calcula o subtotal', () => {
    const items = run(
      { type: 'add', product: burger },
      { type: 'add', product: fries },
      { type: 'add', product: burger },
    );
    expect(items).toHaveLength(2);
    expect(cartCount(items)).toBe(3);
    expect(cartSubtotal(items)).toBe(6670);
  });

  it('mantém a quantidade entre 1 e 99', () => {
    const add = { type: 'add', product: burger };
    expect(run(add, { type: 'change', id: 'a', by: -5 })[0].quantity).toBe(1);
    expect(run(add, { type: 'change', id: 'a', by: 500 })[0].quantity).toBe(99);
  });

  it('atualiza preço antigo e remove produto que não existe mais', () => {
    const items = run(
      { type: 'add', product: burger },
      { type: 'add', product: fries },
      { type: 'sync', products: [{ ...burger, price: 3000 }] },
    );
    expect(items).toEqual([{ ...burger, price: 3000, quantity: 1 }]);
  });

  it('remove e limpa', () => {
    const add = { type: 'add', product: burger };
    expect(run(add, { type: 'remove', id: 'a' })).toEqual([]);
    expect(run(add, { type: 'clear' })).toEqual([]);
  });
});

it('o pedido pendente só é consumido uma vez', () => {
  rememberOrder('1');
  expect(consumeOrder('2')).toBe(false);
  expect(consumeOrder('1')).toBe(true);
  expect(consumeOrder('1')).toBe(false);
});

it('armazenamento corrompido devolve o valor padrão', () => {
  localStorage.setItem('x', '{quebrado');
  expect(readStorage('x', [])).toEqual([]);
});

describe('validação do produto', () => {
  const image = [{ type: 'image/png', size: 10 }];
  const valid = {
    name: 'X',
    price: '10,50',
    category: { id: 1 },
    offer: false,
    file: image,
  };
  const errors = (data, editing = false) =>
    productSchema(editing)
      .validate(data, { abortEarly: false })
      .then(() => [])
      .catch((error) => error.inner.map(({ path }) => path));

  it('converte o preço e exige imagem só ao criar', async () => {
    expect((await productSchema(false).validate(valid)).price).toBe(1050);
    expect(await errors({ ...valid, file: undefined })).toEqual(['file']);
    expect(await errors({ ...valid, file: undefined }, true)).toEqual([]);
  });

  it('recusa preço zero, tipo e tamanho de arquivo', async () => {
    expect(await errors({ ...valid, price: '0' })).toEqual(['price']);
    expect(await errors({ ...valid, category: null })).toEqual(['category']);
    for (const file of [
      { type: 'application/pdf', size: 1 },
      { type: 'image/png', size: 6e6 },
    ])
      expect(await errors({ ...valid, file: [file] })).toEqual(['file']);
  });
});

describe('ordem visual das categorias', () => {
  it('segue a referência e mantém as categorias desconhecidas no final sem alterar a lista original', () => {
    const items = [
      { name: 'Hambúrgueres' },
      { name: 'Bebidas' },
      { name: 'Entradas' },
      { name: 'Outros' },
      { name: 'Sobremesas' },
    ];
    expect(orderCategories(items).map(({ name }) => name)).toEqual([
      'Entradas',
      'Hambúrgueres',
      'Bebidas',
      'Sobremesas',
      'Outros',
    ]);
    expect(items[0].name).toBe('Hambúrgueres');
    expect(orderCategories()).toEqual([]);
  });
});
