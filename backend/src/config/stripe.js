import Stripe from 'stripe';
import { AppError } from '../app/errors/AppError.js';
import { env } from './env.js';

function customHost() {
  if (!env.STRIPE_API_BASE) return {};
  const url = new URL(env.STRIPE_API_BASE);
  return {
    host: url.hostname,
    port: url.port,
    protocol: url.protocol.replace(':', ''),
  };
}

const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { maxNetworkRetries: 1, ...customHost() })
  : null;

export function getStripe() {
  if (!stripe) {
    throw new AppError(
      'Pagamento indisponível: STRIPE_SECRET_KEY não configurada.',
      503,
    );
  }
  return stripe;
}
