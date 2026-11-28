require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, getSequelize } = require('../src/config/db');
const { User, Company, Job, Post, PostLike, PostComment, Application } = require('../src/models');

const sampleResumeBudi = {
  fullName: 'Budi Santoso, S.Kom',
  email: 'pencari.kerja@gmail.com',
  phone: '0812-3456-7890',
  location: 'Subang Kota, Jawa Barat',
  headline: 'Fullstack Web Developer & Data Entry Specialist',
  summary: 'Lulusan Sistem Informasi berdomisili di Subang dengan keahlian pengembangan aplikasi web modern (React, Node.js, MySQL) dan manajemen database. Memiliki integritas tinggi, disiplin, dan siap berkontribusi optimal bagi kemajuan perusahaan di wilayah Subang.',
  skills: ['React.js', 'Node.js', 'MySQL', 'Tailwind CSS', 'Microsoft Excel Lanjutan', 'Troubleshooting Hardware & Jaringan', 'Bahasa Inggris Pasif'],
  experiences: [
    {
      company: 'CV Subang Solusindo Tech',
      role: 'Junior Web Developer',
      period: '2023 - 2024',
      description: 'Mengembangkan dan merawat portal informasi internal berbasis web. Mengoptimalkan performa query SQL dan membantu perancangan database.',
    },
    {
      company: 'Dinas Kominfo Kab. Subang',
      role: 'Intern IT Support & Database Assistant',
      period: '2022 (6 Bulan)',
      description: 'Membantu inventarisasi perangkat IT dan input data administrasi kependudukan dengan akurasi 99%.',
    },
  ],
  educations: [
    {
      school: 'Universitas Subang (UNSUB)',
      degree: 'Sarjana Komputer (S.Kom) - Sistem Informasi',
      period: '2019 - 2023',
      description: 'IPK 3.65 / 4.00. Juara 2 Lomba Karya Ilmiah Teknologi Kab. Subang 2022.',
    },
    {
      school: 'SMK Negeri 1 Subang',
      degree: 'Teknik Komputer dan Jaringan (TKJ)',
      period: '2016 - 2019',
      description: 'Fokus pada instalasi jaringan komputer, mikrotik, dan perakitan PC.',
    },
  ],
  certifications: [
    {
      name: 'BNSP - Junior Web Developer',
      issuer: 'Badan Nasional Sertifikasi Profesi',
      year: '2023',
    },
    {
      name: 'Google Career Certificate - IT Support Professional',
      issuer: 'Coursera & Google',
      year: '2022',
    },
  ],
};

