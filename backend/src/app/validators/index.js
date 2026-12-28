import * as yup from 'yup';
import { ORDER_STATUS } from '../schemas/Order.js';

const email = yup
  .string()
  .trim()
  .lowercase()
  .email('Digite um e-mail válido')
  .max(255)
  .required('O e-mail é obrigatório');

const name = yup.string().trim().max(255);

export const userSchema = yup.object({
  name: name.required('O nome é obrigatório'),
  email,
  password: yup
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres')
    // O bcrypt ignora tudo depois de 72 bytes; recusar evita uma falsa segurança.
    .test(
      'max-bytes',
      'A senha deve ter no máximo 72 caracteres',
      (value) => Buffer.byteLength(value ?? '') <= 72,
    )
    .required('A senha é obrigatória'),
});

export const sessionSchema = yup.object({
  email,
  password: yup.string().required('A senha é obrigatória'),
});

export const createCategorySchema = yup.object({
  name: name.required('O nome é obrigatório'),
});

export const updateCategorySchema = yup.object({
  name: name.min(1, 'O nome não pode ficar vazio'),
});

const price = yup
  .number()
  .typeError('Preço inválido')
  .integer('O preço deve ser informado em centavos')
  .positive('O preço deve ser maior que zero')
  .max(10_000_000, 'Preço acima do permitido');

const categoryId = yup.number().typeError('Categoria inválida').integer();

export const createProductSchema = yup.object({
  name: name.required('O nome é obrigatório'),
  price: price.required('O preço é obrigatório'),
  category_id: categoryId.required('A categoria é obrigatória'),
  offer: yup.boolean().default(false),
});

export const updateProductSchema = yup.object({
  name: name.min(1, 'O nome não pode ficar vazio'),
  price,
  category_id: categoryId,
  offer: yup.boolean(),
});

// Do cliente só interessam id e quantidade. Preço enviado por ele é descartado.
export const orderSchema = yup.object({
  products: yup
    .array()
    .of(
      yup.object({
        id: yup.string().uuid('Produto inválido').required(),
        quantity: yup
          .number()
          .integer('Quantidade inválida')
          .min(1, 'A quantidade mínima é 1')
          .max(99, 'A quantidade máxima é 99')
          .required('A quantidade é obrigatória'),
      }),
    )
    .min(1, 'O carrinho está vazio')
    .max(50, 'Itens demais no pedido')
    .required('Informe os produtos'),
});

export const orderStatusSchema = yup.object({
  status: yup
    .string()
    .oneOf(ORDER_STATUS, 'Situação inválida')
    .required('Informe a situação'),
});

export const validate = (schema, data) =>
  schema.validate(data ?? {}, { abortEarly: false, stripUnknown: true });
