import { expect, test } from '@playwright/test';
import {
  ADMIN,
  API,
  createCustomer,
  login,
  mockStripe,
  reachCheckout,
} from './support.js';

const image = {
  name: 'foto.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  ),
};

test('cliente comum e visitante não entram no painel', async ({
  page,
  request,
}) => {
  await page.goto('/admin/pedidos');
  await expect(page).toHaveURL(/login/);

  const customer = await createCustomer(request);
  await login(page, customer);
  await page.goto('/admin/pedidos');
  await expect(
    page.getByRole('heading', { name: 'Bem-vindo(a)!' }),
  ).toBeVisible();

  // Mesmo adulterando o navegador, a API recusa.
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('devburger:user'));
    localStorage.setItem(
      'devburger:user',
      JSON.stringify({ ...user, admin: true }),
    );
  });
  await page.goto('/admin/pedidos');
  await expect(page.getByRole('alert')).toContainText(
    'Acesso restrito a administradores.',
  );
});

test('admin expande, filtra e muda a situação do pedido', async ({
  page,
  request,
}) => {
  await mockStripe(page);
  const name = `Compradora ${Date.now()}`;
  await login(page, await createCustomer(request, name));
  await reachCheckout(page, ['X-Burger', 'Batata Frita']);
  await page.getByRole('button', { name: /^Pagar/ }).click();
  await expect(page.getByText('Aprovado')).toBeVisible();
  await page.getByRole('button', { name: 'Sair' }).click();

  await login(page, ADMIN);
  await expect(page).toHaveURL(/admin\/pedidos/);
  const row = page.getByTestId('order-row').filter({ hasText: name });
  await row.getByRole('button', { name: /^Ver itens/ }).click();
  const details = page.getByRole('table', { name: 'Itens do pedido' });
  await expect(details).toContainText('X-Burger');
  await expect(details).toContainText('Entradas');

  await row.getByRole('combobox').press('ArrowDown');
  await page.getByRole('option', { name: 'Em Preparação' }).click();
  await expect(page.getByText('Situação atualizada.')).toBeVisible();

  const filters = page.getByRole('group', { name: 'Filtrar por situação' });
  await filters.getByRole('button', { name: 'Entregue' }).click();
  await expect(row).toHaveCount(0);
  await filters.getByRole('button', { name: 'Em Preparação' }).click();
  await expect(row).toBeVisible();

  await page.reload();
  await expect(row).toContainText('Em Preparação');
});

test('admin cria produto com imagem, edita e o cardápio reflete', async ({
  page,
  request,
}) => {
  const name = `Lanche ${Date.now()}`;
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Adicionar produto' }).click();

  const save = page.getByRole('button', { name: 'Adicionar produto' });
  await save.click();
  for (const message of [
    'O nome é obrigatório',
    'Informe um preço válido, ex.: 29,90',
    'Escolha uma imagem',
    'Escolha uma categoria',
  ])
    await expect(page.getByText(message)).toBeVisible();

  await page.getByLabel('Nome').fill(name);
  await page.getByLabel('Preço (R$)').fill('19,90');
  await page.getByLabel(/Upload do produto/).setInputFiles(image);
  await page.getByLabel('Categoria').press('ArrowDown');
  await page.getByRole('option', { name: 'Bebidas' }).click();
  await save.click();
  await expect(page).toHaveURL(/admin\/produtos$/);
  await expect(page.getByRole('row', { name })).toContainText('19,90');

  await page.getByRole('link', { name: `Editar ${name}` }).click();
  await expect(page.getByLabel('Nome')).toHaveValue(name);
  await expect(page.getByLabel('Preço (R$)')).toHaveValue('19,90');
  await expect(page.locator('form')).toContainText('Bebidas');
  await page.getByLabel('Preço (R$)').fill('21,50');
  await page.getByLabel('Produto em oferta?').check();
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByRole('row', { name })).toContainText('21,50');

  const products = await (await request.get(`${API}/products`)).json();
  const saved = products.find((product) => product.name === name);
  expect(saved).toMatchObject({ price: 2150, offer: true });
  expect((await request.get(saved.url)).ok()).toBe(true);

  await page.goto('/');
  // Por texto: o carrossel usa aria-hidden nos itens fora da área visível.
  await expect(
    page.getByRole('region', { name: 'Ofertas do dia' }).getByText(name),
  ).toBeAttached();
});
