const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');
const { JWT_SECRET } = require('../middlewares/auth');

const register = async (req, res) => {
  try {
    const { name, email, password, role, companyName, industry, district, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi.',
      });
    }

    const existingUser = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan gunakan email lain atau login.',
      });
    }

    const validRole = ['user', 'company', 'superadmin'].includes(role) ? role : 'user';
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: validRole,
      phone: phone || null,
      headline: validRole === 'user' ? 'Pencari Kerja Aktif | Subang' : null,
      location: district ? `${district}, Subang` : 'Subang Kota, Subang',
      status: 'active',
    });

    let companyProfile = null;
    if (validRole === 'company') {
      companyProfile = await Company.create({
        userId: newUser.id,
        companyName: companyName ? companyName.trim() : name.trim(),
        industry: industry || 'Manufaktur & Industri',
        city: 'Subang',
        district: district || 'Subang Kota',
        phone: phone || null,
        email: email.toLowerCase().trim(),
        description: `Profil resmi ${companyName || name} yang berlokasi di wilayah Subang.`,
        verified: true,
      });
    }

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = newUser.toJSON();
    delete safeUser.password;
    safeUser.companyProfile = companyProfile;

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil! Selamat datang di Loker Subang Reborn.',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('[AUTH REGISTER ERROR]', error);
    res.status(500).json({
      success: false,
      message: 'Gagal melakukan registrasi.',
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    const user = await User.findOne({
      where: { email: email.toLowerCase().trim() },
      include: [{ model: Company, as: 'companyProfile' }],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Akun Anda sedang ditangguhkan / dibekukan oleh Superadmin.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = user.toJSON();
    delete safeUser.password;

    res.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('[AUTH LOGIN ERROR]', error);
    res.status(500).json({
      success: false,
      message: 'Gagal login.',
      error: error.message,
    });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Company, as: 'companyProfile' }],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const safeUser = user.toJSON();
    delete safeUser.password;

    res.json({
      success: true,
      user: safeUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, headline, bio, location, phone, avatar, isOpenToWork, resumeData } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    if (name !== undefined) user.name = name;
    if (headline !== undefined) user.headline = headline;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;
    if (isOpenToWork !== undefined) user.isOpenToWork = Boolean(isOpenToWork);
    if (resumeData !== undefined) {
      user.resumeData = typeof resumeData === 'object' ? JSON.stringify(resumeData) : resumeData;
    }

    await user.save();

    const safeUser = user.toJSON();
    delete safeUser.password;

    res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      user: safeUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateCompanyProfile = async (req, res) => {
  try {
    const { companyName, logo, banner, industry, address, city, district, website, phone, email, description, employeeCount } = req.body;

    let company = await Company.findOne({ where: { userId: req.user.id } });

    if (!company) {
      company = await Company.create({
        userId: req.user.id,
        companyName: companyName || req.user.name,
      });
    }

    if (companyName !== undefined) company.companyName = companyName;
    if (logo !== undefined) company.logo = logo;
    if (banner !== undefined) company.banner = banner;
    if (industry !== undefined) company.industry = industry;
    if (address !== undefined) company.address = address;
    if (city !== undefined) company.city = city;
    if (district !== undefined) company.district = district;
    if (website !== undefined) company.website = website;
    if (phone !== undefined) company.phone = phone;
    if (email !== undefined) company.email = email;
    if (description !== undefined) company.description = description;
    if (employeeCount !== undefined) company.employeeCount = employeeCount;

    await company.save();

    res.json({
      success: true,
      message: 'Profil perusahaan berhasil diperbarui.',
      company,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  updateCompanyProfile,
};

