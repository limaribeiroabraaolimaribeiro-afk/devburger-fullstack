// Sobrescreve o .env: os testes usam bancos próprios e chaves fictícias.
import 'dotenv/config';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const WORKERS = 3;
export const testDb = (id) => `devburger_test_${id}`;

// Cada worker do Vitest usa seu próprio banco, então os arquivos rodam em paralelo.
const TEST_DB = testDb(process.env.VITEST_POOL_ID ?? 1);

const mongoPort = process.env.MONGO_PORT || '27017';

Object.assign(process.env, {
  NODE_ENV: 'test',
  JWT_SECRET: 'segredo-usado-somente-nos-testes-0123456789',
  POSTGRES_DB: TEST_DB,
  DATABASE_URL: '',
  DATABASE_SSL: '',
  MONGO_URL: `mongodb://localhost:${mongoPort}/${TEST_DB}`,
  APP_URL: 'http://localhost:3001',
  CORS_ORIGINS: 'http://localhost:5173',
  DELIVERY_FEE: '500',
  STRIPE_SECRET_KEY: 'sk_test_ficticia',
  STRIPE_WEBHOOK_SECRET: 'whsec_ficticio',
  UPLOADS_DIR: join(tmpdir(), TEST_DB),
  STRIPE_API_BASE: 'http://localhost:12111',
});

mkdirSync(process.env.UPLOADS_DIR, { recursive: true });
