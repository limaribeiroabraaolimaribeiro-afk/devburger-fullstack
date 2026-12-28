import { AppError } from '../errors/AppError.js';
import { User } from '../models/User.js';
import { userSchema, validate } from '../validators/index.js';

class UserController {
  async store(request, response) {
    // "admin" enviado no corpo é descartado pela validação: ninguém se promove.
    const { name, email, password } = await validate(userSchema, request.body);

    if (await User.findOne({ where: { email } })) {
      throw new AppError('Este e-mail já está cadastrado.', 409);
    }

    const user = await User.create({ name, email, password });
    return response
      .status(201)
      .json({ id: user.id, name: user.name, email: user.email });
  }
}

export default new UserController();
