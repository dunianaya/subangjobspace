const nodemailer = require('nodemailer');

// Inisialisasi Transporter Nodemailer (Mendukung SMTP cPanel/Gmail/Hosting atau Mode Simulasi)
const createTransporter = async () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  // Jika SMTP belum disetel di .env, buat transporter aman untuk pengujian & development
  console.log('ℹ️  [SMTP NOTICE] Kredensial SMTP belum disetel di .env. Menggunakan mode simulasi email aman.');
  return nodemailer.createTransport({
    streamTransport: true,
    newline: 'windows',
  });
};

/**
 * Mengirimkan berkas lamaran dan CV lengkap pelamar ke email perusahaan / instansi
 */
const sendJobApplicationEmail = async ({ job, applicant, coverLetter, resumeData, recipientEmail }) => {
  try {
    const transporter = await createTransporter();

    // Parse resume data jika berbentuk string JSON
    let parsedResume = null;
    if (resumeData) {
      try {
        parsedResume = typeof resumeData === 'string' ? JSON.parse(resumeData) : resumeData;
      } catch (e) {
        parsedResume = null;
      }
    }

    // Tentukan penerima email (email perusahaan / instansi)
    const targetEmail = recipientEmail || job.company?.email || job.poster?.email || 'hrd@perusahaan-subang.id';

    // Format HTML CV Ringkas & Rapi di dalam email
    const educationsHtml = (parsedResume?.educations || [])
      .map(
        (edu) => `
        <li style="margin-bottom: 6px;">
          <strong>${edu.school || '-'}</strong> (${edu.year || '-'})<br/>
          <span style="color: #64748b; font-size: 13px;">${edu.degree || ''} ${edu.field ? '- ' + edu.field : ''}</span>
        </li>`
      )
      .join('');

    const experiencesHtml = (parsedResume?.experiences || [])
      .map(
        (exp) => `
        <li style="margin-bottom: 8px;">
          <strong>${exp.position || '-'}</strong> di <em>${exp.company || '-'}</em> (${exp.period || '-'})<br/>
          <span style="color: #475569; font-size: 13px;">${exp.description || ''}</span>
        </li>`
      )
      .join('');

    const skillsHtml = Array.isArray(parsedResume?.skills)
      ? parsedResume.skills
          .map(
            (s) =>
              `<span style="display:inline-block; background-color:#e0f2fe; color:#0369a1; padding:3px 8px; border-radius:6px; font-size:12px; margin:2px 4px 2px 0;">${s}</span>`
          )
          .join('')
      : typeof parsedResume?.skills === 'string'
      ? parsedResume.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map(
            (s) =>
              `<span style="display:inline-block; background-color:#e0f2fe; color:#0369a1; padding:3px 8px; border-radius:6px; font-size:12px; margin:2px 4px 2px 0;">${s}</span>`
          )
          .join('')
      : '-';

    const mailOptions = {
      from: process.env.SMTP_FROM || `"Subang Job Space" <${process.env.SMTP_USER || 'noreply@subangjobspace.com'}>`,
      to: targetEmail,
      cc: applicant.email, // Salinan tembusan otomatis ke email pelamar
      replyTo: applicant.email, // Jika HRD/Disnaker membalas email ini, otomatis terarah ke email pelamar
      subject: `[Lamaran Kerja Subang Job Space] - ${applicant.name} untuk posisi ${job.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
          <!-- Header -->
          <div style="background-color: #0f766e; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 20px; font-weight: bold; letter-spacing: -0.5px;">Subang Job Space</h1>
            <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Notifikasi Berkas Pelamar Baru Terkirim</p>
          </div>

          <div style="padding: 24px;">
            <!-- Informasi Lowongan -->
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
              <span style="display: inline-block; background-color: #ffedd5; color: #c2410c; font-size: 11px; font-weight: bold; padding: 2px 8px; border-radius: 4px; margin-bottom: 6px;">Posisi Dilamar</span>
              <h2 style="margin: 0; font-size: 17px; color: #0f172a;">${job.title}</h2>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #475569;">
                Perusahaan / Instansi: <strong>${job.companyName}</strong> (${job.district || 'Subang'})
              </p>
            </div>

            <!-- Profil Pelamar -->
            <h3 style="font-size: 15px; color: #0f172a; border-bottom: 2px solid #0f766e; padding-bottom: 6px; margin-top: 0;">
              Data Diri Kandidat
            </h3>
            <table style="width: 100%; font-size: 13px; color: #334155; margin-bottom: 20px;">
              <tr>
                <td style="width: 140px; padding: 4px 0; color: #64748b;">Nama Lengkap</td>
                <td style="font-weight: bold;">: ${applicant.name}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #64748b;">Nomor WhatsApp / HP</td>
                <td>: <a href="https://wa.me/${(applicant.phone || '').replace(/[^0-9]/g, '')}" style="color: #0d9488; font-weight: bold; text-decoration: none;">${applicant.phone || '-'}</a></td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #64748b;">Email Aktif</td>
                <td>: <a href="mailto:${applicant.email}" style="color: #0d9488; text-decoration: none;">${applicant.email}</a></td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #64748b;">Domisili / Lokasi</td>
                <td>: ${applicant.location || 'Kabupaten Subang'}</td>
              </tr>
            </table>

            <!-- Surat Pengantar -->
            <h3 style="font-size: 15px; color: #0f172a; border-bottom: 2px solid #0f766e; padding-bottom: 6px;">
              Surat Pengantar / Pesan Pelamar
            </h3>
            <div style="background-color: #f1f5f9; padding: 14px; border-radius: 8px; font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 24px; white-space: pre-line;">
              ${coverLetter || 'Dengan hormat, saya mengajukan lamaran pekerjaan untuk posisi ini. Terlampir rangkuman CV ATS saya.'}
            </div>

            <!-- Lampiran CV ATS -->
            <h3 style="font-size: 15px; color: #0f172a; border-bottom: 2px solid #0f766e; padding-bottom: 6px;">
              Lampiran CV ATS Terlampir (${parsedResume?.fullName || applicant.name})
            </h3>

            <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 24px; background-color: #fafafa;">
              <h4 style="margin: 0 0 6px 0; font-size: 16px; color: #0f172a;">${parsedResume?.fullName || applicant.name}</h4>
              <p style="margin: 0 0 12px 0; font-size: 12px; color: #64748b;">
                ${parsedResume?.title || applicant.headline || 'Pencari Kerja Aktif Subang'} | ${applicant.email} | ${applicant.phone || '-'}
              </p>

              ${parsedResume?.summary ? `
                <div style="margin-bottom: 14px;">
                  <strong style="font-size: 12px; color: #0f766e; text-transform: uppercase;">Ringkasan Profil:</strong>
                  <p style="margin: 4px 0 0 0; font-size: 13px; color: #334155; line-height: 1.5;">${parsedResume.summary}</p>
                </div>
              ` : ''}

              <div style="margin-bottom: 14px;">
                <strong style="font-size: 12px; color: #0f766e; text-transform: uppercase;">Keahlian / Skills:</strong>
                <div style="margin-top: 6px;">${skillsHtml}</div>
              </div>

              ${experiencesHtml ? `
                <div style="margin-bottom: 14px;">
                  <strong style="font-size: 12px; color: #0f766e; text-transform: uppercase;">Pengalaman Kerja:</strong>
                  <ul style="margin: 6px 0 0 0; padding-left: 20px; font-size: 13px;">${experiencesHtml}</ul>
                </div>
              ` : ''}

              ${educationsHtml ? `
                <div>
                  <strong style="font-size: 12px; color: #0f766e; text-transform: uppercase;">Riwayat Pendidikan:</strong>
                  <ul style="margin: 6px 0 0 0; padding-left: 20px; font-size: 13px;">${educationsHtml}</ul>
                </div>
              ` : ''}
            </div>

            <!-- Footer -->
            <div style="text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 12px; color: #94a3b8;">
              <p style="margin: 0;">Email ini dikirim secara otomatis melalui sistem bursa kerja <strong>Subang Job Space</strong>.</p>
              <p style="margin: 4px 0 0 0;">Hubungi pelamar melalui nomor WhatsApp atau email yang tertera di atas.</p>
            </div>
          </div>
        </div>
      `,
    };

    const isRealSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
    const info = await transporter.sendMail(mailOptions);
    if (isRealSmtp) {
      console.log(`📧 [REAL SMTP SENT] Berkas lamaran & CV terkirim nyata ke: ${targetEmail} (CC: ${applicant.email})`);
    } else {
      console.log(`ℹ️ [SIMULASI EMAIL] SMTP belum disetel di .env. Email ke ${targetEmail} (CC: ${applicant.email}) tercatat di database & konsol.`);
    }
    return { success: true, isRealSmtp, targetEmail, messageId: info.messageId };
  } catch (error) {
    console.error('❌ [EMAIL ERROR] Gagal mengirimkan email lamaran via SMTP:', error);
    // Kita tidak melempar error agar proses penyimpanan lamaran ke database tetap berhasil
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendJobApplicationEmail,
};

