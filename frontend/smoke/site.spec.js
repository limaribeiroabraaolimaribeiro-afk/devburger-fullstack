import { expect, test } from '@playwright/test';

// Caminhos relativos (sem "/" inicial) para respeitar o caminho base.
// Cria uma conta de teste no banco do site verificado.
test('cadastro, login, cardápio e carrinho no site publicado', async ({
  page,
}) => {
  const email = `teste-${Date.now()}@exemplo.com`;
  await page.goto('cadastro'); // rota aberta direto, como num link compartilhado
  await page.getByLabel('Nome').fill('Teste do Site');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill('senha123');
  await page.getByLabel('Confirmar senha').fill('senha123');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill('senha123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('banner')).toContainText('Olá, Teste do Site');

  await page.getByRole('link', { name: 'Cardápio' }).click();
  await page
    .getByRole('button', { name: 'Adicionar X-Burger ao carrinho' })
    .click();
  const image = page.locator('article img').first();
  await expect
    .poll(() => image.evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);

  await page.getByRole('link', { name: 'Carrinho, 1 item' }).click();
  await expect(page).toHaveURL(
    new URL('carrinho', test.info().project.use.baseURL).href,
  );
  await page.reload();
  await expect(
    page.getByRole('cell', { name: 'X-Burger', exact: true }),
  ).toBeVisible();
  await expect(page.locator('dd.total')).toHaveText(/29,90/);
});
