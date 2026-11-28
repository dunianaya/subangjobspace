const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class User extends Model {}

const initUserModel = (seqInstance = getSequelize()) => {
  User.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('user', 'company', 'superadmin'),
        defaultValue: 'user',
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      avatar: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      headline: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'Subang, Jawa Barat',
      },
      isOpenToWork: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      resumeData: {
        type: DataTypes.TEXT,
        allowNull: true, // JSON string of saved CV data
      },
      status: {
        type: DataTypes.ENUM('active', 'suspended'),
        defaultValue: 'active',
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'User',
      tableName: 'users',
      timestamps: true,
    }
  );
  return User;
};

initUserModel();

module.exports = { User, initUserModel };

