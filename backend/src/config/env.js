import 'dotenv/config';
import * as yup from 'yup';

// Valida a configuração ao iniciar: é melhor falhar aqui do que no meio de um pedido.
const schema = yup.object({
  NODE_ENV: yup
    .string()
    .oneOf(['development', 'test', 'production'])
    .default('development'),
  PORT: yup.number().integer().default(3001),
  // No Render, a URL pública chega em RENDER_EXTERNAL_URL.
  APP_URL: yup
    .string()
    .default(process.env.RENDER_EXTERNAL_URL || 'http://localhost:3001'),
  // Quantos proxies há na frente da API (1 no Render). Sem isso, o limite de
  // tentativas de login contaria todos os visitantes como um só.
  TRUST_PROXY: yup.number().integer().min(0).default(0),
  CORS_ORIGINS: yup.string().default('http://localhost:5173'),
  JWT_SECRET: yup
    .string()
    .min(32, 'JWT_SECRET precisa de pelo menos 32 caracteres')
    .required('Defina JWT_SECRET no .env'),
  JWT_EXPIRES_IN: yup.string().default('1d'),
  MONGO_URL: yup.string().required('Defina MONGO_URL no .env'),
  DELIVERY_FEE: yup.number().integer().min(0).default(500),
  STRIPE_SECRET_KEY: yup
    .string()
    .default('')
    .test(
      'test-key',
      'Use apenas chaves de TESTE do Stripe (sk_test_... ou rk_test_...)',
      (key) => !key || /^(sk|rk)_test_/.test(key),
    ),
  STRIPE_WEBHOOK_SECRET: yup.string().default(''),
  // Opcional: outra pasta para as imagens. Os testes usam uma temporária.
  UPLOADS_DIR: yup.string().default(''),
  // Usado apenas pelos testes, para apontar o SDK a um servidor Stripe simulado.
  STRIPE_API_BASE: yup.string().default(''),
});

export const env = schema.validateSync(process.env, {
  abortEarly: false,
  stripUnknown: true,
});
