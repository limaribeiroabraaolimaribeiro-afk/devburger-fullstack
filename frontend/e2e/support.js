import { expect } from '@playwright/test';

export const API = 'http://localhost:3101';
const FAKE_STRIPE = 'http://localhost:12112';

export const ADMIN = { email: 'admin@teste.local', password: 'senha-admin' };

/**
 * Substitui o Stripe.js por um dublê e escolhe o resultado do próximo pagamento:
 * 'succeeded', 'processing' ou 'declined'. Nenhuma chamada sai para o Stripe.
 */
export async function mockStripe(page, initial = 'succeeded') {
  const control = { outcome: initial };
  await page.exposeFunction('fakeConfirm', async (clientSecret) => {
    const id = clientSecret.split('_secret_')[0];
    control.settle = (outcome) => fetch(`${FAKE_STRIPE}/test/${id}/${outcome}`);
    await control.settle(control.outcome);
    return control.outcome;
  });
  await page.route('https://js.stripe.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.Stripe = () => {
        let secret;
        const element = () => {
          const handlers = {};
          return {
            mount(node) {
              node.textContent = '[Stripe simulado: formulário do cartão]';
              setTimeout(() => handlers.ready && handlers.ready({}), 0);
            },
            on(name, fn) { handlers[name] = fn; return this; },
            once() {}, off() {}, update() {}, destroy() {}, unmount() {},
          };
        };
        return {
          elements(options) { secret = options.clientSecret; return {
            create: element, getElement: () => null, update() {}, submit: async () => ({}), on() {}, off() {},
          }; },
          createToken() {}, createPaymentMethod() {}, confirmCardPayment() {},
          _registerWrapper() {}, registerAppInfo() {},
          async confirmPayment() {
            const outcome = await window.fakeConfirm(secret);
            return outcome === 'declined'
              ? { error: { message: 'Seu cartão foi recusado.' } }
              : {};
          },
        };
      };`,
    }),
  );
  return control;
}

export async function login(page, { email, password }) {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).not.toHaveURL(/login/);
}

export async function createCustomer(request, name = 'Cliente Teste') {
  const customer = {
    name,
    email: `${crypto.randomUUID()}@teste.local`,
    password: 'senha123',
  };
  expect((await request.post(`${API}/users`, { data: customer })).ok()).toBe(
    true,
  );
  return customer;
}

export const addToCart = (page, name) =>
  page.getByRole('button', { name: `Adicionar ${name} ao carrinho` }).click();

export async function reachCheckout(page, products = ['X-Burger']) {
  await page.goto('/cardapio');
  for (const name of products) await addToCart(page, name);
  await page.getByRole('link', { name: /^Carrinho/ }).click();
  await page.getByRole('button', { name: 'Finalizar pedido' }).click();
  await expect(page).toHaveURL(/checkout/);
}

export async function expectNoOverflow(page) {
  const [content, viewport] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(content, `overflow horizontal em ${page.url()}`).toBeLessThanOrEqual(
    viewport,
  );
}
