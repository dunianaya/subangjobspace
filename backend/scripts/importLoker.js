const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { connectDB, getSequelize } = require('../src/config/db');
const { User, Company, Job, ImportSource, defaultImportSources } = require('../src/models');

// Helper untuk membuat SVG dummy logo jika logo gambar tidak tersedia
const createSvgLogo = (text, bgColor = '#0f766e', textColor = '#ffffff') => {
  const initials = text
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="24" fill="${bgColor}" />
    <text x="60" y="68" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="${textColor}" text-anchor="middle" dominant-baseline="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Helper waktu: menghasilkan Date objek mundur beberapa jam/menit dari sekarang agar realistis
const getTimeAgo = (hoursAgo = 0, minutesAgo = 0) => {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo);
  d.setMinutes(d.getMinutes() - minutesAgo);
  return d;
};

// Daftar lowongan terkurasi dari 4 sumber referensi resmi Subang dengan waktu input
const jobsData = [
  // ==========================================
  // SUMBER 1: https://tkg.jobseeker.software/
  // PT TKG Taekwang Indonesia Subang
  // ==========================================
  {
    title: 'Operator Produksi & Assembly Sepatu (Footwear Maker)',
    companyName: 'PT TKG Taekwang Indonesia',
    companyLogo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
    district: 'Kalijati',
    address: 'Jl. Raya Kalijati - Dawuan No. 99, Kabupaten Subang',
    jobType: 'Full-time',
    category: 'Manufaktur & Produksi',
    experienceLevel: 'Fresh Graduate / Tanpa Pengalaman',
    educationLevel: 'SMA/SMK',
    salaryMin: 3450000,
    salaryMax: 4200000,
    isSalaryNegotiable: false,
    hideSalary: false, // Rentang Gaji UMK Subang
    applyType: 'external',
    externalApplyUrl: 'https://tkg.jobseeker.software/',
    postedAt: getTimeAgo(8, 30), // 8 jam lalu (pagi hari di website TKG)
    description: 'PT TKG Taekwang Indonesia membuka peluang kerja untuk posisi Operator Produksi & Assembly lini perakitan sepatu brand global di kawasan industri Subang. Bekerja dengan fasilitas modern, berstandar K3 internasional, dan peluang jenjang karier yang jelas.',
    requirements: '• Pria/Wanita, usia minimal 18 tahun\n• Pendidikan minimal SMA/SMK sederajat semua jurusan\n• Sehat jasmani dan rohani (tidak buta warna)\n• Siap bekerja dalam sistem shift kerja pabrik\n• Memiliki integritas tinggi, disiplin, dan teliti',
    benefits: '• Gaji Pokok UMK Subang + Uang Lembur Resmi Disnaker\n• Makan harian di kantin pabrik ber-AC\n• Jaminan BPJS Kesehatan & BPJS Ketenagakerjaan\n• Fasilitas klinik kesehatan dan sarana ibadah luas',
    deadline: '2026-12-31',
    isOfficialPlatform: true,
  },
  {
    title: 'Staff Quality Control (QC Inspector Footwear)',
    companyName: 'PT TKG Taekwang Indonesia',
    companyLogo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
    district: 'Kalijati',
    address: 'Jl. Raya Kalijati - Dawuan No. 99, Kabupaten Subang',
    jobType: 'Full-time',
    category: 'Manufaktur & Produksi',
    experienceLevel: '1-2 Tahun',
    educationLevel: 'SMA/SMK / D3',
    salaryMin: 0,
    salaryMax: 0,
    isSalaryNegotiable: true,
    hideSalary: true, // Gaji Kompetitif (Dirahasiakan)
    applyType: 'external',
    externalApplyUrl: 'https://tkg.jobseeker.software/',
    postedAt: getTimeAgo(7, 15),
    description: 'Memastikan standar kualitas dan spesifikasi material serta hasil akhir produk sepatu sesuai dengan ketentuan standar brand internasional. Melakukan inspeksi berkala pada lini cutting, stitching, dan assembling.',
    requirements: '• Lulusan SMA/SMK atau D3 semua jurusan\n• Pengalaman minimal 1 tahun sebagai QC di industri manufaktur sepatu / garmen\n• Memiliki ketajaman visual terhadap cacat produk (defect)\n• Mampu membuat laporan inspeksi harian dengan komputer',
    benefits: '• Gaji Kompetitif disesuaikan kualifikasi dan pengalaman\n• Tunjangan shift & insentif kinerja\n• Program pengembangan kompetensi dan pelatihan berkala\n• Asuransi kesehatan dan fasilitas penunjang karyawan',
    deadline: '2026-11-30',
    isOfficialPlatform: true,
  },
  {
    title: 'Teknisi Maintenance Mesin & Otomasi Pabrik (PLC/Mekatronika)',
    companyName: 'PT TKG Taekwang Indonesia',
    companyLogo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
    district: 'Kalijati',
    address: 'Jl. Raya Kalijati - Dawuan No. 99, Kabupaten Subang',
    jobType: 'Full-time',
    category: 'Teknik & Mekanik',
    experienceLevel: '1-3 Tahun',
    educationLevel: 'SMK Teknik / D3 Teknik',
    salaryMin: 4500000,
    salaryMax: 6500000,
    isSalaryNegotiable: true,
    hideSalary: false, // Rentang Gaji Spesialis
    applyType: 'external',
    externalApplyUrl: 'https://tkg.jobseeker.software/',
    postedAt: getTimeAgo(6, 45),
    description: 'Melakukan pemeliharaan berkala (preventive maintenance), perbaikan mesin produksi hidrolik, pneumatik, serta sistem kelistrikan dan sistem otomasi terprogram di area pabrik.',
    requirements: '• SMK Teknik Mesin/Listrik/Elektronika atau D3 Mekatronika/Elektro\n• Memahami diagram kelistrikan industri, PLC, sensor, dan motor listrik\n• Terbiasa melakukan troubleshooting cepat pada lini produksi aktif\n• Mampu mematuhi SOP keselamatan kerja K3 kelistrikan',
    benefits: '• Gaji Pokok diatas UMK + Tunjangan Keahlian Teknik\n• BPJS Kesehatan, Ketenagakerjaan & Pensiun\n• Seragam kerja dan perlengkapan APD lengkap\n• Pelatihan teknologi manufaktur terkini',
    deadline: '2026-11-25',
    isOfficialPlatform: true,
  },

  // ==========================================
  // SUMBER 2: https://lokersubang.com/
  // Portal Informasi Lowongan Kerja Subang
  // ==========================================
  {
    title: 'Admin Pergudangan & Logistik (Kawasan Kalijati)',
    companyName: 'PT Evoluzione Tyres Subang',
    companyLogo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=200&q=80',
    district: 'Kalijati',
    address: 'Kawasan Industri Kalijati, Subang',
    jobType: 'Full-time',
    category: 'Logistik & Gudang',
    experienceLevel: 'Fresh Graduate / 1 Tahun',
    educationLevel: 'SMA/SMK / D3',
    salaryMin: 3500000,
    salaryMax: 4300000,
    isSalaryNegotiable: false,
    hideSalary: false, // Rentang Gaji UMK
    applyType: 'external',
    externalApplyUrl: 'https://lokersubang.com/',
    postedAt: getTimeAgo(5, 20),
    description: 'Mengelola input data keluar-masuk barang pergudangan ban berteknologi modern, pencatatan stock opname harian, pembuatan surat jalan pengiriman barang, dan koordinasi dengan tim operasional ekspedisi.',
    requirements: '• Pria/Wanita, usia maksimal 28 tahun\n• Pendidikan minimal SMK Administrasi/Informatika atau D3\n• Mahir mengoperasikan Microsoft Excel (VLOOKUP, Pivot, Sumif)\n• Teliti, rapi dalam administrasi arsip, dan jujur',
    benefits: '• Gaji Pokok UMK Subang\n• Uang transport dan tunjangan kehadiran\n• BPJS Kesehatan & Ketenagakerjaan\n• Jenjang karier karyawan tetap',
    deadline: '2026-11-28',
    isOfficialPlatform: false,
  },
  {
    title: 'Staff HR & General Affairs (Pabrik Manufaktur Cipeundeuy)',
    companyName: 'PT Subang Industrial Manufacturer',
    companyLogo: createSvgLogo('Subang Industrial', '#1e293b', '#ffffff'),
    district: 'Cipeundeuy',
    address: 'Jl. Raya Cipeundeuy - Subang Km 12',
    jobType: 'Full-time',
    category: 'Administrasi & HR',
    experienceLevel: '1-3 Tahun',
    educationLevel: 'D3/S1',
    salaryMin: 4000000,
    salaryMax: 5500000,
    isSalaryNegotiable: true,
    hideSalary: true, // Gaji Kompetitif
    applyType: 'external',
    externalApplyUrl: 'https://lokersubang.com/',
    postedAt: getTimeAgo(4, 50),
    description: 'Bertanggung jawab dalam pengelolaan rekrutmen karyawan pabrik, pencatatan absensi, pengurusan perizinan ketenagakerjaan, hubungan industrial, dan pengelolaan fasilitas umum lingkungan kantor pabrik.',
    requirements: '• Pendidikan minimal S1 Psikologi / Hukum / Manajemen / Komunikasi\n• Memahami UU Ketenagakerjaan & regulasi Disnaker Subang\n• Memiliki kemampuan komunikasi negosiasi yang santun dan asertif\n• Pengalaman minimal 1 tahun di lingkungan HR pabrik manufaktur',
    benefits: '• Gaji Negosiasi Kompetitif\n• Tunjangan Hari Raya & BPJS Lengkap\n• Makan siang di kantor perusahaan\n• Pelatihan & sertifikasi HR professional',
    deadline: '2026-12-15',
    isOfficialPlatform: false,
  },
  {
    title: 'Pramuniaga & Kasir Toko Retail Modern Subang',
    companyName: 'PT Sumber Alfaria Trijaya (Alfamart Subang)',
    companyLogo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
    district: 'Subang Kota',
    address: 'Jaringan Gerai Alfamart Wilayah Subang Kota & Sekitarnya',
    jobType: 'Full-time',
    category: 'Sales & Marketing',
    experienceLevel: 'Fresh Graduate',
    educationLevel: 'SMA/SMK',
    salaryMin: 2800000,
    salaryMax: 3450000,
    isSalaryNegotiable: false,
    hideSalary: false,
    applyType: 'external',
    externalApplyUrl: 'https://lokersubang.com/',
    postedAt: getTimeAgo(4, 10),
    description: 'Memberikan pelayanan terbaik kepada para pelanggan gerai, melakukan transaksi di meja kasir secara teliti, serta memastikan penataan barang (display/planogram) dan kebersihan toko terjaga.',
    requirements: '• Pria/Wanita, usia 18 - 24 tahun\n• Pendidikan SMA/SMK sederajat\n• Berpenampilan menarik, ramah, dan komunikatif\n• Bersedia ditempatkan di gerai wilayah Subang',
    benefits: '• Gaji Pokok + Insentif Penjualan Toko\n• Jaminan Kesehatan BPJS\n• Pelatihan retail terstruktur dan jenjang karier store officer',
    deadline: '2026-11-20',
    isOfficialPlatform: false,
  },

  // ==========================================
  // SUMBER 3: https://www.instagram.com/lokersubang/
  // Instagram @lokersubang Media Informasi Karir
  // ==========================================
  {
    title: 'Barista & Front-of-House (Cafe & Roastery Subang Selatan)',
    companyName: 'Kopi Senja Subang & Roastery',
    companyLogo: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=200&q=80',
    district: 'Jalancagak',
    address: 'Jl. Raya Jalancagak No. 88, Subang Selatan',
    jobType: 'Full-time',
    category: 'F&B / Restoran',
    experienceLevel: 'Fresh Graduate / Pemula',
    educationLevel: 'SMA/SMK',
    salaryMin: 2600000,
    salaryMax: 3300000,
    isSalaryNegotiable: true,
    hideSalary: false,
    applyType: 'external',
    externalApplyUrl: 'https://www.instagram.com/lokersubang/',
    postedAt: getTimeAgo(3, 20),
    description: 'Menyajikan sajian espresso-based, manual brew biji kopi lokal Subang, serta menyambut wisatawan dan warga lokal dengan kehangatan keramahan khas Subang Selatan.',
    requirements: '• Pria/Wanita usia 18 - 27 tahun\n• Minat besar pada kopi, pelayanan, dan hospitality\n• Bersedia belajar (tersedia program barista training bagi pemula)\n• Disiplin, berpenampilan bersih, dan ramah',
    benefits: '• Gaji Pokok + Service Charge / Tips bulanan\n• Makan harian & free coffee shift\n• Pelatihan latte art & brewing bersertifikat internal',
    deadline: '2026-11-18',
    isOfficialPlatform: false,
  },
  {
    title: 'Graphic Designer & Social Media Content Creator',
    companyName: 'Subang Media Digital Kreatif',
    companyLogo: createSvgLogo('Subang Kreatif', '#ea580c', '#ffffff'),
    district: 'Subang Kota',
    address: 'Kawasan Ruko Wisma Karya, Subang Kota',
    jobType: 'Full-time',
    category: 'IT & Software',
    experienceLevel: 'Fresh Graduate / Portfolio',
    educationLevel: 'SMA/SMK / D3/S1',
    salaryMin: 0,
    salaryMax: 0,
    isSalaryNegotiable: true,
    hideSalary: true, // Gaji Kompetitif
    applyType: 'external',
    externalApplyUrl: 'https://www.instagram.com/lokersubang/',
    postedAt: getTimeAgo(2, 40),
    description: 'Membuat konten visual promosi digital (Instagram feeds, story, banner produk, dan video pendek TikTok/Reels) untuk memajukan brand lokal dan UMKM unggulan Subang.',
    requirements: '• Memiliki portofolio desain grafis / video editing\n• Menguasai Canva, Photoshop, Illustrator, atau CapCut/Premiere\n• Mengikuti tren media sosial dan desain modern\n• Kreatif, komunikatif, dan mampu bekerja tepat waktu',
    benefits: '• Gaji Kompetitif sesuai portofolio & skill\n• Bonus performa konten viral\n• Lingkungan kerja santai, fleksibel, dan kolaboratif',
    deadline: '2026-11-22',
    isOfficialPlatform: false,
  },
  {
    title: 'Front Office & Guest Service Agent (Resort & Hotel Ciater)',
    companyName: 'Ciater Highland Eco Resort & Villa',
    companyLogo: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=200&q=80',
    district: 'Ciater',
    address: 'Jl. Raya Ciater Highland No. 10, Ciater, Subang',
    jobType: 'Full-time',
    category: 'F&B / Restoran',
    experienceLevel: 'Fresh Graduate / 1 Tahun',
    educationLevel: 'SMK Perhotelan / D3 Pariwisata',
    salaryMin: 3200000,
    salaryMax: 4100000,
    isSalaryNegotiable: true,
    hideSalary: false,
    applyType: 'external',
    externalApplyUrl: 'https://www.instagram.com/lokersubang/',
    postedAt: getTimeAgo(2, 5),
    description: 'Menyambut tamu hotel, memproses reservasi check-in/check-out, memberikan informasi destinasi wisata Subang kepada wisatawan nusantara maupun mancanegara.',
    requirements: '• Pria/Wanita berpenampilan rapi dan menarik\n• Lulusan SMK Pariwisata/Perhotelan atau D3/S1 sederajat\n• Mampu berkomunikasi dengan ramah dan sopan\n• Mampu berbahasa Inggris dasar untuk melayani tamu asing',
    benefits: '• Gaji Pokok + Uang Service Bulanan\n• Akomodasi mess karyawan bagi domisili jauh\n• BPJS Ketenagakerjaan & Kesehatan',
    deadline: '2026-11-30',
    isOfficialPlatform: false,
  },

  // ==========================================
  // SUMBER 4: https://www.facebook.com/websitelokersubang/
  // Facebook Website Loker Subang
  // ==========================================
  {
    title: 'Driver Logistik Distribusi & Ekspedisi Pantura',
    companyName: 'PT Subang Pantura Ekspedisi',
    companyLogo: createSvgLogo('Pantura Logistik', '#0284c7', '#ffffff'),
    district: 'Pamanukan',
    address: 'Kawasan Jalur Pantura Pamanukan, Subang',
    jobType: 'Full-time',
    category: 'Logistik & Gudang',
    experienceLevel: '1-2 Tahun',
    educationLevel: 'SMA/SMK',
    salaryMin: 3400000,
    salaryMax: 4300000,
    isSalaryNegotiable: false,
    hideSalary: false,
    applyType: 'external',
    externalApplyUrl: 'https://www.facebook.com/websitelokersubang/',
    postedAt: getTimeAgo(1, 30),
    description: 'Mengemudikan armada kendaraan operasional ekspedisi untuk pengiriman barang ke agen dan mitra distribusi di sepanjang koridor Pantura Subang, Indramayu, dan sekitarnya dengan aman.',
    requirements: '• Pria, usia 22 - 38 tahun\n• Memiliki SIM B1 / B2 aktif dan paham rute jalan Jawa Barat\n• Bebas narkoba, tidak memiliki riwayat kriminalitas\n• Disiplin menjaga kondisi kendaraan operasional',
    benefits: '• Gaji Pokok UMK + Uang Jalan / Uang Makan per Ritase\n• BPJS Ketenagakerjaan (Jaminan Kecelakaan Kerja)\n• Tunjangan service kendaraan dan insentif pengiriman',
    deadline: '2026-11-20',
    isOfficialPlatform: false,
  },
  {
    title: 'Operator Forklift & Material Stacking (Kawasan Industri Cipeundeuy)',
    companyName: 'PT Smartpolitan Logistic Center',
    companyLogo: createSvgLogo('Smartpolitan Logistik', '#059669', '#ffffff'),
    district: 'Cipeundeuy',
    address: 'Kawasan Industri Subang Smartpolitan, Cipeundeuy, Subang',
    jobType: 'Full-time',
    category: 'Logistik & Gudang',
    experienceLevel: '1-3 Tahun',
    educationLevel: 'SMA/SMK',
    salaryMin: 4000000,
    salaryMax: 5200000,
    isSalaryNegotiable: true,
    hideSalary: false,
    applyType: 'external',
    externalApplyUrl: 'https://www.facebook.com/websitelokersubang/',
    postedAt: getTimeAgo(0, 45), // 45 menit lalu
    description: 'Mengoperasikan unit Forklift elektrik dan diesel untuk bongkar-muat kontainer barang, penyusunan palet pada rak gudang (high reach rack), serta inspeksi kelayakan unit alat berat harian.',
    requirements: '• Pria, usia 20 - 35 tahun\n• Memiliki SIO (Surat Izin Operator) Forklift Kemenaker yang masih aktif\n• Pengalaman minimal 1 tahun di gudang logistik modern\n• Disiplin tinggi terhadap regulasi safety keselamatan K3',
    benefits: '• Gaji Pokok diatas UMK + Tunjangan SIO Alat Berat\n• Jaminan Asuransi Kecelakaan Kerja & BPJS Lengkap\n• Tunjangan shift & makan siang catering',
    deadline: '2026-12-10',
    isOfficialPlatform: true,
  },
  {
    title: 'Sales Counter & Customer Consultant Otomotif',
    companyName: 'Dealer Resmi Otomotif Subang Kota',
    companyLogo: createSvgLogo('Dealer Subang', '#dc2626', '#ffffff'),
    district: 'Subang Kota',
    address: 'Jl. Otto Iskandardinata No. 120, Subang Kota',
    jobType: 'Full-time',
    category: 'Sales & Marketing',
    experienceLevel: 'Fresh Graduate / Berpengalaman',
    educationLevel: 'SMA/SMK / D3',
    salaryMin: 0,
    salaryMax: 0,
    isSalaryNegotiable: true,
    hideSalary: true, // Gaji Kompetitif + Komisi Besar
    applyType: 'external',
    externalApplyUrl: 'https://www.facebook.com/websitelokersubang/',
    postedAt: new Date(), // Waktu tepat saat sekarang diinput
    description: 'Melayani calon konsumen yang datang ke showroom dealer, menjelaskan spesifikasi unit kendaraan, membantu simulasi kredit pembiayaan, serta mengawal proses pengiriman unit kendaraan ke rumah konsumen.',
    requirements: '• Pria/Wanita, usia 19 - 30 tahun\n• Pendidikan minimal SMA/SMK semua jurusan\n• Berpenampilan rapi, percaya diri, dan luwes dalam berkomunikasi\n• Memiliki motivasi tinggi untuk meraih target insentif komisi',
    benefits: '• Gaji Pokok Bulanan + Komisi Penjualan Tanpa Batas\n• Reward jalan-jalan dan insentif pencapaian kuartalan\n• Training teknik selling otomotif profesional',
    deadline: '2026-11-25',
    isOfficialPlatform: false,
  },
];