async function seedDatabase() {
  console.log('\n======================================================');
  console.log('🌱 MENJALANKAN DATABASE SEEDER SUBANG JOB SPACE');
  console.log('======================================================\n');

  try {
    await connectDB();
    console.log('🔄 Memperbarui struktur tabel (force sync)...');
    await getSequelize().sync({ force: true });

    console.log('🧹 Membersihkan data lama...');
    await PostComment.destroy({ where: {} });
    await PostLike.destroy({ where: {} });
    await Post.destroy({ where: {} });
    await Application.destroy({ where: {} });
    await Job.destroy({ where: {} });
    await Company.destroy({ where: {} });
    await User.destroy({ where: {} });

    console.log('👤 Membuat akun Superadmin, Perusahaan, dan Pencari Kerja...');
    const defaultPassword = await bcrypt.hash('password123', 10);

    // 1. Superadmin
    const admin = await User.create({
      name: 'Superadmin Subang Job Space',
      email: 'admin@subangjobspace.com',
      password: defaultPassword,
      role: 'superadmin',
      phone: '0811-2233-4455',
      headline: 'Official Subang Job Space Administrator',
      bio: 'Administrator resmi platform Subang Job Space. Melayani koordinasi lowongan kerja, kemitraan industri, dan fasilitasi talenta Subang.',
      location: 'Subang Kota, Subang',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    });

    // 2. Company 1: PT Subang JobSpace
    const subangJobSpaceUser = await User.create({
      name: 'HRD PT Subang JobSpace',
      email: 'subangjobspace@gmail.com',
      password: defaultPassword,
      role: 'company',
      phone: '0812-2000-2026',
      headline: 'Official Recruitment Team',
      location: 'Subang Kota, Subang',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=200&q=80',
    });

    const subangJobSpaceCompany = await Company.create({
      userId: subangJobSpaceUser.id,
      companyName: 'PT Subang JobSpace',
      logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
      industry: 'Penyedia Layanan Karier & Ketenagakerjaan',
      address: 'Jl. Raya Subang Kota No. 45',
      city: 'Subang',
      district: 'Subang',
      website: 'https://subangjobspace.dunianaya.com',
      phone: '0812-2000-2026',
      email: 'subangjobspace@gmail.com',
      employeeCount: '50-100 Karyawan',
      description: 'PT Subang JobSpace merupakan mitra resmi penyedia lowongan kerja, konsultasi karir, dan penempatan tenaga kerja terpercaya di wilayah Kabupaten Subang.',
      verified: true,
    });

    // 3. Company 2: PT Dahana
    const dahanaUser = await User.create({
      name: 'Talent Acquisition PT Dahana',
      email: 'hr@dahana.id',
      password: defaultPassword,
      role: 'company',
      phone: '0260-7423333',
      headline: 'BUMN Energetic Material Recruitment',
      location: 'Cibogo, Subang',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=200&q=80',
    });

    const dahanaCompany = await Company.create({
      userId: dahanaUser.id,
      companyName: 'PT Dahana (Persero)',
      logo: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=200&q=80',
      industry: 'Industri Pertahanan & Energetika',
      address: 'Kawasan Energetic Material Center (EMC), Jl. Raya Subang - Cikamurang KM 12',
      city: 'Subang',
      district: 'Cibogo',
      website: 'https://dahana.id',
      phone: '0260-7423333',
      email: 'hr@dahana.id',
      employeeCount: '1.000+ Karyawan',
      description: 'PT Dahana adalah BUMN terkemuka yang bergerak di bidang bahan berenergi tinggi (energetic materials) dengan fasilitas pusat riset dan pabrik terbesar di Asia Tenggara yang berpusat di Cibogo, Subang.',
      verified: true,
    });

    // 4. Company 3: Kopi Asep Subang
    const kopiUser = await User.create({
      name: 'Management Kopi Asep Subang',
      email: 'karir@kopisubang.com',
      password: defaultPassword,
      role: 'company',
      phone: '0852-1234-9999',
      headline: 'Hospitality & F&B Manager',
      location: 'Jalancagak, Subang',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=200&q=80',
    });

    const kopiCompany = await Company.create({
      userId: kopiUser.id,
      companyName: 'Kopi Asep Subang & Roastery',
      logo: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=200&q=80',
      industry: 'F&B, Cafe & Restoran',
      address: 'Jl. Raya Ciater - Jalancagak No. 45',
      city: 'Subang',
      district: 'Jalancagak',
      website: 'https://kopisubang.com',
      phone: '0852-1234-9999',
      email: 'karir@kopisubang.com',
      employeeCount: '30-50 Karyawan',
      description: 'Destinasi cafe & roastery kopi khas lereng pegunungan Subang Selatan yang memadukan sajian kopi lokal premium dengan nuansa alam pesona Ciater.',
      verified: true,
    });

    // 5. User 1: Budi Santoso (Pencari Kerja Utama)
    const budiUser = await User.create({
      name: 'Budi Santoso',
      email: 'pencari.kerja@gmail.com',
      password: defaultPassword,
      role: 'user',
      phone: '0812-3456-7890',
      headline: 'Junior Web Developer & IT Support | Open To Work',
      bio: 'Fresh graduate & IT enthusiast domisili Subang Kota. Bersemangat mencari tantangan baru dalam bidang teknologi informasi, administrasi digital, dan web dev.',
      location: 'Subang Kota, Subang',
      isOpenToWork: true,
      resumeData: JSON.stringify(sampleResumeBudi),
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    });

    // 6. User 2: Siti Rahmawati (Open to Work)
    const sitiUser = await User.create({
      name: 'Siti Rahmawati',
      email: 'siti.rahmawati@gmail.com',
      password: defaultPassword,
      role: 'user',
      phone: '0857-9876-5432',
      headline: 'Staff Administrasi & Pergudangan | #OpenToWork Subang',
      bio: 'Lulusan SMK Jurusan Administrasi Perkantoran. Teliti, cekatan, dan berpengalaman magang input data pergudangan serta pengarsipan dokumen.',
      location: 'Pagaden, Subang',
      isOpenToWork: true,
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    });

    // 7. User 3: Asep Kurniawan (Sudah Bekerja / Tidak Open to Work)
    const asepUser = await User.create({
      name: 'Asep Kurniawan',
      email: 'asep.kurniawan@gmail.com',
      password: defaultPassword,
      role: 'user',
      phone: '0821-1122-3344',
      headline: 'Teknisi Maintenance di PT Taekwang Indonesia (Sudah Bekerja)',
      bio: 'Alumni SMKN 1 Subang. Saat ini telah bekerja sebagai teknisi maintenance lini produksi di PT Taekwang Indonesia kawasan Kalijati.',
      location: 'Kalijati, Subang',
      isOpenToWork: false, // SUDAH MENDAPAT KERJA
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    });

    // 8. User 4: Rina Wulandari (Open to Work)
    const rinaUser = await User.create({
      name: 'Rina Wulandari, S.E.',
      email: 'rina.wulandari@gmail.com',
      password: defaultPassword,
      role: 'user',
      phone: '0813-7788-9900',
      headline: 'Staff Keuangan & Akuntansi | #OpenToWork Subang',
      bio: 'Sarjana Ekonomi Akuntansi. Memiliki sertifikat Brevet Pajak A/B, berpengalaman mengelola laporan kas masuk/keluar, dan siap ditempatkan di seluruh wilayah Subang.',
      location: 'Subang Kota, Subang',
      isOpenToWork: true,
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    });

    console.log('💼 Mengisi daftar lowongan pekerjaan di wilayah Subang...');

    // Job 1: Internal 1-Click Apply
    const job1 = await Job.create({
      title: 'Operator Produksi & Perakitan (Assembly)',
      companyId: subangJobSpaceCompany.id,
      postedByUserId: subangJobSpaceUser.id,
      companyName: 'PT Subang JobSpace',
      companyLogo: subangJobSpaceCompany.logo,
      district: 'Subang',
      address: 'Jl. Raya Subang Kota No. 45, Subang',
      jobType: 'Full-time',
      category: 'Manufaktur & Produksi',
      experienceLevel: 'Fresh Graduate / Tanpa Pengalaman',
      educationLevel: 'SMA/SMK',
      salaryMin: 3450000,
      salaryMax: 4200000,
      isSalaryNegotiable: false,
      hideSalary: false, // Gaji dispill
      applyType: 'internal', // 1-Click Apply di Platform
      description: 'Kami membuka kesempatan berkarir bagi putra-putri daerah Subang dan sekitarnya untuk bergabung sebagai Operator Produksi & Assembly lini perakitan sepatu ekspor dengan lingkungan kerja berstandar internasional.',
      requirements: '- Pria/Wanita, usia 18 - 26 tahun\n- Pendidikan minimal SMA/SMK sederajat semua jurusan\n- Sehat jasmani dan rohani (bebas buta warna)\n- Mampu bekerja dalam tim dan teliti\n- Bersedia bekerja dalam sistem shift',
      benefits: '- Gaji pokok sesuai UMK Subang + Lembur resmi\n- Tunjangan transport & makan di kantin ber-AC\n- BPJS Kesehatan & Ketenagakerjaan lengkap\n- Pelatihan keselamatan kerja (K3)',
      deadline: '2026-12-31',
      status: 'open',
      isOfficialPlatform: false,
      viewsCount: 342,
    });

    // Job 2: External Hyperlink Apply & Gaji Dirahasiakan (Gaji tidak dispill)
    const job2 = await Job.create({
      title: 'Staff Maintenance & Teknisi Mekanikal',
      companyId: dahanaCompany.id,
      postedByUserId: dahanaUser.id,
      companyName: 'PT Dahana (Persero)',
      companyLogo: dahanaCompany.logo,
      district: 'Cibogo',
      address: 'Kawasan Energetic Material Center (EMC), Cibogo, Subang',
      jobType: 'Full-time',
      category: 'Teknik & Mekanik',
      experienceLevel: '1-2 Tahun',
      educationLevel: 'D3/S1',
      salaryMin: 4500000,
      salaryMax: 6500000,
      isSalaryNegotiable: true,
      hideSalary: true, // GAJI TIDAK DISPILL (Dirahasiakan / Kompetitif)
      applyType: 'external', // HYPERLINK KE WEBSITE EKSTERNAL
      externalApplyUrl: 'https://dahana.id/karir',
      description: 'Bertanggung jawab terhadap perawatan rutin, troubleshooting mesin pabrik, serta pemeliharaan utilitas mekanik di lingkungan pabrik bahan peledak sipil berteknologi canggih.',
      requirements: '- Pendidikan minimal D3/S1 Teknik Mesin / Mekatronika / Elektro\n- Pengalaman minimal 1 tahun di bidang maintenance pabrik manufaktur\n- Memahami diagram kelistrikan, hidrolik, dan pneumatik\n- Disiplin tinggi terhadap regulasi K3 dan keselamatan bahan peledak',
      benefits: '- Gaji kompetitif BUMN\n- Asuransi kesehatan swasta + BPJS\n- Tunjangan Hari Raya & Insentif tahunan\n- Jenjang karir profesional',
      deadline: '2026-11-30',
      status: 'open',
      isOfficialPlatform: true,
      viewsCount: 198,
    });

    // Job 3: External Hyperlink Apply ke Google Form / Website
    const job3 = await Job.create({
      title: 'Barista & Front-of-House Supervisor',
      companyId: kopiCompany.id,
      postedByUserId: kopiUser.id,
      companyName: 'Kopi Asep Subang & Roastery',
      companyLogo: kopiCompany.logo,
      district: 'Jalancagak',
      address: 'Jl. Raya Ciater - Jalancagak No. 45',
      jobType: 'Full-time',
      category: 'F&B / Restoran',
      experienceLevel: 'Fresh Graduate / Tanpa Pengalaman',
      educationLevel: 'SMA/SMK',
      salaryMin: 2800000,
      salaryMax: 3500000,
      isSalaryNegotiable: true,
      hideSalary: false,
      applyType: 'external',
      externalApplyUrl: 'https://forms.gle/sampleKopiSubangCareer',
      description: 'Menyajikan sajian kopi espresso-based dan manual brew untuk para wisatawan dan warga lokal, mengelola operasional kasir, serta memberikan pelayanan ramah khas hospitality Subang.',
      requirements: '- Pria/Wanita berpenampilan rapi dan komunikatif\n- Minat tinggi pada dunia kopi dan pelayanan konsumen\n- Pengalaman barista nilai plus, pemula dengan antusiasme dipersilakan melamar (training disediakan)',
      benefits: '- Gaji pokok + Service Charge / Tips bulanan\n- Makan harian & free kopi barista shift\n- Pelatihan brewing & sensory latte art bersertifikat',
      deadline: '2026-11-20',
      status: 'open',
      isOfficialPlatform: false,
      viewsCount: 125,
    });

    // Job 4: Official Platform Job (Internal 1-Click Apply)
    const job4 = await Job.create({
      title: 'IT Helpdesk & Data Entry Support',
      companyId: null,
      postedByUserId: admin.id,
      companyName: 'Subang Job Space Official',
      companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=200&q=80',
      district: 'Subang Kota',
      address: 'Pusat Pemerintahan Kab. Subang',
      jobType: 'Kontrak',
      category: 'IT & Software',
      experienceLevel: 'Fresh Graduate / Tanpa Pengalaman',
      educationLevel: 'D3/S1',
      salaryMin: 3600000,
      salaryMax: 4500000,
      isSalaryNegotiable: false,
      hideSalary: false,
      applyType: 'internal',
      description: 'Mendukung operasional sistem digital pelayanan masyarakat Subang, verifikasi data lowongan, serta memberikan bantuan teknis bagi pengguna portal.',
      requirements: '- Menguasai pengoperasian komputer dan aplikasi perkantoran (Word, Excel, Google Sheets)\n- Familiar dengan sistem basis data dasar dan troubleshooting jaringan\n- Komunikatif dan sabar dalam melayani konsultasi pengguna',
      benefits: '- Penugasan resmi dengan sertifikat pengalaman kerja\n- Suasana kerja dinamis dan fleksibel',
      deadline: '2026-12-15',
      status: 'open',
      isOfficialPlatform: true,
      viewsCount: 260,
    });

    console.log('📱 Membuat Feed Interaktif (Open to Work & Lowongan)...');

    // Post 1: Open to work Budi
    const post1 = await Post.create({
      userId: budiUser.id,
      postType: 'open_to_work',
      title: 'Ready to contribute in Subang! #OpenToWork',
      content: 'Halo rekan-rekan dan HRD perusahaan di Subang! 👋 Saya Budi Santoso, domisili Subang Kota. Saya memiliki latar belakang di bidang IT Web Development dan administrasi database. Siap bekerja di wilayah Subang Kota, Kalijati, Cibogo, maupun sekitarnya. CV ATS lengkap sudah saya lampirkan di profil. Silakan hubungi saya jika ada posisi yang relevan! 🚀',
      tags: 'OpenToWork, ITSubang, JuniorDeveloper, SubangKota, SiapKerja',
      likesCount: 14,
      commentsCount: 3,
      status: 'active',
    });

    // Post 2: Open to work Siti
    const post2 = await Post.create({
      userId: sitiUser.id,
      postType: 'open_to_work',
      title: 'Siap bergabung sebagai Staff Administrasi / Pergudangan',
      content: 'Salam hangat! Saya Siti Rahmawati dari Pagaden, Subang. Mencari lowongan pekerjaan di bagian Administrasi, Admin Gudang, ataupun Kasir. Memiliki sertifikat kejuruan administrasi perkantoran dan mampu mengoperasikan komputer dengan cepat.',
      tags: 'OpenToWork, AdminGudang, Pagaden, LokerSubang2026',
      likesCount: 8,
      commentsCount: 1,
      status: 'active',
    });

    // Post 3: Subang JobSpace Job Announcement
    const post3 = await Post.create({
      userId: subangJobSpaceUser.id,
      postType: 'job_announcement',
      title: 'Lowongan Operator Produksi & Staff Mitra Subang 2026',
      content: 'Kabar gembira untuk pencari kerja Subang! PT Subang JobSpace membuka rekrutmen gelombang terbaru untuk Operator & Staff mitra kerja terverifikasi. Proses pendaftaran gratis tanpa pungutan biaya apapun. Langsung lamar dengan 1-Klik melalui portal ini!',
      tags: 'LokerSubang, SubangJobSpace, KarirSubang, OperatorProduksi',
      linkedJobId: job1.id,
      likesCount: 29,
      commentsCount: 5,
      status: 'active',
    });

    // Post 4: Admin post
    const post4 = await Post.create({
      userId: admin.id,
      postType: 'general',
      title: 'Tips Lolos Interview Kerja di Kawasan Industri Subang',
      content: '💡 Tips Karir: Saat menghadiri interview di perusahaan manufaktur Subang, pastikan Anda:\n1. Membawa CV ATS yang rapi (bisa gunakan fitur CV Generator kami!)\n2. Datang 15 menit lebih awal\n3. Kenakan pakaian rapi, sopan, dan bersepatu\n4. Tunjukkan antusiasme dan komitmen untuk belajar.\n\nSemoga sukses rekan pencari kerja Subang!',
      tags: 'TipsKarir, LokerSubang, InfoSubang, CVGenerator',
      likesCount: 42,
      commentsCount: 4,
      status: 'active',
    });

    // Add comments to post1
    await PostComment.create({
      postId: post1.id,
      userId: kopiUser.id,
      content: 'Halo Mas Budi! Keren portofolionya. Nanti kami pelajari profilnya ya untuk kebutuhan sistem inventaris cafe kami.',
    });

    await PostComment.create({
      postId: post1.id,
      userId: subangJobSpaceUser.id,
      content: 'Semangat Mas Budi! Profil IT yang berdomisili lokal sangat dibutuhkan untuk integrasi sistem di kawasan industri.',
    });

    // Add Likes
    await PostLike.create({ postId: post1.id, userId: kopiUser.id });
    await PostLike.create({ postId: post1.id, userId: subangJobSpaceUser.id });
    await PostLike.create({ postId: post3.id, userId: budiUser.id });
    await PostLike.create({ postId: post4.id, userId: budiUser.id });

    console.log('📝 Membuat contoh lamaran pekerjaan (Application)...');
    await Application.create({
      jobId: job1.id,
      userId: budiUser.id,
      applicantName: budiUser.name,
      applicantEmail: budiUser.email,
      applicantPhone: budiUser.phone,
      coverLetter: 'Dengan hormat, saya berminat untuk mengisi posisi ini dengan dedikasi tinggi dan kesiapan bekerja di PT Subang JobSpace.',
      resumeSnapshot: JSON.stringify(sampleResumeBudi),
      status: 'reviewing',
      employerNotes: 'Kandidat potensial dari Subang Kota, jadwalkan tes fisik & wawancara minggu depan.',
    });

    await Application.create({
      jobId: job4.id,
      userId: budiUser.id,
      applicantName: budiUser.name,
      applicantEmail: budiUser.email,
      applicantPhone: budiUser.phone,
      coverLetter: 'Mengajukan diri untuk posisi IT Helpdesk dengan latar belakang S.Kom dan keahlian web/database.',
      resumeSnapshot: JSON.stringify(sampleResumeBudi),
      status: 'pending',
    });

    console.log('\n======================================================');
    console.log('🎉 SEEDING DATABASE SELESAI DENGAN SUKSES!');
    console.log('📋 Akun Demo Siap Pakai:');
    console.log('   1. Superadmin : admin@subangjobspace.com (Pass: password123)');
    console.log('   2. Perusahaan : subangjobspace@gmail.com (Pass: password123)');
    console.log('   3. Pencari Kerja: pencari.kerja@gmail.com (Pass: password123)');
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal melakukan seeding database:', err);
    process.exit(1);
  }
}

seedDatabase();

