import mongoose from 'mongoose';

export const ORDER_STATUS = [
  'Pedido Realizado',
  'Em Preparação',
  'Pedido Pronto',
  'Pedido a Caminho',
  'Entregue',
];

export const PAYMENT_STATUS = [
  'pending',
  'processing',
  'paid',
  'failed',
  'canceled',
];

// Os dados do produto são copiados para o pedido: se o preço ou o nome mudar
// amanhã, o pedido de hoje continua mostrando o que o cliente comprou.
const OrderItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    path: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false, id: false },
);

const OrderSchema = new mongoose.Schema(
  {
    user: {
      id: { type: String, required: true, index: true },
      name: { type: String, required: true },
    },
    products: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUS, default: ORDER_STATUS[0] },
    payment: {
      intentId: { type: String, index: true },
      status: { type: String, enum: PAYMENT_STATUS, default: 'pending' },
    },
  },
  { timestamps: true },
);

export const Order = mongoose.model('Order', OrderSchema);
