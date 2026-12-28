import { expect, test } from '@playwright/test';
import {
  addToCart,
  API,
  createCustomer,
  login,
  mockStripe,
  reachCheckout,
} from './support.js';

test('cadastro valida os campos, recusa e-mail repetido e leva ao login', async ({
  page,
  request,
}) => {
  const existing = await createCustomer(request);
  await page.goto('/cadastro');
  const submit = page.getByRole('button', { name: 'Criar conta' });

  await submit.click();
  await expect(page.getByText('O nome é obrigatório')).toBeVisible();

  await page.getByLabel('Nome').fill('Maria');
  await page.getByLabel('E-mail').fill(existing.email);
  await page.getByLabel('Senha', { exact: true }).fill('senha123');
  await page.getByLabel('Confirmar senha').fill('outra');
  await submit.click();
  await expect(page.getByText('As senhas devem ser iguais')).toBeVisible();

  await page.getByLabel('Confirmar senha').fill('senha123');
  await submit.click();
  await expect(
    page.getByText('Este e-mail já está cadastrado.').first(),
  ).toBeVisible();

  const email = `${crypto.randomUUID()}@teste.local`;
  await page.getByLabel('E-mail').fill(email);
  await submit.click();
  await expect(page).toHaveURL(/login/);

  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill('errada');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();

  await page.getByLabel('Senha').fill('senha123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('banner')).toContainText('Olá, Maria');
  await page.reload();
  await expect(page.getByRole('banner')).toContainText('Olá, Maria');
});

test('home leva da categoria ao cardápio filtrado', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Ofertas do dia' }),
  ).toBeVisible();
  await page
    .getByRole('region', { name: 'Categorias' })
    .getByRole('link', { name: 'Hambúrgueres' })
    .click();
  await expect(page).toHaveURL(/cardapio\?categoria=\d+/);
  await expect(page.getByRole('heading', { name: 'X-Burger' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Brownie' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Todas' }).click();
  await expect(page.getByRole('heading', { name: 'Brownie' })).toBeVisible();
});

test('carrinho: quantidade, remoção, total e persistência', async ({
  page,
}) => {
  await page.goto('/cardapio');
  await addToCart(page, 'X-Burger');
  await addToCart(page, 'Batata Frita');
  await page.goto('/carrinho');
  await page.getByRole('button', { name: 'Aumentar X-Burger' }).click();

  // 2 x 24,90 + 16,90 + 5,00
  const total = page.locator('dd.total');
  await expect(total).toHaveText(/71,70/);
  await page.reload();
  await expect(total).toHaveText(/71,70/);

  await page.getByRole('button', { name: 'Diminuir X-Burger' }).click();
  await expect(
    page.getByRole('button', { name: 'Diminuir X-Burger' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Remover Batata Frita' }).click();
  await expect(total).toHaveText(/29,90/);
  await page.getByRole('button', { name: 'Remover X-Burger' }).click();
  await expect(page.getByText('Seu carrinho está vazio.')).toBeVisible();
});

test('visitante precisa entrar para finalizar e não perde o carrinho', async ({
  page,
  request,
}) => {
  const customer = await createCustomer(request);
  await page.goto('/cardapio');
  await addToCart(page, 'X-Burger');
  await page.goto('/carrinho');
  await page.getByRole('button', { name: 'Finalizar pedido' }).click();
  await expect(page).toHaveURL(/login/);
  await page.getByLabel('E-mail').fill(customer.email);
  await page.getByLabel('Senha').fill(customer.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/carrinho/);
  await expect(
    page.getByRole('cell', { name: 'X-Burger', exact: true }),
  ).toBeVisible();
});

test('cartão recusado permite tentar de novo e aprovar', async ({
  page,
  request,
}) => {
  const stripe = await mockStripe(page, 'declined');
  await login(page, await createCustomer(request));
  await reachCheckout(page);

  const pay = page.getByRole('button', { name: /^Pagar/ });
  await expect(pay).toHaveText(/29,90/);
  await pay.click();
  await expect(page.getByRole('alert')).toHaveText('Seu cartão foi recusado.');

  await page.reload();
  stripe.outcome = 'succeeded';
  await pay.click();
  await expect(
    page.getByRole('heading', { name: 'Pagamento efetuado com sucesso!' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Carrinho, 0 itens' }),
  ).toBeVisible();

  // Recarregar a confirmação não pode apagar uma compra nova.
  const confirmation = page.url();
  await page.goto('/cardapio');
  await addToCart(page, 'Brownie');
  await page.goto(confirmation);
  await expect(page.getByText('Aprovado')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Carrinho, 1 item' }),
  ).toBeVisible();
});

test('pagamento em processamento é atualizado sozinho', async ({
  page,
  request,
}) => {
  const stripe = await mockStripe(page, 'processing');
  await login(page, await createCustomer(request));
  await reachCheckout(page);
  await page.getByRole('button', { name: /^Pagar/ }).click();
  await expect(
    page.getByRole('heading', { name: 'Pagamento em processamento' }),
  ).toBeVisible();
  await stripe.settle('succeeded');
  await expect(
    page.getByRole('heading', { name: 'Pagamento efetuado com sucesso!' }),
  ).toBeVisible({ timeout: 10_000 });
});

test('forjar a URL de sucesso não aprova o pedido', async ({
  page,
  request,
}) => {
  await mockStripe(page);
  await login(page, await createCustomer(request));
  await reachCheckout(page);
  const id = await page.evaluate(() => history.state.usr.order.id);
  await page.goto(`/pagamento/retorno?pedido=${id}&redirect_status=succeeded`);
  await expect(
    page.getByRole('heading', { name: 'O pagamento não foi concluído' }),
  ).toBeVisible();
});

test('API fora do ar mostra erro e permite tentar de novo', async ({
  page,
}) => {
  await page.route(`${API}/products`, (route) => route.abort());
  await page.goto('/cardapio');
  await expect(page.getByRole('alert')).toContainText(
    'Não foi possível falar com o servidor',
  );
  await page.unroute(`${API}/products`);
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByRole('heading', { name: 'X-Burger' })).toBeVisible();
});

test('token inválido encerra a sessão', async ({ page, request }) => {
  await login(page, await createCustomer(request));
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('devburger:user'));
    localStorage.setItem(
      'devburger:user',
      JSON.stringify({ ...user, token: 'x.y.z' }),
    );
  });
  await page.goto('/pagamento/retorno?pedido=000000000000000000000000');
  await expect(page).toHaveURL(/login/);
  await expect(page.getByText('Sua sessão expirou.')).toBeVisible();
});
