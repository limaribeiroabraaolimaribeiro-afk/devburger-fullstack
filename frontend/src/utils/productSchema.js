import * as yup from 'yup';
import { parseToCents } from './money.js';

const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

/** Espelha as regras da API para avisar antes do envio; quem decide é a API. */
export const productSchema = (editing) =>
  yup.object({
    name: yup.string().trim().required('O nome é obrigatório'),
    price: yup
      .number()
      .transform((_value, original) => parseToCents(original))
      .typeError('Informe um preço válido, ex.: 29,90')
      .positive('O preço deve ser maior que zero')
      .max(10_000_000, 'Preço acima do permitido')
      .required('O preço é obrigatório'),
    category: yup.object().nullable().required('Escolha uma categoria'),
    offer: yup.boolean(),
    file: yup
      .mixed()
      .test('required', 'Escolha uma imagem', (files) =>
        editing ? true : files?.length > 0,
      )
      .test('type', 'Envie uma imagem PNG, JPG ou WEBP', (files) =>
        files?.length ? TYPES.includes(files[0].type) : true,
      )
      .test('size', 'A imagem deve ter no máximo 5 MB', (files) =>
        files?.length ? files[0].size <= MAX_SIZE : true,
      ),
  });
