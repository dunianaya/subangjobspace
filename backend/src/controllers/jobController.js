const { Op } = require('sequelize');
const { Job, Company, User, Application } = require('../models');

const getJobs = async (req, res) => {
  try {
    const {
      search,
      district,
      jobType,
      category,
      minSalary,
      maxSalary,
      status = 'open',
      page = 1,
      limit = 12,
    } = req.query;

    const where = {};

    if (status !== 'all') {
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { companyName: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { requirements: { [Op.like]: `%${search}%` } },
      ];
    }

    if (district && district !== 'Semua Lokasi') {
      where.district = { [Op.like]: `%${district}%` };
    }

    if (jobType && jobType !== 'Semua Tipe') {
      where.jobType = jobType;
    }

    if (category && category !== 'Semua Kategori') {
      where.category = category;
    }

    if (minSalary && parseInt(minSalary, 10) > 0) {
      where.salaryMax = { [Op.gte]: parseInt(minSalary, 10) };
    }

    if (maxSalary && parseInt(maxSalary, 10) > 0) {
      where.salaryMin = { [Op.lte]: parseInt(maxSalary, 10) };
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows: jobs } = await Job.findAndCountAll({
      where,
      include: [
        {
          model: Company,
          as: 'company',
          attributes: ['id', 'companyName', 'logo', 'industry', 'city', 'district', 'verified'],
        },
      ],
      order: [
        ['isOfficialPlatform', 'DESC'],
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
      jobs,
    });
  } catch (error) {
    console.error('[GET JOBS ERROR]', error);
    res.status(500).json({ success: false, message: 'Gagal memuat lowongan kerja.', error: error.message });
  }
};

const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findByPk(id, {
      include: [
        {
          model: Company,
          as: 'company',
        },
        {
          model: User,
          as: 'poster',
          attributes: ['id', 'name', 'email', 'role'],
        },
      ],
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Lowongan pekerjaan tidak ditemukan.' });
    }

    // Increment views asynchronously
    job.increment('viewsCount');

    // Check if current logged in user has applied
    let hasApplied = false;
    let applicationData = null;
    if (req.user) {
      const existingApp = await Application.findOne({
        where: { jobId: job.id, userId: req.user.id },
      });
      if (existingApp) {
        hasApplied = true;
        applicationData = existingApp;
      }
    }

    res.json({
      success: true,
      job,
      hasApplied,
      applicationData,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createJob = async (req, res) => {
  try {
    const {
      title,
      district,
      address,
      jobType,
      category,
      experienceLevel,
      educationLevel,
      salaryMin,
      salaryMax,
      isSalaryNegotiable,
      hideSalary,
      description,
      requirements,
      benefits,
      deadline,
      companyNameCustom,
      isOfficialPlatform,
      applyType,
      externalApplyUrl,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Judul pekerjaan dan deskripsi wajib diisi.',
      });
    }

    let companyId = null;
    let companyName = companyNameCustom || '';
    let companyLogo = null;

    if (req.user.role === 'company') {
      const company = await Company.findOne({ where: { userId: req.user.id } });
      if (company) {
        companyId = company.id;
        companyName = company.companyName;
        companyLogo = company.logo;
      } else {
        companyName = req.user.name;
      }
    } else if (req.user.role === 'superadmin') {
      companyName = companyNameCustom || 'Subang Job Space Official';
    }

    const now = new Date();
    const job = await Job.create({
      title: title.trim(),
      companyId,
      postedByUserId: req.user.id,
      companyName: companyName || req.user.name,
      companyLogo,
      district: district || 'Subang Kota',
      address: address || null,
      jobType: jobType || 'Full-time',
      category: category || 'Manufaktur & Produksi',
      experienceLevel: experienceLevel || 'Fresh Graduate / Tanpa Pengalaman',
      educationLevel: educationLevel || 'SMA/SMK',
      salaryMin: salaryMin ? parseInt(salaryMin, 10) : 0,
      salaryMax: salaryMax ? parseInt(salaryMax, 10) : 0,
      isSalaryNegotiable: Boolean(isSalaryNegotiable),
      hideSalary: Boolean(hideSalary),
      description,
      requirements: requirements || null,
      benefits: benefits || null,
      deadline: deadline || null,
      status: 'open',
      isOfficialPlatform: req.user.role === 'superadmin' ? Boolean(isOfficialPlatform) : false,
      applyType: applyType === 'external' ? 'external' : 'internal',
      externalApplyUrl: externalApplyUrl ? externalApplyUrl.trim() : null,
      postedAt: now,
    });

    res.status(201).json({
      success: true,
      message: 'Lowongan pekerjaan berhasil dipublikasikan!',
      job,
    });
  } catch (error) {
    console.error('[CREATE JOB ERROR]', error);
    res.status(500).json({ success: false, message: 'Gagal membuat lowongan.', error: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Lowongan tidak ditemukan.' });
    }

    // Role check: Only poster or Superadmin can update
    if (req.user.role !== 'superadmin' && job.postedByUserId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak memiliki hak untuk mengedit lowongan ini.' });
    }

    const allowedFields = [
      'title', 'district', 'address', 'jobType', 'category', 'experienceLevel',
      'educationLevel', 'salaryMin', 'salaryMax', 'isSalaryNegotiable', 'hideSalary',
      'description', 'requirements', 'benefits', 'deadline', 'status', 'companyName',
      'applyType', 'externalApplyUrl'
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    res.json({
      success: true,
      message: 'Lowongan pekerjaan berhasil diperbarui.',
      job,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Lowongan tidak ditemukan.' });
    }

    if (req.user.role !== 'superadmin' && job.postedByUserId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak memiliki izin menghapus lowongan ini.' });
    }

    await job.destroy();

    res.json({
      success: true,
      message: 'Lowongan pekerjaan berhasil dihapus.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCompanyJobs = async (req, res) => {
  try {
    let where = {};
    if (req.user.role === 'company') {
      where = { postedByUserId: req.user.id };
    }

    const jobs = await Job.findAll({
      where,
      include: [
        {
          model: Application,
          as: 'applications',
          attributes: ['id', 'status', 'createdAt'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      jobs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getCompanyJobs,
};

