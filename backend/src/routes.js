import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import CategoryController from './app/controllers/CategoryController.js';
import OrderController from './app/controllers/OrderController.js';
import ProductController from './app/controllers/ProductController.js';
import SessionController from './app/controllers/SessionController.js';
import UserController from './app/controllers/UserController.js';
import { adminMiddleware, authMiddleware } from './app/middlewares/auth.js';
import { env } from './config/env.js';
import { upload } from './config/upload.js';

export const routes = Router();

// Melhoria opcional: dificulta a adivinhação de senhas por tentativa e erro.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  skip: () => env.NODE_ENV === 'test',
  message: { error: 'Muitas tentativas. Aguarde alguns minutos.' },
});

// Públicas
routes.post('/users', UserController.store);
routes.post('/sessions', loginLimiter, SessionController.store);
routes.get('/categories', CategoryController.index);
routes.get('/products', ProductController.index);
routes.get('/products/:id', ProductController.show);
routes.get('/delivery-fee', (_request, response) =>
  response.json({ deliveryFee: env.DELIVERY_FEE }),
);

// Cliente autenticado
routes.post('/orders', authMiddleware, OrderController.store);
routes.get('/orders/:id', authMiddleware, OrderController.show);
routes.post(
  '/orders/:id/verify-payment',
  authMiddleware,
  OrderController.verify,
);

// Administrador (a permissão é checada antes de receber o arquivo)
const admin = [authMiddleware, adminMiddleware];
const image = upload.single('file');
routes.post('/categories', admin, image, CategoryController.store);
routes.put('/categories/:id', admin, image, CategoryController.update);
routes.post('/products', admin, image, ProductController.store);
routes.put('/products/:id', admin, image, ProductController.update);
routes.get('/orders', admin, OrderController.index);
routes.patch('/orders/:id/status', admin, OrderController.update);
