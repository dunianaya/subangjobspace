require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Start Server & Connect Database
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🌟 SUBANG JOB SPACE API Backend Siap!`);
      console.log(`🌐 Server aktif di port: http://localhost:${PORT}`);
      console.log(`📡 Shared Hosting & cPanel Friendly Architecture`);
      console.log(`======================================================\n`);
    });
  } catch (err) {
    console.error('Gagal menjalankan server:', err);
    process.exit(1);
  }
};

startServer();

