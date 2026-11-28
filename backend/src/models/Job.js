const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class Job extends Model {}

const initJobModel = (seqInstance = getSequelize()) => {
  Job.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      companyId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      postedByUserId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      companyName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      companyLogo: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      district: {
        type: DataTypes.STRING,
        defaultValue: 'Subang Kota',
      },
      address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      jobType: {
        type: DataTypes.ENUM('Full-time', 'Part-time', 'Kontrak', 'Magang', 'Freelance'),
        defaultValue: 'Full-time',
      },
      category: {
        type: DataTypes.STRING,
        defaultValue: 'Manufaktur & Produksi',
      },
      experienceLevel: {
        type: DataTypes.STRING,
        defaultValue: 'Fresh Graduate / Tanpa Pengalaman',
      },
      educationLevel: {
        type: DataTypes.STRING,
        defaultValue: 'SMA/SMK',
      },
      salaryMin: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      salaryMax: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      isSalaryNegotiable: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      hideSalary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      requirements: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      benefits: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      deadline: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('open', 'closed'),
        defaultValue: 'open',
      },
      isOfficialPlatform: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      viewsCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      applyType: {
        type: DataTypes.ENUM('internal', 'external'),
        defaultValue: 'internal',
      },
      externalApplyUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      postedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'Job',
      tableName: 'jobs',
      timestamps: true,
    }
  );
  return Job;
};

initJobModel();

module.exports = { Job, initJobModel };

