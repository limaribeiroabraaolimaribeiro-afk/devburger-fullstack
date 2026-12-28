import { readdir } from 'node:fs/promises';
import mongoose from 'mongoose';
import supertest from 'supertest';
import { Category } from '../src/app/models/Category.js';
import { Product } from '../src/app/models/Product.js';
import { User } from '../src/app/models/User.js';
import { app } from '../src/app.js';
import { uploadsDir } from '../src/config/upload.js';

export const api = supertest(app);

export const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);
export const png = [PNG, { filename: 'foto.png', contentType: 'image/png' }];

export async function resetDatabases() {
  await Product.destroy({ where: {} });
  await Category.destroy({ where: {} });
  await User.destroy({ where: {} });
  await mongoose.connection.dropDatabase();
}

export async function login({ admin = false, name = 'Cliente Teste' } = {}) {
  const email = `${crypto.randomUUID()}@teste.local`;
  await User.create({ name, email, password: 'senha123', admin });
  const { body } = await api
    .post('/sessions')
    .send({ email, password: 'senha123' });
  return { ...body, auth: { Authorization: `Bearer ${body.token}` } };
}

export async function createCatalog() {
  const category = await Category.create({ name: 'Lanches', path: 'c.png' });
  const base = { path: 'p.png', category_id: category.id };
  const burger = await Product.create({ ...base, name: 'Burger', price: 2500 });
  const fries = await Product.create({ ...base, name: 'Batata', price: 1050 });
  return { category, burger, fries };
}

export const listUploads = () => readdir(uploadsDir);
