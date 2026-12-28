import { assertImage, saveImage } from '../../config/upload.js';
import { AppError } from '../errors/AppError.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import {
  createProductSchema,
  updateProductSchema,
  validate,
} from '../validators/index.js';
import { parseUuid } from '../validators/parseId.js';

const withCategory = {
  include: { model: Category, as: 'category', attributes: ['id', 'name'] },
};

async function assertCategory(id) {
  if (!(await Category.findByPk(id))) {
    throw new AppError('Categoria não encontrada.', 400);
  }
}

class ProductController {
  async index(_request, response) {
    const products = await Product.findAll({
      ...withCategory,
      order: [
        ['category_id', 'ASC'],
        ['name', 'ASC'],
      ],
    });
    return response.json(products);
  }

  async show(request, response) {
    const product = await Product.findByPk(
      parseUuid(request.params.id),
      withCategory,
    );
    if (!product) throw new AppError('Produto não encontrado.', 404);
    return response.json(product);
  }

  async store(request, response) {
    const data = await validate(createProductSchema, request.body);
    if (!request.file) throw new AppError('A imagem é obrigatória.', 400);
    assertImage(request.file);
    await assertCategory(data.category_id);

    const path = await saveImage(request.file);
    const product = await Product.create({ ...data, path });
    return response.status(201).json(await product.reload(withCategory));
  }

  async update(request, response) {
    const product = await Product.findByPk(parseUuid(request.params.id));
    if (!product) throw new AppError('Produto não encontrado.', 404);

    const data = await validate(updateProductSchema, request.body);
    if (request.file) assertImage(request.file);
    if (data.category_id !== undefined) await assertCategory(data.category_id);

    // A imagem antiga é mantida: pedidos já feitos ainda apontam para ela.
    if (request.file) data.path = await saveImage(request.file);

    await product.update(data);
    return response.json(await product.reload(withCategory));
  }
}

export default new ProductController();
