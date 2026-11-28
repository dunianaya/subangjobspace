const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class Company extends Model {}

const initCompanyModel = (seqInstance = getSequelize()) => {
  Company.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      companyName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      logo: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      banner: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      industry: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'Manufaktur & Industri',
      },
      address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING,
        defaultValue: 'Subang',
      },
      district: {
        type: DataTypes.STRING,
        defaultValue: 'Subang Kota',
      },
      website: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      employeeCount: {
        type: DataTypes.STRING,
        defaultValue: '50-500 Karyawan',
      },
      verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'Company',
      tableName: 'companies',
      timestamps: true,
    }
  );
  return Company;
};

initCompanyModel();

module.exports = { Company, initCompanyModel };

