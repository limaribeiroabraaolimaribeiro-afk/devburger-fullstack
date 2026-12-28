import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeDatabases, connectDatabases } from '../src/database/index.js';
import {
  api,
  createCatalog,
  listUploads,
  login,
  PNG,
  png,
  resetDatabases,
} from './helpers.js';

let admin;

beforeAll(connectDatabases);
beforeEach(async () => {
  await resetDatabases();
  admin = await login({ admin: true });
});
afterAll(closeDatabases);

const send = (method, url, fields, file = png) => {
  const request = api[method](url).set(admin.auth);
  for (const [key, value] of Object.entries(fields)) {
    request.field(key, String(value));
  }
  return file ? request.attach('file', ...file) : request;
};

describe('categorias', () => {
  it('cria com imagem, lista e serve o arquivo', async () => {
    const created = await send('post', '/categories', { name: 'Bebidas' });
    expect(created.status).toBe(201);

    const { body } = await api.get('/categories');
    expect(body.map((item) => item.name)).toEqual(['Bebidas']);

    const image = await api.get(new URL(body[0].url).pathname);
    expect(image.status).toBe(200);
    expect(image.headers['content-type']).toBe('image/png');
    expect(Buffer.compare(image.body, PNG)).toBe(0);
  });

  it('recusa nome repetido e falta de imagem', async () => {
    await send('post', '/categories', { name: 'Bebidas' });
    const repeated = await send('post', '/categories', { name: 'Bebidas' });
    const noImage = await send('post', '/categories', { name: 'Outra' }, null);
    expect(repeated.status).toBe(409);
    expect(noImage.status).toBe(400);
  });

  it('atualiza o nome, aceita o próprio nome e recusa o de outra', async () => {
    const { body: a } = await send('post', '/categories', { name: 'A' });
    await send('post', '/categories', { name: 'B' });
    const url = `/categories/${a.id}`;
    expect((await send('put', url, { name: 'A' }, null)).status).toBe(200);
    expect((await send('put', url, { name: 'B' }, null)).status).toBe(409);
    const renamed = await send('put', url, { name: 'C' }, null);
    expect(renamed.body).toMatchObject({ name: 'C', url: a.url });
    expect((await send('put', '/categories/99999', {}, null)).status).toBe(404);
  });
});

describe('produtos', () => {
  it('cria, lista com categoria e consulta por id', async () => {
    const { category } = await createCatalog();
    const created = await send('post', '/products', {
      name: 'X-Tudo',
      price: 3990,
      category_id: category.id,
      offer: true,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      name: 'X-Tudo',
      price: 3990,
      offer: true,
      category: { id: category.id, name: 'Lanches' },
    });

    const list = await api.get('/products');
    expect(list.body).toHaveLength(3);
    const one = await api.get(`/products/${created.body.id}`);
    expect(one.body.name).toBe('X-Tudo');
    expect((await api.get('/products/abc')).status).toBe(404);
  });

  it('edita só os campos enviados e permite desligar a oferta', async () => {
    const { burger } = await createCatalog();
    await burger.update({ offer: true });
    const url = `/products/${burger.id}`;
    const edited = await send('put', url, { offer: false }, null);
    expect(edited.status).toBe(200);
    expect(edited.body).toMatchObject({
      name: 'Burger',
      price: 2500,
      offer: false,
      path: 'p.png',
    });
    const newImage = await send('put', url, {});
    expect(newImage.body.path).not.toBe('p.png');
  });

  it.each([
    ['preço zero', { price: 0 }],
    ['preço negativo', { price: -5 }],
    ['preço fracionado', { price: 10.5 }],
    ['preço não numérico', { price: 'abc' }],
    ['nome vazio', { name: ' ' }],
    ['categoria inexistente', { category_id: 99999 }],
  ])('recusa %s e não deixa arquivo órfão', async (_case, change) => {
    const { category, burger } = await createCatalog();
    const files = (await listUploads()).length;
    const valid = { name: 'Novo', price: 1000, category_id: category.id };
    const created = await send('post', '/products', { ...valid, ...change });
    const edited = await send('put', `/products/${burger.id}`, change);
    expect(created.status).toBe(400);
    expect(edited.status).toBe(400);
    expect(await listUploads()).toHaveLength(files);
  });
});

describe('upload', () => {
  const fields = { name: 'Arquivo' };
  const file = (content, filename, contentType) => [
    content,
    { filename, contentType },
  ];

  it.each([
    ['tipo não permitido', file(Buffer.from('oi'), 'a.txt', 'text/plain')],
    [
      'conteúdo disfarçado de imagem',
      file(Buffer.from('<script>'), 'a.png', 'image/png'),
    ],
    [
      'arquivo acima de 5 MB',
      file(Buffer.alloc(5 * 1024 * 1024 + 1), 'a.png', 'image/png'),
    ],
  ])('recusa %s', async (_case, attachment) => {
    const response = await send('post', '/categories', fields, attachment);
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/imagem/);
  });
});
