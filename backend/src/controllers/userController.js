const { Op } = require('sequelize');
const { User, Company, Job, Post } = require('../models');

// Search users & talent pool in Subang
const searchUsers = async (req, res) => {
  try {
    const { search, role = 'user', openToWork, location, page = 1, limit = 15 } = req.query;

    const where = { status: 'active' };

    if (role && role !== 'all') {
      where.role = role;
    }

    if (openToWork === 'true') {
      where.isOpenToWork = true;
    }

    if (location && location !== 'Semua Lokasi') {
      where.location = { [Op.like]: `%${location}%` };
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { headline: { [Op.like]: `%${search}%` } },
        { bio: { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      include: [{ model: Company, as: 'companyProfile' }],
      order: [
        ['isOpenToWork', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      limit: parseInt(limit, 10),
      offset,
    });

    res.json({
      success: true,
      total: count,
      page: parseInt(page, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
      users,
    });
  } catch (error) {
    console.error('[SEARCH USERS ERROR]', error);
    res.status(500).json({ success: false, message: 'Gagal mencari pengguna.', error: error.message });
  }
};

// Get public profile of a user
const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Company, as: 'companyProfile' },
        {
          model: Post,
          as: 'posts',
          where: { status: 'active' },
          required: false,
          limit: 5,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    let companyJobs = [];
    if (user.role === 'company') {
      companyJobs = await Job.findAll({
        where: { postedByUserId: user.id, status: 'open' },
        limit: 6,
        order: [['createdAt', 'DESC']],
      });
    }

    res.json({
      success: true,
      user,
      companyJobs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Quick toggle Open to Work status for current user
const toggleOpenToWork = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    const newStatus = !user.isOpenToWork;
    user.isOpenToWork = newStatus;

    if (newStatus && (!user.headline || user.headline.includes('Sudah Bekerja'))) {
      user.headline = 'Pencari Kerja Aktif | #OpenToWork Subang';
    } else if (!newStatus && (!user.headline || user.headline.includes('OpenToWork') || user.headline.includes('Pencari Kerja'))) {
      user.headline = 'Sudah Bekerja / Berkarier Aktif di Subang';
    }

    await user.save();

    const safeUser = user.toJSON();
    delete safeUser.password;

    res.json({
      success: true,
      message: newStatus
        ? 'Status berhasil diubah: Anda kini aktif ditandai #OpenToWork di Subang!'
        : 'Status berhasil diubah: Selamat atas pekerjaan baru Anda! Status #OpenToWork telah dinonaktifkan.',
      isOpenToWork: user.isOpenToWork,
      user: safeUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  searchUsers,
  getUserProfile,
  toggleOpenToWork,
};

