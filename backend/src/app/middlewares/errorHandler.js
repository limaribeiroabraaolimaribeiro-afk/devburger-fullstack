import multer from 'multer';
import { UniqueConstraintError } from 'sequelize';
import { ValidationError } from 'yup';
import { AppError } from '../errors/AppError.js';

export function notFound() {
  throw new AppError('Rota não encontrada.', 404);
}

function normalize(error) {
  if (error instanceof AppError) return error;
  if (error instanceof ValidationError) {
    return new AppError(error.errors[0], 400, error.errors);
  }
  if (error instanceof multer.MulterError) {
    return new AppError(
      error.code === 'LIMIT_FILE_SIZE'
        ? 'A imagem deve ter no máximo 5 MB.'
        : 'Envio de arquivo inválido.',
      400,
    );
  }
  // Duas requisições simultâneas podem passar pela checagem de duplicidade;
  // a restrição UNIQUE do banco é a garantia final.
  if (error instanceof UniqueConstraintError) {
    return new AppError('Registro já existente.', 409);
  }
  // Erros do próprio Express (JSON malformado, corpo grande demais...).
  if (error.expose && error.status >= 400 && error.status < 500) {
    return new AppError('Requisição inválida.', error.status);
  }
  return null;
}

// O Express reconhece o tratador de erros pelos quatro parâmetros.
export function errorHandler(error, _request, response, _next) {
  const known = normalize(error);
  if (!known) {
    console.error(error);
    return response.status(500).json({ error: 'Erro interno do servidor.' });
  }
  return response
    .status(known.status)
    .json({ error: known.message, details: known.details });
}
