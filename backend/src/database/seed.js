import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Category } from '../app/models/Category.js';
import { Product } from '../app/models/Product.js';
import { User } from '../app/models/User.js';
import { userSchema, validate } from '../app/validators/index.js';
import { uploadsDir } from '../config/upload.js';
import { sequelize } from './index.js';

// Dados fictícios de demonstração. Preços em centavos.
const catalog = [
  {
    name: 'Hambúrgueres',
    image: 'cat-hamburgueres',
    products: [
      { name: 'X-Burger', price: 2490, image: 'x-burger' },
      { name: 'X-Salada', price: 2790, image: 'x-salada', offer: true },
      { name: 'X-Bacon', price: 3190, image: 'x-bacon', offer: true },
      { name: 'X-Egg', price: 2990, image: 'x-egg' },
      { name: 'Duplo Cheddar', price: 3890, image: 'double', offer: true },
      { name: 'Frango Crocante', price: 2890, image: 'crispy' },
    ],
  },
  {
    name: 'Entradas',
    image: 'cat-entradas',
    products: [
      { name: 'Batata Frita', price: 1690, image: 'fries', offer: true },
      { name: 'Anéis de Cebola', price: 1890, image: 'rings' },
      { name: 'Nuggets', price: 1990, image: 'nuggets' },
    ],
  },
  {
    name: 'Bebidas',
    image: 'cat-bebidas',
    products: [
      { name: 'Refrigerante', price: 790, image: 'cola' },
      { name: 'Suco de Laranja', price: 990, image: 'juice' },
      { name: 'Milk-shake', price: 1790, image: 'shake', offer: true },
    ],
  },
  {
    name: 'Sobremesas',
    image: 'cat-sobremesas',
    products: [
      { name: 'Brownie', price: 1490, image: 'brownie' },
      { name: 'Sundae', price: 1590, image: 'sundae' },
    ],
  },
];

async function copyImage(name) {
  const path = `seed-${name}.webp`;
  await copyFile(
    resolve(import.meta.dirname, 'seed-images', `${name}.webp`),
    resolve(uploadsDir, path),
  );
  return path;
}

async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('ADMIN_EMAIL/ADMIN_PASSWORD vazios: nenhum admin foi criado.');
    return;
  }
  const { name, email, password } = await validate(userSchema, {
    name: ADMIN_NAME || 'Administrador',
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });
  const [user, created] = await User.findOrCreate({
    where: { email },
    defaults: { name, password, admin: true },
  });
  if (!created && !user.admin) {
    // Não promove uma conta que alguém já tenha criado com este e-mail.
    console.warn('Já existe um cliente com ADMIN_EMAIL; escolha outro e-mail.');
    return;
  }
  console.log(created ? 'Administrador criado.' : 'Administrador já existia.');
}

/** Pode ser executado várias vezes: só cria o que ainda não existe. */
async function seedCatalog() {
  await mkdir(uploadsDir, { recursive: true });
  for (const { products, ...item } of catalog) {
    const [category] = await Category.findOrCreate({
      where: { name: item.name },
      defaults: { path: await copyImage(item.image) },
    });
    for (const { image, ...product } of products) {
      await Product.findOrCreate({
        where: { name: product.name },
        defaults: {
          ...product,
          category_id: category.id,
          path: await copyImage(image),
        },
      });
    }
  }
  console.log('Catálogo de demonstração pronto.');
}

try {
  await seedAdmin();
  await seedCatalog();
} finally {
  await sequelize.close();
}
