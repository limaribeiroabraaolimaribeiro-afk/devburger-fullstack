import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';
import { User } from '../models/User.js';

/** 401: não sabemos quem é. */
export async function authMiddleware(request, _response, next) {
  const [scheme, token] = (request.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Faça login para continuar.', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError('Sessão inválida ou expirada.', 401);
  }

  // Consulta o banco para que conta removida ou admin revogado valha na hora,
  // sem esperar o token expirar.
  const user = await User.findByPk(payload.id);
  if (!user) throw new AppError('Sessão inválida ou expirada.', 401);

  request.user = user;
  next();
}

/** 403: sabemos quem é, mas não tem permissão. */
export function adminMiddleware(request, _response, next) {
  if (!request.user.admin) {
    throw new AppError('Acesso restrito a administradores.', 403);
  }
  next();
}
