import { env } from '../../config/env.js';
import { getStripe } from '../../config/stripe.js';
import { AppError } from '../errors/AppError.js';
import { Order } from '../schemas/Order.js';
import { applyIntent } from '../services/orderService.js';

/**
 * Melhoria opcional: confirma o pagamento mesmo se o cliente fechar a aba
 * antes de voltar para a loja.
 */
class WebhookController {
  async handle(request, response) {
    if (!env.STRIPE_WEBHOOK_SECRET) {
      throw new AppError('Webhook não configurado.', 503);
    }

    let event;
    try {
      event = getStripe().webhooks.constructEvent(
        request.body,
        request.headers['stripe-signature'],
        env.STRIPE_WEBHOOK_SECRET,
      );
    } catch {
      throw new AppError('Assinatura do webhook inválida.', 400);
    }

    if (event.type.startsWith('payment_intent.')) {
      const intent = event.data.object;
      const order = await Order.findOne({ 'payment.intentId': intent.id });
      if (order) await applyIntent(order, intent);
    }
    return response.json({ received: true });
  }
}

export default new WebhookController();
