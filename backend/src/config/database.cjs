// CommonJS porque este arquivo é compartilhado com o sequelize-cli.
require('dotenv/config');

// Hospedagens entregam uma única DATABASE_URL; localmente usamos as POSTGRES_*.
module.exports = {
  ...(process.env.DATABASE_URL && { use_env_variable: 'DATABASE_URL' }),
  ...(process.env.DATABASE_SSL === 'true' && {
    dialectOptions: { ssl: { require: true } },
  }),
  dialect: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
  },
};
