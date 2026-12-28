import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import 'dotenv/config';
import pg from 'pg';

const run = promisify(execFile);

export default async function setup() {
  const client = new pg.Client({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    // Banco administrativo padrão: os de desenvolvimento não são tocados.
    database: 'postgres',
  });
  const { testDb, WORKERS } = await import('./env.js');
  const names = Array.from({ length: WORKERS }, (_, i) => testDb(i + 1));

  await client.connect();
  for (const name of names) {
    await client.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await client.query(`CREATE DATABASE ${name}`);
  }
  await client.end();

  await Promise.all(
    names.map(async (name, index) => {
      const cli = (command) =>
        run('npx', ['sequelize-cli', command], {
          env: {
            ...process.env,
            POSTGRES_DB: name,
            DATABASE_URL: '',
            DATABASE_SSL: '',
          },
        });
      await cli('db:migrate');
      // Em um dos bancos, exercita também a reversão das migrations.
      if (index === 0) {
        await cli('db:migrate:undo:all');
        await cli('db:migrate');
      }
    }),
  );
}
