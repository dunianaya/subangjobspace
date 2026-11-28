const { User, Company, Job, Application, Post, ImportSource, defaultImportSources } = require('../models');
const { runImport } = require('../../scripts/importLoker');

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count({ where: { role: 'user' } });
    const totalCompanies = await Company.count();
    const totalJobs = await Job.count();
    const totalActiveJobs = await Job.count({ where: { status: 'open' } });
    const totalApplications = await Application.count();
    const totalPosts = await Post.count({ where: { status: 'active' } });

    // Recent jobs
    const recentJobs = await Job.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'title', 'companyName', 'district', 'jobType', 'status', 'createdAt'],
    });

    // Recent applications
    const recentApplications = await Application.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Job, as: 'job', attributes: ['title', 'companyName'] },
      ],
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalCompanies,
        totalJobs,
        totalActiveJobs,
        totalApplications,
        totalPosts,
      },
      recentJobs,
      recentApplications,
    });
  } catch (error) {
    console.error('[ADMIN STATS ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role, status, search } = req.query;
    const { Op } = require('sequelize');

    const where = {};
    if (role && role !== 'all') where.role = role;
    if (status && status !== 'all') where.status = status;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      include: [{ model: Company, as: 'companyProfile' }],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    if (user.role === 'superadmin') {
      return res.status(400).json({ success: false, message: 'Tidak dapat menonaktifkan akun Superadmin.' });
    }

    user.status = user.status === 'active' ? 'suspended' : 'active';
    await user.save();

    res.json({
      success: true,
      message: `Status akun ${user.name} berhasil diubah menjadi: ${user.status.toUpperCase()}`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllPostsAdmin = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'email', 'role', 'avatar'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      posts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const triggerAutoImportJobs = async (req, res) => {
  try {
    const result = await runImport(false);
    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('[ADMIN AUTO IMPORT ERROR]', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menjalankan import loker otomatis: ' + error.message,
    });
  }
};

const getImportSources = async (req, res) => {
  try {
    const count = await ImportSource.count();
    if (count === 0 && defaultImportSources) {
      await ImportSource.bulkCreate(defaultImportSources);
    }
    const sources = await ImportSource.findAll({ order: [['id', 'ASC']] });
    res.json({ success: true, sources });
  } catch (error) {
    console.error('[GET IMPORT SOURCES ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const createImportSource = async (req, res) => {
  try {
    const { name, url, category, description, isActive } = req.body;
    if (!name || !url) {
      return res.status(400).json({ success: false, message: 'Nama sumber dan URL target wajib diisi.' });
    }
    const newSource = await ImportSource.create({
      name: name.trim(),
      url: url.trim(),
      category: category ? category.trim() : 'Portal Loker',
      description: description ? description.trim() : null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    res.status(201).json({
      success: true,
      message: 'Sumber link loker berhasil disimpan ke database!',
      source: newSource,
    });
  } catch (error) {
    console.error('[CREATE IMPORT SOURCE ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateImportSource = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, url, category, description, isActive } = req.body;
    const source = await ImportSource.findByPk(id);
    if (!source) {
      return res.status(404).json({ success: false, message: 'Sumber link tidak ditemukan.' });
    }
    if (name !== undefined) source.name = name.trim();
    if (url !== undefined) source.url = url.trim();
    if (category !== undefined) source.category = category.trim();
    if (description !== undefined) source.description = description ? description.trim() : null;
    if (isActive !== undefined) source.isActive = Boolean(isActive);

    await source.save();
    res.json({
      success: true,
      message: 'Sumber link loker berhasil diperbarui!',
      source,
    });
  } catch (error) {
    console.error('[UPDATE IMPORT SOURCE ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteImportSource = async (req, res) => {
  try {
    const { id } = req.params;
    const source = await ImportSource.findByPk(id);
    if (!source) {
      return res.status(404).json({ success: false, message: 'Sumber link tidak ditemukan.' });
    }
    await source.destroy();
    res.json({
      success: true,
      message: 'Sumber link berhasil dihapus dari database.',
    });
  } catch (error) {
    console.error('[DELETE IMPORT SOURCE ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const resetDefaultSources = async (req, res) => {
  try {
    // Pastikan 4 sumber default ada di database
    for (const def of defaultImportSources) {
      const existing = await ImportSource.findOne({ where: { url: def.url } });
      if (!existing) {
        await ImportSource.create(def);
      } else {
        await existing.update({ isActive: true });
      }
    }
    const sources = await ImportSource.findAll({ order: [['id', 'ASC']] });
    res.json({
      success: true,
      message: '4 Sumber link default resmi Subang berhasil dimuat ke database!',
      sources,
    });
  } catch (error) {
    console.error('[RESET SOURCES ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllPostsAdmin,
  triggerAutoImportJobs,
  getImportSources,
  createImportSource,
  updateImportSource,
  deleteImportSource,
  resetDefaultSources,
};

