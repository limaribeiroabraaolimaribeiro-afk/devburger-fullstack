import Stripe from 'stripe';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Order } from '../src/app/schemas/Order.js';
import { closeDatabases, connectDatabases } from '../src/database/index.js';
import { createFakeStripe } from './fakeStripe.js';
import { api, createCatalog, login, resetDatabases } from './helpers.js';

const stripe = createFakeStripe();
let client;
let admin;
let catalog;

beforeAll(async () => {
  await stripe.start();
  await connectDatabases();
});
beforeEach(async () => {
  stripe.state.down = false;
  await resetDatabases();
  [client, admin] = [await login(), await login({ admin: true })];
  catalog = await createCatalog();
});
afterAll(async () => {
  await closeDatabases();
  await stripe.stop();
});

const order = (products, user = client) =>
  api.post('/orders').set(user.auth).send({ products });
const verify = (id, user = client) =>
  api.post(`/orders/${id}/verify-payment`).set(user.auth);
const setStatus = (id, status, user = admin) =>
  api.patch(`/orders/${id}/status`).set(user.auth).send({ status });

async function place() {
  const { body } = await order([{ id: catalog.burger.id, quantity: 1 }]);
  const { payment } = await Order.findById(body.order.id);
  return { ...body.order, intent: stripe.state.intents.get(payment.intentId) };
}

describe('criação do pedido', () => {
  it('calcula o total no servidor e ignora preço enviado', async () => {
    const response = await order([
      { id: catalog.burger.id, quantity: 2, price: 1 },
      { id: catalog.fries.id, quantity: 1, price: 1 },
    ]);
    expect(response.status).toBe(201);
    expect(response.body.order).toMatchObject({
      subtotal: 6050,
      deliveryFee: 500,
      total: 6550,
      status: 'Pedido Realizado',
      payment: { status: 'pending' },
      user: { id: client.id, name: 'Cliente Teste' },
    });

    const saved = await Order.findById(response.body.order.id);
    const intent = stripe.state.intents.get(saved.payment.intentId);
    expect(intent).toMatchObject({ amount: 6550, currency: 'brl' });
    expect(response.body.clientSecret).toBe(intent.client_secret);
  });

  it('soma linhas repetidas do mesmo produto', async () => {
    const item = { id: catalog.fries.id, quantity: 1 };
    const { body } = await order([item, item]);
    expect(body.order.products).toHaveLength(1);
    expect(body.order.subtotal).toBe(2100);
  });

  it.each([
    ['carrinho vazio', () => []],
    ['quantidade zero', () => [{ id: catalog.burger.id, quantity: 0 }]],
    ['quantidade negativa', () => [{ id: catalog.burger.id, quantity: -1 }]],
    ['quantidade fracionada', () => [{ id: catalog.burger.id, quantity: 1.5 }]],
    ['id malformado', () => [{ id: 'abc', quantity: 1 }]],
    ['produto inexistente', () => [{ id: client.id, quantity: 1 }]],
  ])('recusa %s', async (_case, products) => {
    expect((await order(products())).status).toBe(400);
    expect(await Order.countDocuments()).toBe(0);
  });

  it('exige login', async () => {
    expect((await api.post('/orders').send({})).status).toBe(401);
  });

  it('não deixa pedido salvo quando o Stripe falha', async () => {
    stripe.state.down = true;
    const response = await order([{ id: catalog.burger.id, quantity: 1 }]);
    expect(response.status).toBe(502);
    expect(await Order.countDocuments()).toBe(0);
  });
});

