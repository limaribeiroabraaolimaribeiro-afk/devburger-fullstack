import { AppError } from '../errors/AppError.js';
import { Order } from '../schemas/Order.js';
import {
  createOrder,
  serializeOrder,
  verifyPayment,
} from '../services/orderService.js';
import {
  orderSchema,
  orderStatusSchema,
  validate,
} from '../validators/index.js';
import { parseObjectId } from '../validators/parseId.js';

async function findOwnOrder(request) {
  const order = await Order.findById(parseObjectId(request.params.id));
  const allowed =
    order && (request.user.admin || order.user.id === request.user.id);
  // Pedido de outra pessoa responde 404 para não confirmar que ele existe.
  if (!allowed) throw new AppError('Pedido não encontrado.', 404);
  return order;
}

class OrderController {
  async store(request, response) {
    const { products } = await validate(orderSchema, request.body);
    const { order, clientSecret } = await createOrder(request.user, products);
    return response
      .status(201)
      .json({ order: serializeOrder(order), clientSecret });
  }

  /** Painel: a cozinha só vê pedidos com pagamento confirmado. */
  async index(_request, response) {
    const orders = await Order.find({ 'payment.status': 'paid' }).sort({
      createdAt: -1,
    });
    return response.json(orders.map(serializeOrder));
  }

  async show(request, response) {
    return response.json(serializeOrder(await findOwnOrder(request)));
  }

  async verify(request, response) {
    const order = await verifyPayment(await findOwnOrder(request));
    return response.json(serializeOrder(order));
  }

  async update(request, response) {
    const id = parseObjectId(request.params.id);
    const { status } = await validate(orderStatusSchema, request.body);

    const order = await Order.findOneAndUpdate(
      { _id: id, 'payment.status': 'paid' },
      { status },
      { returnDocument: 'after' },
    );
    if (!order) throw new AppError('Pedido pago não encontrado.', 404);
    return response.json(serializeOrder(order));
  }
}

export default new OrderController();
