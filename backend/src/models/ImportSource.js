const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class ImportSource extends Model {}

const defaultImportSources = [
  {
    name: 'PT TKG Taekwang Indonesia',
    url: 'https://tkg.jobseeker.software/',
    category: 'Portal Perusahaan',
    description: 'Portal karier resmi perakitan & manufaktur sepatu kelas dunia di Kawasan Kalijati Subang',
    isActive: true,
  },
  {
    name: 'Portal Loker Subang',
    url: 'https://lokersubang.com/',
    category: 'Portal Loker',
    description: 'Website sentral info bursa kerja, pabrik, & retail terpercaya di Kabupaten Subang',
    isActive: true,
  },
  {
    name: 'Instagram @lokersubang',
    url: 'https://www.instagram.com/lokersubang/',
    category: 'Media Sosial',
    description: 'Akun media sosial Instagram kurasi lowongan kerja instan harian area Subang',
    isActive: true,
  },
  {
    name: 'Facebook Loker Subang',
    url: 'https://www.facebook.com/websitelokersubang/',
    category: 'Media Sosial',
    description: 'Komunitas & grup Facebook informasi lowongan kerja Kabupaten Subang',
    isActive: true,
  },
];

const initImportSourceModel = (seqInstance = getSequelize()) => {
  ImportSource.init(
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
      url: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING,
        defaultValue: 'Portal Loker',
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      lastSyncAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      totalImported: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'ImportSource',
      tableName: 'import_sources',
      timestamps: true,
    }
  );
  return ImportSource;
};

initImportSourceModel();

module.exports = {
  ImportSource,
  initImportSourceModel,
  defaultImportSources,
};

