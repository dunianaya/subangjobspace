const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const postRoutes = require('./routes/postRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// API Router (mendukung akses root /api maupun subpath /subangjobspace/api)
const apiRouter = express.Router();

apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    appName: 'Subang Job Space API Server',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/jobs', jobRoutes);
apiRouter.use('/applications', applicationRoutes);
apiRouter.use('/posts', postRoutes);
apiRouter.use('/admin', adminRoutes);

app.use('/api', apiRouter);
app.use('/subangjobspace/api', apiRouter);

// Pastikan /subangjobspace (tanpa trailing slash) diarahkan ke /subangjobspace/ agar relative assets './' tepat
app.use('/subangjobspace', (req, res, next) => {
  const [pathname, search] = req.originalUrl.split('?');
  if (pathname === '/subangjobspace') {
    return res.redirect(301, `/subangjobspace/${search ? `?${search}` : ''}`);
  }
  next();
});

// Static frontend build (jika ada di folder public/)
const publicPath = path.join(__dirname, '../public');
if (fs.existsSync(publicPath)) {
  app.use('/subangjobspace', express.static(publicPath));
  app.use(express.static(publicPath));

  // Semua route SPA diarahkan ke index.html
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/subangjobspace/api')) {
      return next();
    }
    res.sendFile(path.join(publicPath, 'index.html'));
  });
} else {
  // Fallback root endpoint jika public/ belum ada
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      appName: 'Loker Subang Reborn API Backend',
      message: 'Server backend aktif. Silakan buka frontend di http://localhost:5173 atau jalankan build frontend.',
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;

