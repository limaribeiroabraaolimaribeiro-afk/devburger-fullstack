import { Op } from 'sequelize';
import { assertImage, saveImage } from '../../config/upload.js';
import { AppError } from '../errors/AppError.js';
import { Category } from '../models/Category.js';
import {
  createCategorySchema,
  updateCategorySchema,
  validate,
} from '../validators/index.js';
import { parseId } from '../validators/parseId.js';

async function assertUniqueName(name, ignoreId = 0) {
  const found = await Category.findOne({
    where: { name, id: { [Op.ne]: ignoreId } },
  });
  if (found) throw new AppError('Esta categoria já existe.', 409);
}

class CategoryController {
  async index(_request, response) {
    return response.json(await Category.findAll({ order: [['id', 'ASC']] }));
  }

  async store(request, response) {
    const { name } = await validate(createCategorySchema, request.body);
    if (!request.file) throw new AppError('A imagem é obrigatória.', 400);
    assertImage(request.file);
    await assertUniqueName(name);

    const path = await saveImage(request.file);
    return response.status(201).json(await Category.create({ name, path }));
  }

  async update(request, response) {
    const category = await Category.findByPk(parseId(request.params.id));
    if (!category) throw new AppError('Categoria não encontrada.', 404);

    const data = await validate(updateCategorySchema, request.body);
    if (request.file) assertImage(request.file);
    if (data.name) await assertUniqueName(data.name, category.id);
    if (request.file) data.path = await saveImage(request.file);

    return response.json(await category.update(data));
  }
}

export default new CategoryController();
