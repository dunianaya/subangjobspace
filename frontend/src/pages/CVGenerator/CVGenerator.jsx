import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AtsPdfDocument } from '../../components/CV/AtsPdfTemplate';
import { ModernExecutiveDocument } from '../../components/CV/ModernExecutiveTemplate';
import { CreativeTimelineDocument } from '../../components/CV/CreativeTimelineTemplate';
import { MinimalistGridDocument } from '../../components/CV/MinimalistGridTemplate';
import { DEFAULT_AVATAR } from '../../components/CV/defaultAvatar';
import { 
  FileText, 
  Download, 
  Save, 
  RotateCcw, 
  Sparkles, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Printer, 
  Eye, 
  Layout, 
  User, 
  Briefcase, 
  GraduationCap, 
  Award,
  Loader2,
  Camera,
  Upload,
  Check
} from 'lucide-react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import api from '../../services/api';

const sampleData = {
  fullName: 'Budi Santoso, S.Kom',
  headline: 'Fullstack Web Developer & Data Entry Specialist',
  email: 'pencari.kerja@gmail.com',
  phone: '0812-3456-7890',
  location: 'Subang Kota, Jawa Barat',
  photoUrl: '', // Kosong agar otomatis pakai DEFAULT_AVATAR SVG
  summary: 'Lulusan Sistem Informasi berdomisili di Subang dengan keahlian pengembangan aplikasi web modern (React, Node.js, MySQL) dan administrasi basis data. Memiliki etos kerja tinggi, disiplin, teliti, dan siap memberikan kontribusi maksimal bagi kemajuan instansi atau perusahaan di wilayah Subang.',
  skills: 'React.js, Node.js, MySQL, Tailwind CSS, Excel Lanjutan, Troubleshooting Hardware, Administrasi Dokumen, Bahasa Inggris Pasif',
  experiences: [
    {
      role: 'Junior Web Developer',
      company: 'CV Subang Solusindo Tech',
      period: '2023 - 2024',
      description: 'Mengembangkan dan merawat portal sistem informasi internal berbasis web. Mengoptimalkan performa query SQL dan membantu perancangan database.',
    },
    {
      role: 'Intern IT Support & Administrasi',
      company: 'Dinas Kominfo Kab. Subang',
      period: '2022 (6 Bulan)',
      description: 'Membantu inventarisasi perangkat IT dan input data administrasi kependudukan dengan akurasi 99%.',
    },
  ],
  educations: [
    {
      degree: 'Sarjana Komputer (S.Kom) - Sistem Informasi',
      school: 'Universitas Subang (UNSUB)',
      period: '2019 - 2023',
      description: 'IPK 3.65 / 4.00. Juara 2 Lomba Karya Ilmiah Teknologi Kab. Subang 2022.',
    },
    {
      degree: 'Teknik Komputer dan Jaringan (TKJ)',
      school: 'SMK Negeri 1 Subang',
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
  ],
};

const TEMPLATE_OPTIONS = [
  {
    id: 'ats',
    name: 'Format ATS Standar',
    subtitle: '100% Monokrom & Lolos Mesin ATS',
    desc: 'Layout 1-kolom bersih berstandar internasional, font dominan hitam pekat untuk skor screening HRD maksimal.',
    badge: 'Rekomendasi ATS'
  },
  {
    id: 'executive',
    name: 'Modern Executive',
    subtitle: 'Sidebar Elegan + Foto Profil',
    desc: 'Desain 2-kolom eksklusif dengan kolom info profil, foto formal/dummy SVG, dan tipografi hitam solid.',
    badge: 'Populer HRD'
  },
  {
    id: 'timeline',
    name: 'Kreatif Timeline',
    subtitle: 'Header Foto + Garis Waktu',
    desc: 'Header foto modern dengan jalur alur waktu pengalaman karier yang dinamis dan mudah dipindai mata.',
    badge: 'Desain Kreatif'
  },
  {
    id: 'grid',
    name: 'Minimalis Kontemporer',
    subtitle: 'Swiss Grid + Tipografi Tajam',
    desc: 'Tata letak arsitektural grid modern dengan frame foto bulat, bersih, rapi, dan berwibawa tinggi.',
    badge: 'Minimalis'
  }
];

const CVGenerator = ({ setActivePage }) => {
  const { user, updateUser, isAuthenticated } = useAuth();
  const [template, setTemplate] = useState('executive'); // Default to Modern Executive with photo
  const [savingToProfile, setSavingToProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState(() => {
    const formatSkillsString = (val) => {
      if (Array.isArray(val)) return val.join(', ');
      if (typeof val === 'string') return val;
      return '';
    };

    if (user?.resumeData) {
      try {
        const parsed = typeof user.resumeData === 'object' ? user.resumeData : JSON.parse(user.resumeData);
        return {
          ...sampleData,
          ...parsed,
          skills: formatSkillsString(parsed.skills !== undefined ? parsed.skills : sampleData.skills),
          photoUrl: parsed.photoUrl || user.avatar || '',
        };
      } catch (e) {
        return { ...sampleData, photoUrl: user?.avatar || '' };
      }
    }
    return { ...sampleData, photoUrl: user?.avatar || '' };
  });


  const handleChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  // Handle Photo Upload (Convert to Base64)
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran foto maksimal 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, photoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setFormData((prev) => ({ ...prev, photoUrl: '' }));
  };

  // Experience Handlers
  const handleAddExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experiences: [
        ...(prev.experiences || []),
        { role: '', company: '', period: '', description: '' },
      ],
    }));
  };

  const handleUpdateExperience = (idx, field, val) => {
    const updated = [...(formData.experiences || [])];
    updated[idx][field] = val;
    setFormData((prev) => ({ ...prev, experiences: updated }));
  };

  const handleRemoveExperience = (idx) => {
    setFormData((prev) => ({
      ...prev,
      experiences: (prev.experiences || []).filter((_, i) => i !== idx),
    }));
  };

  // Education Handlers
  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      educations: [
        ...(prev.educations || []),
        { degree: '', school: '', period: '', description: '' },
      ],
    }));
  };

  const handleUpdateEducation = (idx, field, val) => {
    const updated = [...(formData.educations || [])];
    updated[idx][field] = val;
    setFormData((prev) => ({ ...prev, educations: updated }));
  };

  const handleRemoveEducation = (idx) => {
    setFormData((prev) => ({
      ...prev,
      educations: (prev.educations || []).filter((_, i) => i !== idx),
    }));
  };

  // Save to Profile
  const handleSaveToProfile = async () => {
    if (!isAuthenticated) {
      alert('Silakan login terlebih dahulu untuk menyimpan CV ke profil Anda.');
      return;
    }

    setSavingToProfile(true);
    setSaveSuccess(false);

    try {
      const res = await api.put('/auth/profile', {
        resumeData: formData,
        headline: formData.headline || user.headline,
      });

      if (res.data.success) {
        updateUser(res.data.user);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan CV ke profil.');
    } finally {
      setSavingToProfile(false);
    }
  };

  // Select the appropriate PDF document component based on chosen template
  const renderPdfDocument = () => {
    switch (template) {
      case 'ats':
        return <AtsPdfDocument data={formData} />;
      case 'timeline':
        return <CreativeTimelineDocument data={formData} />;
      case 'grid':
        return <MinimalistGridDocument data={formData} />;
      case 'executive':
      default:
        return <ModernExecutiveDocument data={formData} />;
    }
  };

  const currentPhoto = formData.photoUrl && formData.photoUrl.trim() !== '' 
    ? formData.photoUrl 
    : DEFAULT_AVATAR;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Font Dominan Hitam Elegan • Mendukung Foto & Dummy SVG • Client-Side PDF</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            CV Maker & Desain PDF Subang Job Space
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Pilih dari beragam desain CV profesional. Bebas warna berlebihan, dioptimalkan dengan tipografi hitam berwibawa yang disukai HRD perusahaan industri, BUMN, dan UMKM.
          </p>
        </div>

        {/* Action Buttons Top */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFormData(sampleData)}
            className="px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-all flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Muat Contoh Subang</span>
          </button>

          <button
            onClick={handleSaveToProfile}
            disabled={savingToProfile}
            className="px-4 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded-xl shadow-xs transition-all flex items-center gap-1.5"
          >
            {savingToProfile ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : saveSuccess ? (
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saveSuccess ? 'Tersimpan di Profil!' : 'Simpan ke Profil (1-Click Apply)'}</span>
          </button>

          {/* Download PDF button using react-pdf */}
          <PDFDownloadLink
            document={renderPdfDocument()}
            fileName={`CV_${(formData.fullName || 'User').replace(/\s+/g, '_')}_SubangJobSpace.pdf`}
            className="px-5 py-2 text-xs font-black bg-white hover:bg-slate-100 text-slate-950 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer border border-slate-300"
          >
            {({ loading }) => (
              <>
                <Download className="w-4 h-4 text-slate-950" />
                <span>{loading ? 'Menyiapkan PDF...' : 'Unduh PDF CV'}</span>
              </>
            )}
          </PDFDownloadLink>
        </div>
      </div>

      {/* Main Builder Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Form Builder (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Template Choices (4 Designs) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs transition-colors">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Layout className="w-4 h-4 text-slate-900 dark:text-slate-100" />
                <span>Pilih Desain Template CV (Tipografi Hitam Dominan)</span>
              </h3>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">4 Pilihan Desain</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEMPLATE_OPTIONS.map((tmpl) => {
                const isSelected = template === tmpl.id;
                return (
                  <div
                    key={tmpl.id}
                    onClick={() => setTemplate(tmpl.id)}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-950 dark:text-white">{tmpl.name}</span>
                      {isSelected ? (
                        <div className="w-4 h-4 rounded-full bg-slate-950 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                          {tmpl.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{tmpl.subtitle}</p>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {tmpl.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 1: Data Diri & Foto */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 transition-colors">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <User className="w-4 h-4 text-slate-900 dark:text-slate-100" />
              <span>1. Foto Profil & Data Pribadi</span>
            </h3>

            {/* Photo Upload / Dummy Preview */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative">
                <img
                  src={currentPhoto}
                  alt="Foto CV"
                  className="w-20 h-20 rounded-xl object-cover border-2 border-slate-900 dark:border-slate-500 bg-white shadow-xs"
                />
                {!formData.photoUrl && (
                  <span className="absolute -bottom-1 -right-1 bg-slate-800 text-[9px] font-bold text-white px-1.5 py-0.5 rounded-md shadow">
                    Dummy SVG
                  </span>
                )}
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {formData.photoUrl ? 'Foto Terpasang' : 'Foto Profil CV (Opsional)'}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {formData.photoUrl
                    ? 'Foto siap dicetak ke dalam file PDF.'
                    : 'Jika tidak mengunggah foto, sistem otomatis menyematkan avatar siluet dummy SVG berstandar netral.'}
                </p>

                <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 rounded-lg text-xs font-semibold transition-all">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Unggah Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {formData.photoUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-medium transition-all"
                    >
                      Hapus Foto (Gunakan Dummy)
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Headline / Posisi yang Dilamar</label>
                <input
                  type="text"
                  placeholder="Contoh: Operator Assembly & QC"
                  value={formData.headline}
                  onChange={(e) => handleChange('headline', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">No. WhatsApp</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Domisili / Kecamatan</label>
                <input
                  type="text"
                  placeholder="Contoh: Kalijati, Subang"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Ringkasan Profesional (About Me)</label>
              <textarea
                rows={3}
                value={formData.summary}
                onChange={(e) => handleChange('summary', e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none leading-relaxed font-sans"
              />
            </div>
          </div>

          {/* Section 2: Work Experience */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 transition-colors">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-900 dark:text-slate-100" />
                <span>2. Pengalaman Kerja</span>
              </h3>
              <button
                type="button"
                onClick={handleAddExperience}
                className="px-2.5 py-1 text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Posisi
              </button>
            </div>

            {(formData.experiences || []).map((exp, idx) => (
              <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 relative">
                <button
                  type="button"
                  onClick={() => handleRemoveExperience(idx)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-red-600 transition-colors"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Posisi / Jabatan</label>
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => handleUpdateExperience(idx, 'role', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Nama Perusahaan</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => handleUpdateExperience(idx, 'company', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Periode (Tahun/Bulan)</label>
                  <input
                    type="text"
                    placeholder="Contoh: Jan 2023 - Des 2024"
                    value={exp.period}
                    onChange={(e) => handleUpdateExperience(idx, 'period', e.target.value)}
                    className="w-full sm:w-1/2 px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Tanggung Jawab / Pencapaian</label>
                  <textarea
                    rows={2}
                    value={exp.description}
                    onChange={(e) => handleUpdateExperience(idx, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white leading-relaxed focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Section 3: Education */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 transition-colors">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-slate-900 dark:text-slate-100" />
                <span>3. Riwayat Pendidikan</span>
              </h3>
              <button
                type="button"
                onClick={handleAddEducation}
                className="px-2.5 py-1 text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Sekolah
              </button>
            </div>

            {(formData.educations || []).map((edu, idx) => (
              <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 relative">
                <button
                  type="button"
                  onClick={() => handleRemoveEducation(idx)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-red-600 transition-colors"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Tingkat / Jurusan</label>
                    <input
                      type="text"
                      placeholder="Contoh: S1 Sistem Informasi / SMK Mesin"
                      value={edu.degree}
                      onChange={(e) => handleUpdateEducation(idx, 'degree', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Nama Sekolah / Universitas</label>
                    <input
                      type="text"
                      placeholder="Contoh: UNSUB / SMKN 1 Subang"
                      value={edu.school}
                      onChange={(e) => handleUpdateEducation(idx, 'school', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">Periode Kelulusan</label>
                  <input
                    type="text"
                    placeholder="Contoh: 2019 - 2023"
                    value={edu.period}
                    onChange={(e) => handleUpdateEducation(idx, 'period', e.target.value)}
                    className="w-full sm:w-1/2 px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-750 text-slate-900 dark:text-white focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Section 4: Skills */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Award className="w-4 h-4 text-slate-900 dark:text-slate-100" />
              <span>4. Keahlian & Keterampilan</span>
            </h3>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Keahlian (Pisahkan dengan tanda koma)
              </label>
              <input
                type="text"
                value={formData.skills}
                onChange={(e) => handleChange('skills', e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-slate-400 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* Right: Live Preview Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 transition-colors">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-slate-900 dark:text-slate-100" />
                <span className="font-bold text-xs text-slate-950 dark:text-white">
                  Pratinjau CV: {TEMPLATE_OPTIONS.find((t) => t.id === template)?.name}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <PDFDownloadLink
                  document={renderPdfDocument()}
                  fileName={`CV_${(formData.fullName || 'User').replace(/\s+/g, '_')}_SubangJobSpace.pdf`}
                  className="px-3 py-1 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </PDFDownloadLink>
              </div>
            </div>

            {/* Simulated Live Sheet Paper - Dominant Black Typography */}
            <div className="bg-slate-100 dark:bg-slate-950 p-2 sm:p-4 rounded-xl max-h-[750px] overflow-y-auto border border-slate-200 dark:border-slate-800">
              <div className="bg-white p-6 shadow-md rounded-lg text-slate-900 text-[11px] leading-relaxed font-sans space-y-4 border border-slate-200">

                {/* Template Specific Preview Layout */}
                {template === 'executive' && (
                  <div className="grid grid-cols-12 gap-4 pb-4 border-b-2 border-slate-900">
                    <div className="col-span-4 flex flex-col items-center text-center">
                      <img
                        src={currentPhoto}
                        alt="Foto"
                        className="w-16 h-16 rounded-full object-cover border-2 border-slate-900 mb-2 shadow-xs"
                      />
                      <span className="text-[9px] font-bold text-slate-900 uppercase">Kontak</span>
                      <p className="text-[8.5px] text-slate-600 mt-1 break-all">{formData.email}</p>
                      <p className="text-[8.5px] text-slate-600">{formData.phone}</p>
                      <p className="text-[8.5px] text-slate-600">{formData.location}</p>
                    </div>
                    <div className="col-span-8">
                      <h2 className="text-base font-black text-black uppercase tracking-tight">
                        {formData.fullName || 'Nama Lengkap'}
                      </h2>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">{formData.headline}</p>
                      <div className="mt-2 text-[9.5px] text-slate-700 leading-snug">
                        {formData.summary}
                      </div>
                    </div>
                  </div>
                )}

                {template === 'timeline' && (
                  <div className="flex items-center gap-3 pb-3 border-b-2 border-black">
                    <img
                      src={currentPhoto}
                      alt="Foto"
                      className="w-14 h-14 rounded-lg object-cover border-1.5 border-black shrink-0"
                    />
                    <div>
                      <h2 className="text-base font-black text-black uppercase tracking-tight">
                        {formData.fullName || 'Nama Lengkap'}
                      </h2>
                      <p className="text-xs font-bold text-slate-800">{formData.headline}</p>
                      <p className="text-[9px] text-slate-600 mt-0.5">
                        {formData.phone} • {formData.email} • {formData.location}
                      </p>
                    </div>
                  </div>
                )}

                {template === 'grid' && (
                  <div className="flex justify-between items-center pb-3 border-b-2 border-black">
                    <div>
                      <h2 className="text-lg font-black text-black uppercase tracking-tight">
                        {formData.fullName || 'Nama Lengkap'}
                      </h2>
                      <p className="text-xs font-bold text-slate-800">{formData.headline}</p>
                      <p className="text-[9px] text-slate-600 mt-1">
                        {formData.phone} • {formData.email} • {formData.location}
                      </p>
                    </div>
                    <img
                      src={currentPhoto}
                      alt="Foto"
                      className="w-14 h-14 rounded-full object-cover border-1.5 border-black shrink-0"
                    />
                  </div>
                )}

                {template === 'ats' && (
                  <div className="border-b-2 border-black pb-2 text-center">
                    <h2 className="text-base font-black text-black uppercase tracking-wide">
                      {formData.fullName || 'Nama Lengkap'}
                    </h2>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">{formData.headline}</p>
                    <p className="text-[9.5px] text-slate-700 mt-1">
                      {formData.location} | {formData.phone} | {formData.email}
                    </p>
                  </div>
                )}

                {/* Summary (if not executive) */}
                {template !== 'executive' && formData.summary && (
                  <div>
                    <h4 className="font-black text-black uppercase text-[10px] tracking-wider border-b border-black pb-0.5 mb-1">
                      Ringkasan Profesional
                    </h4>
                    <p className="text-slate-800 text-[10px] leading-relaxed">{formData.summary}</p>
                  </div>
                )}

                {/* Experiences */}
                {formData.experiences?.length > 0 && (
                  <div>
                    <h4 className="font-black text-black uppercase text-[10px] tracking-wider border-b border-black pb-0.5 mb-1.5">
                      Pengalaman Kerja
                    </h4>
                    <div className="space-y-2">
                      {formData.experiences.map((exp, idx) => (
                        <div key={idx} className={template === 'timeline' ? 'pl-2 border-l-2 border-black' : ''}>
                          <div className="flex justify-between font-black text-black text-[10px]">
                            <span>{exp.role || 'Posisi'}</span>
                            <span className="text-slate-600 font-normal">{exp.period}</span>
                          </div>
                          <div className="text-slate-800 font-bold text-[10px]">{exp.company}</div>
                          <p className="text-slate-700 text-[9.5px] mt-0.5">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Educations */}
                {formData.educations?.length > 0 && (
                  <div>
                    <h4 className="font-black text-black uppercase text-[10px] tracking-wider border-b border-black pb-0.5 mb-1.5">
                      Pendidikan
                    </h4>
                    <div className="space-y-1.5">
                      {formData.educations.map((edu, idx) => (
                        <div key={idx}>
                          <div className="flex justify-between font-black text-black text-[10px]">
                            <span>{edu.degree || 'Jurusan'}</span>
                            <span className="text-slate-600 font-normal">{edu.period}</span>
                          </div>
                          <div className="text-slate-800 text-[9.5px] font-bold">{edu.school}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {formData.skills && (
                  <div>
                    <h4 className="font-black text-black uppercase text-[10px] tracking-wider border-b border-black pb-0.5 mb-1">
                      Keahlian & Kompetensi
                    </h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(Array.isArray(formData.skills) ? formData.skills : String(formData.skills).split(',')).map((skill, idx) => {
                        const s = typeof skill === 'string' ? skill.trim() : String(skill);
                        if (!s) return null;
                        return (
                          <span key={idx} className="bg-slate-100 text-black border border-slate-900 px-2 py-0.5 rounded text-[9px] font-bold">
                            {s}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVGenerator;
