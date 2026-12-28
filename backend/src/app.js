import cors from 'cors';
import express from 'express';
import WebhookController from './app/controllers/WebhookController.js';
import { errorHandler, notFound } from './app/middlewares/errorHandler.js';
import { env } from './config/env.js';
import { uploadsDir } from './config/upload.js';
import { routes } from './routes.js';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', env.TRUST_PROXY);
app.use(
  cors({ origin: env.CORS_ORIGINS.split(',').map((item) => item.trim()) }),
);

// O Stripe assina o corpo bruto; por isso esta rota vem antes do express.json.
app.post(
  '/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  WebhookController.handle,
);

app.use(express.json());
app.use(
  '/files',
  express.static(uploadsDir, {
    index: false,
    setHeaders: (response) =>
      response.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
);
app.use(routes);
app.use(notFound);
app.use(errorHandler);
