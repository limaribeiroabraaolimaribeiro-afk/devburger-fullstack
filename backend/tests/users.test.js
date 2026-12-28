import jwt from 'jsonwebtoken';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { User } from '../src/app/models/User.js';
import { closeDatabases, connectDatabases } from '../src/database/index.js';
import { api, login, resetDatabases } from './helpers.js';

const ana = { name: 'Ana', email: 'ana@teste.local', password: 'segredo1' };

beforeAll(connectDatabases);
beforeEach(resetDatabases);
afterAll(closeDatabases);

describe('cadastro', () => {
  it('cria o usuário, guarda só o hash e não devolve a senha', async () => {
    const response = await api.post('/users').send(ana);
    expect(response.status).toBe(201);
    expect(Object.keys(response.body).sort()).toEqual(['email', 'id', 'name']);

    const user = await User.findByPk(response.body.id);
    expect(user.password_hash).toMatch(/^\$2/);
    expect(user.password_hash).not.toContain(ana.password);
  });

  it('ignora "admin" enviado pelo cliente', async () => {
    const { body } = await api.post('/users').send({ ...ana, admin: true });
    expect((await User.findByPk(body.id)).admin).toBe(false);
  });

  it('recusa e-mail repetido, mesmo com outra caixa', async () => {
    await api.post('/users').send(ana);
    const response = await api
      .post('/users')
      .send({ ...ana, email: 'ANA@teste.local' });
    expect(response.status).toBe(409);
  });

  it('cadastros simultâneos do mesmo e-mail criam uma só conta', async () => {
    const all = await Promise.all(
      [1, 2, 3].map(() => api.post('/users').send(ana)),
    );
    expect(all.map((r) => r.status).sort()).toEqual([201, 409, 409]);
  });

  it.each([
    ['nome vazio', { ...ana, name: '  ' }],
    ['e-mail inválido', { ...ana, email: 'ana' }],
    ['senha curta', { ...ana, password: '123' }],
    ['senha longa demais', { ...ana, password: 'a'.repeat(73) }],
    ['corpo ausente', undefined],
  ])('recusa %s', async (_case, body) => {
    const response = await api.post('/users').send(body);
    expect(response.status).toBe(400);
    expect(response.body.details.length).toBeGreaterThan(0);
  });
});

describe('login', () => {
  it('devolve um JWT com validade e sem dados pessoais', async () => {
    await api.post('/users').send(ana);
    const response = await api.post('/sessions').send(ana);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Ana', admin: false });
    const payload = jwt.verify(response.body.token, process.env.JWT_SECRET);
    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'id']);
  });

  it('responde igual para senha errada e e-mail inexistente', async () => {
    await api.post('/users').send(ana);
    const wrong = await api
      .post('/sessions')
      .send({ ...ana, password: 'errada1' });
    const unknown = await api
      .post('/sessions')
      .send({ ...ana, email: 'x@teste.local' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });
});

describe('autorização', () => {
  const adminRoutes = [
    ['post', '/categories'],
    ['put', '/categories/1'],
    ['post', '/products'],
    ['put', '/products/1'],
    ['get', '/orders'],
    ['patch', '/orders/1/status'],
  ];

  it.each(adminRoutes)('%s %s exige administrador', async (method, url) => {
    const client = await login();
    expect((await api[method](url)).status).toBe(401);
    expect((await api[method](url).set(client.auth)).status).toBe(403);
  });

  it('recusa token adulterado, expirado ou de conta removida', async () => {
    const get = (token) =>
      api.get('/orders').set('Authorization', `Bearer ${token}`);
    const admin = await login({ admin: true });
    const expired = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });
    const forged = jwt.sign({ id: admin.id }, 'outro-segredo');

    expect((await get(admin.token)).status).toBe(200);
    expect((await get(expired)).status).toBe(401);
    expect((await get(forged)).status).toBe(401);
    await User.destroy({ where: { id: admin.id } });
    expect((await get(admin.token)).status).toBe(401);
  });

  it('revogar o admin vale imediatamente', async () => {
    const admin = await login({ admin: true });
    await User.update({ admin: false }, { where: { id: admin.id } });
    expect((await api.get('/orders').set(admin.auth)).status).toBe(403);
  });
});

describe('erros padronizados', () => {
  it('rota inexistente e JSON malformado', async () => {
    const missing = await api.get('/nada');
    expect(missing.status).toBe(404);
    expect(missing.body.error).toBeTruthy();

    const malformed = await api
      .post('/sessions')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expect(malformed.status).toBe(400);
    expect(malformed.body.error).toBe('Requisição inválida.');
  });

  it('CORS libera apenas a origem configurada', async () => {
    const allowed = await api
      .get('/categories')
      .set('Origin', 'http://localhost:5173');
    const other = await api
      .get('/categories')
      .set('Origin', 'http://site-malicioso.local');
    const header = 'access-control-allow-origin';
    expect(allowed.headers[header]).toBe('http://localhost:5173');
    expect(other.headers[header]).toBeUndefined();
  });
});
