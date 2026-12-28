import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';
import { User } from '../models/User.js';
import { sessionSchema, validate } from '../validators/index.js';

// Comparar com um hash qualquer quando o e-mail não existe mantém o tempo de
// resposta parecido e não revela quais e-mails têm conta.
const DUMMY_HASH = bcrypt.hashSync('sem-usuario', 10);

class SessionController {
  async store(request, response) {
    const { email, password } = await validate(sessionSchema, request.body);

    const user = await User.findOne({ where: { email } });
    const valid = user
      ? await user.checkPassword(password)
      : await bcrypt.compare(password, DUMMY_HASH).then(() => false);

    if (!valid) throw new AppError('E-mail ou senha incorretos.', 401);

    const token = jwt.sign({ id: user.id }, env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN,
    });

    return response.json({
      id: user.id,
      name: user.name,
      email: user.email,
      admin: user.admin,
      token,
    });
  }
}

export default new SessionController();
