const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const { Sequelize } = require('sequelize');

let sequelize;

const createSequelizeInstance = () => {
  const isExplicitSqlite = process.env.DB_DIALECT === 'sqlite';

  if (!isExplicitSqlite) {
    if (process.env.MYSQL_URI || process.env.DATABASE_URL) {
      return new Sequelize(process.env.MYSQL_URI || process.env.DATABASE_URL, {
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      });
    }

    return new Sequelize(
      process.env.DB_NAME || 'subangjobspace_db',
      process.env.DB_USER || 'root',
      process.env.DB_PASS || process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || '127.0.0.1',
        port: parseInt(process.env.DB_PORT, 10) || 3306,
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      }
    );
  }

  // SQLite mode
  const dbDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  return new Sequelize({
    dialect: 'sqlite',
    storage: path.join(dbDir, 'subangjobspace.sqlite'),
    logging: false,
  });
};

sequelize = createSequelizeInstance();

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    const isSqlite = sequelize.getDialect() === 'sqlite';
    console.log(`[DATABASE] Berhasil terhubung ke database ${sequelize.getDialect().toUpperCase()}: ${isSqlite ? 'subangjobspace.sqlite' : (process.env.DB_NAME || 'subangjobspace_db')}`);

    // Import semua model & relasi
    require('../models');

    // MySQL mendukung alter: true asli. Pada SQLite, alter: true menyebabkan backup table crash sehingga gunakan sync() biasa.
    if (isSqlite) {
      await sequelize.sync();
      try {
        await sequelize.query('ALTER TABLE jobs ADD COLUMN postedAt DATETIME;');
      } catch (e) {}
    } else {
      await sequelize.sync({ alter: true });
    }
    console.log('[DATABASE] Skema tabel database berhasil disinkronkan.');
  } catch (error) {
    console.warn(`\n⚠️  [DB NOTICE] Koneksi database (${sequelize.getDialect()}) mengalami kendala: ${error.message}`);

    // Jika di local development dan bukan mode produksi, alihkan ke SQLite
    if (process.env.NODE_ENV !== 'production' && sequelize.getDialect() !== 'sqlite') {
      console.log('🔄 Mengalihkan otomatis ke SQLite lokal untuk mode development offline...');
      const dbDir = path.join(__dirname, '../../data');
      if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

      sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: path.join(dbDir, 'subangjobspace.sqlite'),
        logging: false,
      });

      // Update sequelize instance di model
      const models = require('../models');
      for (const modelKey of Object.keys(models)) {
        if (models[modelKey].init) {
          models[modelKey].init(models[modelKey].rawAttributes, { ...models[modelKey].options, sequelize });
        }
      }
      if (models.associateAll) {
        models.associateAll();
      }

      await sequelize.sync();
      try {
        await sequelize.query('ALTER TABLE jobs ADD COLUMN postedAt DATETIME;');
      } catch (e) {}
      console.log('✅ [SQLITE FALLBACK] Berhasil menggunakan database SQLite lokal.');
    } else {
      console.error('👉 Pastikan service MySQL/MariaDB sudah aktif.');
      console.error('👉 Di cPanel: buat database dan user di menu "MySQL Databases" lalu isi ke .env.\n');
      throw error;
    }
  }
};

module.exports = {
  getSequelize: () => sequelize,
  connectDB,
};
