import { createServer } from 'node:http';

/**
 * Simula só o pedaço da API do Stripe que usamos. O SDK real fala com este
 * servidor por HTTP, então autenticação, parâmetros e idempotência são exercitados.
 */
export function createFakeStripe(port = 12111) {
  const intents = new Map();
  const byKey = new Map();
  const state = { down: false, intents };

  const server = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    const reply = (status, data) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(data));
    };
    // Só para os testes de navegador: faz o papel do cliente digitando o cartão.
    const outcome = request.url.match(/^\/test\/(pi_\w+?)\/(\w+)$/);
    if (outcome) {
      const intent = intents.get(outcome[1]);
      const declined = outcome[2] === 'declined';
      intent.status = declined ? 'requires_payment_method' : outcome[2];
      intent.last_payment_error = declined ? { code: 'card_declined' } : null;
      return reply(200, {});
    }
    if (state.down || !request.headers.authorization?.includes('sk_test_')) {
      return reply(400, { error: { type: 'invalid_request_error' } });
    }

    if (request.method === 'POST' && request.url === '/v1/payment_intents') {
      const key = request.headers['idempotency-key'];
      if (key && byKey.has(key)) return reply(200, byKey.get(key));
      const form = new URLSearchParams(body);
      // Reproduz o contrato da API atual: parâmetros estáticos são rejeitados.
      if (
        [...form.keys()].some((name) => name.startsWith('payment_method_types'))
      ) {
        return reply(400, { error: { type: 'invalid_request_error' } });
      }
      const id = `pi_fake${intents.size + 1}`;
      const intent = {
        id,
        object: 'payment_intent',
        amount: Number(form.get('amount')),
        currency: form.get('currency'),
        metadata: { orderId: form.get('metadata[orderId]') },
        client_secret: `${id}_secret_teste`,
        status: 'requires_payment_method',
        last_payment_error: null,
      };
      intents.set(id, intent);
      byKey.set(key, intent);
      return reply(200, intent);
    }

    const intent = intents.get(request.url.split('/').pop());
    return intent
      ? reply(200, intent)
      : reply(404, { error: { type: 'invalid_request_error' } });
  });

  return {
    state,
    start: () => new Promise((done) => server.listen(port, done)),
    stop: () => new Promise((done) => server.close(done)),
  };
}
