import { loadStripe } from '@stripe/stripe-js/pure';

const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '';

// Projeto de estudo: só aceita chave de teste, nunca pk_live_.
export const stripeReady = key.startsWith('pk_test_');

let promise;
export function getStripe() {
  promise ??= loadStripe(key, { locale: 'pt-BR' }).catch((error) => {
    promise = undefined;
    throw error;
  });
  return promise;
}
