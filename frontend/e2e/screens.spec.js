import { expect, test } from '@playwright/test';
import {
  ADMIN,
  createCustomer,
  expectNoOverflow,
  login,
  mockStripe,
  reachCheckout,
} from './support.js';

// Percorre todas as telas em cada tamanho, confere que nada estoura na
// horizontal e, com SCREENSHOTS=1, regrava as capturas em docs/screenshots.
const sizes = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'celular', viewport: { width: 360, height: 640 } },
];

for (const { name, viewport } of sizes) {
  test.describe(name, () => {
    test.use({ viewport });

    test('todas as telas', async ({ page, request }) => {
      test.slow();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });

      const shot = async (file) => {
        await page.waitForLoadState('networkidle');
        await expect(page.getByText('Carregando')).toHaveCount(0);
        await expect(page.locator('.Toastify__toast')).toHaveCount(0);
        await page.evaluate(async () => {
          window.scrollTo(0, 0);
          await document.fonts.load('20px "Road Rage"', 'ação');
          await document.fonts.ready;
        });
        await expectNoOverflow(page);
        if (process.env.SCREENSHOTS)
          await page.screenshot({
            path: `../docs/screenshots/${name}/${file}.png`,
            fullPage: true,
          });
      };

      await mockStripe(page);
      await page.goto('/login');
      await expect(page.getByPlaceholder('Digite seu e-mail')).toBeVisible();
      await expect(page.getByPlaceholder('Digite sua senha')).toBeVisible();
      await shot('01-login');
      await page.goto('/cadastro');
      for (const hint of [
        'Digite seu nome completo',
        'Digite seu e-mail',
        'Crie sua senha',
        'Confirme sua senha',
      ]) {
        await expect(page.getByPlaceholder(hint)).toBeVisible();
      }
      await shot('02-cadastro');
      await login(page, await createCustomer(request, 'Maria'));
      await page.goto('/');
      await shot('03-home');
      await page.goto('/cardapio');
      await shot('04-cardapio');
      await reachCheckout(page, ['X-Bacon', 'Batata Frita', 'Milk-shake']);
      await shot('06-pagamento');
      await page.goto('/carrinho');
      await shot('05-carrinho');
      await page.getByRole('button', { name: 'Finalizar pedido' }).click();
      await page.getByRole('button', { name: /^Pagar/ }).click();
      await expect(page.getByText('Aprovado')).toBeVisible();
      await shot('07-confirmacao');

      await page.getByRole('button', { name: 'Sair' }).click();
      await login(page, ADMIN);
      await page
        .getByRole('button', { name: /^Ver itens/ })
        .first()
        .click();
      await shot('08-admin-pedidos');
      await page.goto('/admin/produtos');
      await shot('09-admin-produtos');
      await page.goto('/admin/produtos/novo');
      await shot('10-admin-novo-produto');
      await page.goto('/admin/produtos');
      await page.getByRole('link', { name: 'Editar X-Bacon' }).click();
      await shot('11-admin-editar-produto');

      expect(errors).toEqual([]);
    });
  });
}