describe('verificação do pagamento', () => {
  it('só marca como pago quando o Stripe confirma', async () => {
    const { id, intent } = await place();
    expect((await verify(id)).body.payment.status).toBe('pending');

    intent.status = 'processing';
    expect((await verify(id)).body.payment.status).toBe('processing');

    intent.status = 'requires_payment_method';
    intent.last_payment_error = { code: 'card_declined' };
    expect((await verify(id)).body.payment.status).toBe('failed');

    intent.status = 'succeeded';
    expect((await verify(id)).body.payment.status).toBe('paid');
  });

  it('recusa intenção com valor ou pedido divergente', async () => {
    const { id, intent } = await place();
    intent.status = 'succeeded';
    intent.amount = 1;
    expect((await verify(id)).status).toBe(409);
    intent.amount = 3000;
    intent.metadata.orderId = 'outro';
    expect((await verify(id)).status).toBe(409);
    expect((await Order.findById(id)).payment.status).toBe('pending');
  });

  it('cliente não vê nem verifica o pedido de outro', async () => {
    const { id } = await place();
    const other = await login();
    const get = (user) => api.get(`/orders/${id}`).set(user.auth);
    expect((await get(client)).status).toBe(200);
    expect((await get(admin)).status).toBe(200);
    expect((await get(other)).status).toBe(404);
    expect((await verify(id, other)).status).toBe(404);
  });
});

describe('webhook', () => {
  const post = (type, intent, secret = process.env.STRIPE_WEBHOOK_SECRET) => {
    const payload = JSON.stringify({
      id: 'evt_1',
      object: 'event',
      type,
      data: { object: intent },
    });
    const signature = Stripe.webhooks.generateTestHeaderString({
      payload,
      secret,
    });
    return api
      .post('/webhooks/stripe')
      .set('Content-Type', 'application/json')
      .set('Stripe-Signature', signature)
      .send(payload);
  };

  it('confirma com assinatura válida e ignora evento atrasado', async () => {
    const { id, intent } = await place();
    const paid = { ...intent, status: 'succeeded' };
    expect((await post('payment_intent.succeeded', paid)).status).toBe(200);
    expect((await Order.findById(id)).payment.status).toBe('paid');

    const late = { ...intent, status: 'processing' };
    expect((await post('payment_intent.processing', late)).status).toBe(200);
    expect((await Order.findById(id)).payment.status).toBe('paid');
  });

  it('recusa assinatura falsa', async () => {
    const { id, intent } = await place();
    const paid = { ...intent, status: 'succeeded' };
    const forged = await post('payment_intent.succeeded', paid, 'whsec_falso');
    expect(forged.status).toBe(400);
    expect((await Order.findById(id)).payment.status).toBe('pending');
  });
});

describe('painel administrativo', () => {
  it('lista só pedidos pagos, do mais novo para o mais antigo', async () => {
    const first = await place();
    const second = await place();
    await place();
    for (const { id, intent } of [first, second]) {
      intent.status = 'succeeded';
      await verify(id);
    }
    const { body } = await api.get('/orders').set(admin.auth);
    expect(body.map((item) => item.id)).toEqual([second.id, first.id]);
    expect(body[0].payment).toEqual({ status: 'paid' });
  });

  it('atualiza a situação de pedido pago', async () => {
    const { id, intent } = await place();
    expect((await setStatus(id, 'Em Preparação')).status).toBe(404);

    intent.status = 'succeeded';
    await verify(id);
    for (const status of [
      'Em Preparação',
      'Pedido Pronto',
      'Pedido a Caminho',
      'Entregue',
    ]) {
      const response = await setStatus(id, status);
      expect(response.status).toBe(200);
      expect(response.body.status).toBe(status);
    }
    expect((await setStatus(id, 'Voando')).status).toBe(400);
    expect((await setStatus('abc', 'Entregue')).status).toBe(404);
    expect((await setStatus(id, 'Entregue', client)).status).toBe(403);
  });

  it('pedido antigo preserva o preço da compra', async () => {
    const { id } = await place();
    await catalog.burger.update({ price: 9900 });
    const { body } = await api.get(`/orders/${id}`).set(client.auth);
    expect(body.products[0].price).toBe(2500);
  });
});
