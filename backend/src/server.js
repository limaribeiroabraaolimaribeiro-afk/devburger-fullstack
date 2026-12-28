import { app } from './app.js';
import { env } from './config/env.js';
import { closeDatabases, connectDatabases } from './database/index.js';

await connectDatabases();

const server = app.listen(env.PORT, () => {
  console.log(`API DevBurger em http://localhost:${env.PORT}`);
  if (!env.STRIPE_SECRET_KEY) {
    console.warn('STRIPE_SECRET_KEY vazia: o checkout responderá 503.');
  }
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await closeDatabases();
      process.exit(0);
    });
  });
}
