import { DataTypes, Model } from 'sequelize';
import { fileUrl } from '../services/fileUrl.js';

export class Category extends Model {
  static init(sequelize) {
    super.init(
      {
        name: DataTypes.STRING,
        path: DataTypes.STRING,
        url: {
          type: DataTypes.VIRTUAL,
          get() {
            return fileUrl(this.path);
          },
        },
      },
      { sequelize, tableName: 'categories' },
    );
    return Category;
  }
}
