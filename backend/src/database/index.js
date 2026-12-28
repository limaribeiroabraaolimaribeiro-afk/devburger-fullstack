import mongoose from 'mongoose';
import { Sequelize } from 'sequelize';
import { Category } from '../app/models/Category.js';
import { Product } from '../app/models/Product.js';
import { User } from '../app/models/User.js';
import databaseConfig from '../config/database.cjs';
import { env } from '../config/env.js';

const models = { User, Category, Product };

export const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, databaseConfig)
  : new Sequelize(databaseConfig);

for (const model of Object.values(models)) model.init(sequelize);
for (const model of Object.values(models)) model.associate?.(models);

export async function connectDatabases() {
  await sequelize.authenticate();
  await mongoose.connect(env.MONGO_URL, { serverSelectionTimeoutMS: 5000 });
}

export async function closeDatabases() {
  await mongoose.disconnect();
  await sequelize.close();
}
