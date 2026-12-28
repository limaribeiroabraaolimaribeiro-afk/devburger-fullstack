import mongoose from 'mongoose';
import { AppError } from '../errors/AppError.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Ids malformados respondem 404 em vez de estourar um erro no banco. */
const ensure = (valid, id) => {
  if (!valid) throw new AppError('Registro não encontrado.', 404);
  return id;
};

export const parseId = (id) => ensure(/^\d{1,9}$/.test(id), id);
export const parseUuid = (id) => ensure(UUID.test(id), id);
export const parseObjectId = (id) =>
  ensure(mongoose.isObjectIdOrHexString(id), id);
