import { DataTypes, Model } from 'sequelize';
import { fileUrl } from '../services/fileUrl.js';

export class Product extends Model {
  static init(sequelize) {
    super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        name: DataTypes.STRING,
        price: DataTypes.INTEGER,
        path: DataTypes.STRING,
        offer: { type: DataTypes.BOOLEAN, defaultValue: false },
        url: {
          type: DataTypes.VIRTUAL,
          get() {
            return fileUrl(this.path);
          },
        },
      },
      { sequelize, tableName: 'products' },
    );
    return Product;
  }

  static associate(models) {
    Product.belongsTo(models.Category, {
      foreignKey: 'category_id',
      as: 'category',
    });
  }
}