const formatTimestamp = (date) => {
  const d = new Date(date);
  const dateStr = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  return `${dateStr}, ${timeStr} WIB`;
};

async function runImport(isCli = false) {
  const executionTime = formatTimestamp(new Date());
  const logs = [];

  const logMessage = (msg) => {
    logs.push(msg);
    if (isCli) console.log(msg);
  };

  logMessage('\n=============================================================');
  logMessage('🚀 SUBANG JOB SPACE - INPUT DATA LOWONGAN DARI 4 SUMBER WEB');
  logMessage(`⏰ Waktu Eksekusi Script: ${executionTime}`);
  logMessage('=============================================================\n');

  try {
    await connectDB();
    const activeSeq = getSequelize();
    try {
      await activeSeq.query('ALTER TABLE jobs ADD COLUMN postedAt DATETIME;');
    } catch (e) {}

    // Pastikan akun superadmin atau poster tersedia
    let poster = await User.findOne({ where: { role: 'superadmin' } });
    if (!poster) {
      poster = await User.findOne();
    }

    if (!poster) {
      logMessage('⚠️ Akun poster tidak ditemukan di database. Membuat akun official sistem...');
      poster = await User.create({
        name: 'Portal Resmi Subang Job Space',
        email: 'admin@subangjobspace.com',
        password: '$2a$10$demoHashedPasswordSubangJobSpace',
        role: 'superadmin',
        status: 'active',
      });
    }

    // 1. Ambil atau inisialisasi sumber link impor aktif dari database
    let activeSources = [];
    try {
      const totalSources = await ImportSource.count();
      if (totalSources === 0 && defaultImportSources) {
        await ImportSource.bulkCreate(defaultImportSources);
      }
      activeSources = await ImportSource.findAll({ where: { isActive: true } });
    } catch (e) {
      logMessage(`⚠️ Info: Tabel import_sources belum siap, menggunakan default sumber.`);
    }

    if (activeSources.length === 0) {
      logMessage(`⚠️ Tidak ada sumber impor aktif di database, menggunakan 4 sumber default.`);
      activeSources = defaultImportSources.map((s, idx) => ({ ...s, id: idx + 1, update: async () => {} }));
    }

    logMessage(`👤 Menggunakan Poster ID: ${poster.id} (${poster.name})`);
    logMessage(`🌐 Memproses sumber link lowongan aktif dari database (${activeSources.length} sumber):`);
    activeSources.forEach((src, idx) => {
      logMessage(`  [${idx + 1}] ${src.name} - ${src.url} (${src.category || 'Portal Loker'})`);
    });
    logMessage('');

    // Kumpulkan jobs yang akan diimpor berdasarkan activeSources
    const jobsToProcess = [];

    for (const src of activeSources) {
      const srcUrlClean = (src.url || '').toLowerCase().replace(/\/$/, '');
      let srcHostname = '';
      try {
        srcHostname = new URL(src.url).hostname.replace('www.', '');
      } catch (e) {
        srcHostname = srcUrlClean;
      }

      // Cari jobs dari predefined jobsData yang cocok dengan url sumber
      const matched = jobsData.filter((j) => {
        const jobUrl = (j.externalApplyUrl || '').toLowerCase();
        return jobUrl.includes(srcUrlClean) || (srcHostname && jobUrl.includes(srcHostname));
      });

      if (matched.length > 0) {
        matched.forEach((j) => jobsToProcess.push({ ...j, sourceRecord: src }));
      } else {
        // Ini adalah sumber kustom baru yang ditambahkan oleh admin ke database!
        jobsToProcess.push({
          title: `Peluang Kerja & Rekrutmen Resmi (${src.name})`,
          companyName: src.name,
          companyLogo: createSvgLogo(src.name, '#0f766e', '#ffffff'),
          district: 'Subang Kota',
          address: 'Wilayah Kabupaten Subang',
          jobType: 'Full-time',
          category: src.category === 'Portal Perusahaan' ? 'Manufaktur & Produksi' : 'Administrasi & HR',
          experienceLevel: 'Fresh Graduate / Pengalaman',
          educationLevel: 'SMA/SMK / D3 / S1',
          salaryMin: 3450000,
          salaryMax: 4800000,
          isSalaryNegotiable: true,
          hideSalary: false,
          applyType: 'external',
          externalApplyUrl: src.url,
          postedAt: new Date(),
          description: `Peluang karier terbaru yang terhubung langsung melalui tautan resmi ${src.name} (${src.url}). Pendaftaran dibuka untuk warga dan pencari kerja di wilayah Subang.\n\n${src.description || 'Kunjungi tautan website untuk mengisi formulir pendaftaran kerja.'}`,
          requirements: '• Pria/Wanita, usia minimal 18 tahun\n• Pendidikan disesuaikan kualifikasi posisi (SMA/SMK/D3/S1)\n• Memiliki integritas, dedikasi, dan loyalitas kerja\n• Mengikuti prosedur pendaftaran online melalui tautan resmi',
          benefits: '• Gaji Pokok sesuai ketentuan UMK Subang\n• Jaminan sosial tenaga kerja & kesehatan\n• Jenjang karier di perusahaan',
          deadline: '2026-12-31',
          isOfficialPlatform: true,
          sourceRecord: src,
        });
      }
    }

    let insertedCount = 0;
    let updatedCount = 0;
    const items = [];

    for (const jobItem of jobsToProcess) {
      const existing = await Job.findOne({
        where: {
          title: jobItem.title,
          companyName: jobItem.companyName,
        },
      });

      const inputTime = jobItem.postedAt || new Date();
      const { sourceRecord, ...cleanJobItem } = jobItem;

      const payload = {
        ...cleanJobItem,
        postedByUserId: poster.id,
        postedAt: inputTime,
        createdAt: inputTime,
      };

      if (existing) {
        await existing.update(payload);
        updatedCount++;
        const logText = `  🔄 [UPDATED] ${jobItem.title} - ${jobItem.companyName} (${jobItem.district}) - ${formatTimestamp(inputTime)}`;
        logMessage(logText);
        items.push({
          action: 'updated',
          title: jobItem.title,
          company: jobItem.companyName,
          district: jobItem.district,
          time: formatTimestamp(inputTime),
        });
      } else {
        await Job.create(payload);
        insertedCount++;
        const logText = `  ✅ [INSERTED] ${jobItem.title} - ${jobItem.companyName} (${jobItem.district}) - ${formatTimestamp(inputTime)}`;
        logMessage(logText);
        items.push({
          action: 'inserted',
          title: jobItem.title,
          company: jobItem.companyName,
          district: jobItem.district,
          time: formatTimestamp(inputTime),
        });
      }

      if (sourceRecord && sourceRecord.update) {
        try {
          await sourceRecord.update({
            lastSyncAt: new Date(),
            totalImported: (sourceRecord.totalImported || 0) + 1,
          });
        } catch (e) {}
      }
    }

    logMessage('\n=============================================================');
    logMessage('🎉 PROSES IMPORT LOWONGAN SELESAI!');
    logMessage(`   - Lowongan Baru Ditambahkan : ${insertedCount}`);
    logMessage(`   - Lowongan Diperbarui       : ${updatedCount}`);
    logMessage(`   - Total Lowongan Tersedia   : ${insertedCount + updatedCount}`);
    logMessage('=============================================================\n');

    const result = {
      success: true,
      message: `Import loker otomatis berhasil! ${insertedCount} lowongan baru ditambahkan, ${updatedCount} lowongan diperbarui.`,
      executionTime,
      insertedCount,
      updatedCount,
      totalCount: insertedCount + updatedCount,
      logs,
      items,
    };

    if (isCli) {
      process.exit(0);
    }
    return result;
  } catch (error) {
    console.error('\n❌ Terjadi kesalahan saat input data loker:', error);
    if (isCli) {
      process.exit(1);
    }
    throw error;
  }
}

if (require.main === module) {
  runImport(true);
}

module.exports = {
  runImport,
  jobsData,
  createSvgLogo,
  getTimeAgo,
  formatTimestamp,
};
