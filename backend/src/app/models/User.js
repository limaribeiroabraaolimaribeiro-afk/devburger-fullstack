import bcrypt from 'bcryptjs';
import { DataTypes, Model } from 'sequelize';

export class User extends Model {
  static init(sequelize) {
    super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        name: DataTypes.STRING,
        email: DataTypes.STRING,
        // Campo virtual: existe só em memória; no banco vai apenas o hash.
        password: DataTypes.VIRTUAL,
        password_hash: DataTypes.STRING,
        admin: { type: DataTypes.BOOLEAN, defaultValue: false },
      },
      { sequelize, tableName: 'users' },
    );

    User.addHook('beforeSave', async (user) => {
      if (user.password) {
        user.password_hash = await bcrypt.hash(user.password, 10);
      }
    });

    return User;
  }

  checkPassword(password) {
    return bcrypt.compare(password, this.password_hash);
  }
}
