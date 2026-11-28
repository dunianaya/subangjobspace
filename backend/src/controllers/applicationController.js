const { Application, Job, User, Company } = require('../models');
const { sendJobApplicationEmail } = require('../services/emailService');

const applyToJob = async (req, res) => {
  try {
    const { jobId, coverLetter, resumeData, applicantName, applicantEmail, applicantPhone } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'ID lowongan pekerjaan wajib disertakan.' });
    }

    const job = await Job.findByPk(jobId, {
      include: [
        { model: Company, as: 'company', attributes: ['id', 'companyName', 'email'] },
        { model: User, as: 'poster', attributes: ['id', 'name', 'email'] },
      ],
    });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Lowongan pekerjaan tidak ditemukan.' });
    }

    if (job.status === 'closed') {
      return res.status(400).json({ success: false, message: 'Pendaftaran untuk lowongan ini sudah ditutup.' });
    }

    // Check if user already applied
    const existing = await Application.findOne({
      where: { jobId, userId: req.user.id },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Anda sudah pernah mengirimkan lamaran untuk posisi ini.',
      });
    }

    // Validasi CV: Wajib memiliki CV ATS yang sudah dibuat
    const rawResume = resumeData || req.user.resumeData;
    let hasCv = false;
    let parsedCv = null;
    if (rawResume) {
      try {
        parsedCv = typeof rawResume === 'string' ? JSON.parse(rawResume) : rawResume;
        if (
          parsedCv &&
          (parsedCv.summary ||
            (parsedCv.skills && parsedCv.skills.length > 0) ||
            (parsedCv.experiences && parsedCv.experiences.length > 0) ||
            (parsedCv.educations && parsedCv.educations.length > 0))
        ) {
          hasCv = true;
        }
      } catch (e) {
        hasCv = false;
      }
    }

    if (!hasCv) {
      return res.status(400).json({
        success: false,
        needCv: true,
        message: 'Anda belum membuat CV ATS! Silakan buat CV terlebih dahulu menggunakan menu Buat CV ATS sebelum melamar.',
      });
    }

    const finalResume = typeof rawResume === 'object' ? JSON.stringify(rawResume) : rawResume;

    const application = await Application.create({
      jobId,
      userId: req.user.id,
      applicantName: applicantName || req.user.name,
      applicantEmail: applicantEmail || req.user.email,
      applicantPhone: applicantPhone || req.user.phone || '-',
      coverLetter: coverLetter || '',
      resumeSnapshot: finalResume,
      status: 'pending',
    });

    // Kirim notifikasi email via SMTP bersama CV ATS
    const emailResult = await sendJobApplicationEmail({
      job,
      applicant: {
        name: applicantName || req.user.name,
        email: applicantEmail || req.user.email,
        phone: applicantPhone || req.user.phone || '-',
        location: req.user.location || job.district,
        headline: req.user.headline,
      },
      coverLetter,
      resumeData: finalResume,
      recipientEmail: job.company?.email || job.poster?.email,
    });

    res.status(201).json({
      success: true,
      message: 'Lamaran Anda dan berkas CV ATS berhasil dikirimkan ke perusahaan/instansi!',
      application,
      emailSent: emailResult?.success || false,
    });
  } catch (error) {
    console.error('[APPLY ERROR]', error);
    res.status(500).json({ success: false, message: 'Gagal mengirim lamaran.', error: error.message });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Job,
          as: 'job',
          include: [
            {
              model: Company,
              as: 'company',
              attributes: ['id', 'companyName', 'logo', 'city', 'district'],
            },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      applications,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Lowongan tidak ditemukan.' });
    }

    // Check ownership
    if (req.user.role !== 'superadmin' && job.postedByUserId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak memiliki hak untuk melihat pelamar lowongan ini.' });
    }

    const applications = await Application.findAll({
      where: { jobId },
      include: [
        {
          model: User,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone', 'avatar', 'headline', 'location', 'isOpenToWork'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      job,
      applications,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, employerNotes } = req.body;

    const application = await Application.findByPk(id, {
      include: [{ model: Job, as: 'job' }],
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Data lamaran tidak ditemukan.' });
    }

    if (req.user.role !== 'superadmin' && application.job.postedByUserId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    if (status) {
      const validStatuses = ['pending', 'reviewing', 'interviewed', 'accepted', 'rejected'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Status tidak valid.' });
      }
      application.status = status;
    }

    if (employerNotes !== undefined) {
      application.employerNotes = employerNotes;
    }

    await application.save();

    res.json({
      success: true,
      message: 'Status lamaran berhasil diperbarui.',
      application,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
};

