/**
 * Sobe a API completa para os testes de navegador do frontend, com bancos
 * próprios (devburger_e2e) e o Stripe simulado. Uso: node tests/e2eServer.js
 */
import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import mongoose from 'mongoose';
import pg from 'pg';
import { createFakeStripe } from './fakeStripe.js';

const DB = 'devburger_e2e';
const STRIPE_PORT = 12112;
const uploads = join(tmpdir(), DB);

const client = new pg.Client({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: 'postgres',
});
await client.connect();
await client.query(`DROP DATABASE IF EXISTS ${DB} WITH (FORCE)`);
await client.query(`CREATE DATABASE ${DB}`);
await client.end();
rmSync(uploads, { recursive: true, force: true });

Object.assign(process.env, {
  NODE_ENV: 'test',
  PORT: '3101',
  APP_URL: 'http://localhost:3101',
  CORS_ORIGINS: 'http://localhost:5174',
  JWT_SECRET: 'segredo-usado-somente-nos-testes-0123456789',
  POSTGRES_DB: DB,
  DATABASE_URL: '',
  DATABASE_SSL: '',
  MONGO_URL: `mongodb://localhost:${process.env.MONGO_PORT || 27017}/${DB}`,
  DELIVERY_FEE: '500',
  STRIPE_SECRET_KEY: 'sk_test_ficticia',
  STRIPE_API_BASE: `http://localhost:${STRIPE_PORT}`,
  UPLOADS_DIR: uploads,
  ADMIN_NAME: 'Admin Teste',
  ADMIN_EMAIL: 'admin@teste.local',
  ADMIN_PASSWORD: 'senha-admin',
});

const options = { cwd: resolve(import.meta.dirname, '..'), stdio: 'inherit' };
execFileSync('npx', ['sequelize-cli', 'db:migrate'], options);
execFileSync('node', ['src/database/seed.js'], options);

await mongoose.connect(process.env.MONGO_URL);
await mongoose.connection.dropDatabase();
await mongoose.disconnect();

await createFakeStripe(STRIPE_PORT).start();
await import('../src/server.js');
