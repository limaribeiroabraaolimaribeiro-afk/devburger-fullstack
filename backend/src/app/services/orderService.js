import { env } from '../../config/env.js';
import { getStripe } from '../../config/stripe.js';
import { AppError } from '../errors/AppError.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Order } from '../schemas/Order.js';
import { fileUrl } from './fileUrl.js';

const CURRENCY = 'brl';

export function serializeOrder(order) {
  const { _id, products, __v, payment, ...rest } = order.toObject();
  return {
    id: String(_id),
    ...rest,
    payment: { status: payment.status },
    products: products.map(({ path, ...item }) => ({
      ...item,
      url: fileUrl(path),
    })),
  };
}

/** Monta os itens com nome e preço do banco, nunca com o que veio do cliente. */
async function buildItems(requested) {
  const quantities = new Map();
  for (const { id, quantity } of requested) {
    quantities.set(id, (quantities.get(id) ?? 0) + quantity);
  }

  const products = await Product.findAll({
    where: { id: [...quantities.keys()] },
    include: { model: Category, as: 'category' },
  });
  if (products.length !== quantities.size) {
    throw new AppError('Um dos produtos não está mais disponível.', 400);
  }

  return products.map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    category: product.category.name,
    path: product.path,
    quantity: quantities.get(product.id),
  }));
}

/** Cria o pedido (pagamento pendente) e a intenção de pagamento no Stripe. */
export async function createOrder(user, requested) {
  const stripe = getStripe();
  const products = await buildItems(requested);
  const subtotal = products.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = env.DELIVERY_FEE;

  const order = await Order.create({
    user: { id: user.id, name: user.name },
    products,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  });

  try {
    const intent = await stripe.paymentIntents.create(
      {
        amount: order.total,
        currency: CURRENCY,
        // Os métodos são definidos no Dashboard do Stripe (API dinâmica).
        metadata: { orderId: String(order._id) },
      },
      { idempotencyKey: `order-${order._id}` },
    );
    order.payment.intentId = intent.id;
    await order.save();
    return { order, clientSecret: intent.client_secret };
  } catch (error) {
    await order.deleteOne();
    console.error('Falha ao criar a intenção de pagamento:', error.message);
    throw new AppError('Não foi possível iniciar o pagamento.', 502);
  }
}

function paymentStatusFrom(intent) {
  if (intent.status === 'succeeded') return 'paid';
  if (intent.status === 'processing') return 'processing';
  if (intent.status === 'canceled') return 'canceled';
  if (intent.last_payment_error) return 'failed';
  return 'pending';
}

/**
 * Atualiza o pagamento do pedido a partir da intenção obtida do Stripe.
 * O navegador apenas avisa que terminou; quem decide se foi pago é o Stripe.
 */
export async function applyIntent(order, intent) {
  const matches =
    intent.id === order.payment.intentId &&
    intent.metadata?.orderId === String(order._id) &&
    intent.amount === order.total &&
    intent.currency === CURRENCY;
  if (!matches) {
    throw new AppError('O pagamento não corresponde a este pedido.', 409);
  }

  // O filtro impede que um evento atrasado desfaça um pagamento já confirmado.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, 'payment.status': { $ne: 'paid' } },
    { 'payment.status': paymentStatusFrom(intent) },
    { returnDocument: 'after' },
  );
  return updated ?? Order.findById(order._id);
}

export async function verifyPayment(order) {
  if (order.payment.status === 'paid') return order;

  let intent;
  try {
    intent = await getStripe().paymentIntents.retrieve(order.payment.intentId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Falha ao consultar o Stripe:', error.message);
    throw new AppError('Não foi possível verificar o pagamento.', 502);
  }
  return applyIntent(order, intent);
}
