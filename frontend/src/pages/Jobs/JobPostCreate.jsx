import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeft, 
  Briefcase, 
  PlusCircle, 
  ExternalLink, 
  Globe, 
  Sparkles,
  Loader2 
} from 'lucide-react';
import api from '../../services/api';

const JobPostCreate = ({ setActivePage, setSelectedJob }) => {
  const { user, isAdmin } = useAuth();
  const [title, setTitle] = useState('');
  const [companyNameCustom, setCompanyNameCustom] = useState(isAdmin ? 'Subang Job Space Official' : '');
  const [district, setDistrict] = useState('Kalijati');
  const [address, setAddress] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [category, setCategory] = useState('Manufaktur & Produksi');
  const [experienceLevel, setExperienceLevel] = useState('Fresh Graduate / Tanpa Pengalaman');
  const [educationLevel, setEducationLevel] = useState('SMA/SMK');
  const [salaryMin, setSalaryMin] = useState(3500000);
  const [salaryMax, setSalaryMax] = useState(4500000);
  const [isSalaryNegotiable, setIsSalaryNegotiable] = useState(false);
  const [hideSalary, setHideSalary] = useState(false); // Opsional gaji tidak dispill
  const [applyType, setApplyType] = useState('internal'); // 'internal' | 'external'
  const [externalApplyUrl, setExternalApplyUrl] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [benefits, setBenefits] = useState('');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [isOfficialPlatform, setIsOfficialPlatform] = useState(isAdmin);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const districts = [
    'Subang Kota', 'Kalijati', 'Cibogo', 'Pagaden', 'Jalancagak', 
    'Cipeundeuy', 'Purwadadi', 'Pamanukan', 'Dawuan', 'Ciater'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setErrorMsg('Judul pekerjaan dan deskripsi wajib diisi.');
      return;
    }

    if (applyType === 'external' && !externalApplyUrl.trim()) {
      setErrorMsg('Harap masukkan tautan / URL website eksternal untuk melamar.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.post('/jobs', {
        title: title.trim(),
        companyNameCustom: isAdmin ? companyNameCustom : undefined,
        district,
        address,
        jobType,
        category,
        experienceLevel,
        educationLevel,
        salaryMin: parseInt(salaryMin, 10) || 0,
        salaryMax: parseInt(salaryMax, 10) || 0,
        isSalaryNegotiable,
        hideSalary,
        applyType,
        externalApplyUrl: applyType === 'external' ? externalApplyUrl.trim() : null,
        description,
        requirements,
        benefits,
        deadline,
        isOfficialPlatform,
      });

      if (res.data.success) {
        if (setSelectedJob) setSelectedJob(res.data.job);
        setActivePage('company-jobs');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Gagal memposting lowongan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => setActivePage('company-jobs')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-teal-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Manajemen Lowongan
      </button>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Pasang Lowongan Pekerjaan Baru</h1>
            <p className="text-xs text-slate-500">Iklankan lowongan kerja untuk menjangkau pencari kerja di wilayah Subang</p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 mb-6 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Job Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Lowongan Pekerjaan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Contoh: Operator Assembly & Quality Control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
            />
          </div>

          {/* Superadmin custom company name */}
          {isAdmin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-teal-50/60 rounded-2xl border border-teal-200">
              <div>
                <label className="block text-xs font-bold text-teal-900 mb-1">
                  Nama Perusahaan / Entitas
                </label>
                <input
                  type="text"
                  value={companyNameCustom}
                  onChange={(e) => setCompanyNameCustom(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-teal-300 rounded-xl focus:border-teal-600 bg-white"
                />
              </div>
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs font-bold text-teal-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOfficialPlatform}
                    onChange={(e) => setIsOfficialPlatform(e.target.checked)}
                    className="rounded-sm text-teal-600"
                  />
                  <span>Tandai sebagai Loker Resmi Platform (Prioritas Atas)</span>
                </label>
              </div>
            </div>
          )}

          {/* Metode Lamaran (Internal vs Hyperlink Eksternal) */}
          <div className="p-5 bg-gradient-to-r from-orange-50/60 to-amber-50/40 rounded-2xl border border-orange-200">
            <label className="block text-xs font-bold text-slate-800 mb-2">
              Pilihan Alur Lamaran Kerja
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div
                onClick={() => setApplyType('internal')}
                className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  applyType === 'internal'
                    ? 'border-teal-600 bg-white shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white/70'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-xs text-slate-900 mb-1">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>1-Click Apply (Platform)</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Pelamar mengirimkan CV di platform, Anda mengelola berkas pelamar di dashboard ini.
                </p>
              </div>

              <div
                onClick={() => setApplyType('external')}
                className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  applyType === 'external'
                    ? 'border-orange-500 bg-white shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white/70'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-xs text-slate-900 mb-1">
                  <Globe className="w-4 h-4 text-orange-600" />
                  <span>Hyperlink ke Website Luar</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Pelamar akan dialihkan langsung ke website karir perusahaan, Google Form, atau portal lainnya.
                </p>
              </div>
            </div>

            {applyType === 'external' && (
              <div className="mt-2 animate-in fade-in duration-150">
                <label className="block text-xs font-bold text-orange-950 mb-1">
                  Tautan Website Lamaran (URL) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    placeholder="https://perusahaan.com/karir atau https://forms.gle/..."
                    value={externalApplyUrl}
                    onChange={(e) => setExternalApplyUrl(e.target.value)}
                    required={applyType === 'external'}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-orange-300 rounded-xl bg-white focus:border-orange-500"
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Tombol "Lamar" di card loker akan otomatis mengarahkan pelamar ke alamat web ini.
                </span>
              </div>
            )}
          </div>

          {/* District & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Wilayah / Kecamatan Subang</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Spesifik / Kawasan</label>
              <input
                type="text"
                placeholder="Contoh: Kawasan Industri Kalijati KM 12"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
              />
            </div>
          </div>

          {/* Type, Category, Experience, Education */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tipe Pekerjaan</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Kontrak">Kontrak</option>
                <option value="Magang">Magang</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kategori Bidang</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
              >
                <option value="Manufaktur & Produksi">Manufaktur & Produksi</option>
                <option value="Teknik & Mekanik">Teknik & Mekanik</option>
                <option value="IT & Software">IT & Software</option>
                <option value="F&B / Restoran">F&B / Restoran</option>
                <option value="Administrasi & HR">Administrasi & HR</option>
                <option value="Sales & Marketing">Sales & Marketing</option>
                <option value="Kesehatan">Kesehatan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pengalaman</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
              >
                <option value="Fresh Graduate / Tanpa Pengalaman">Fresh Graduate</option>
                <option value="1-2 Tahun">1-2 Tahun</option>
                <option value="3+ Tahun">3+ Tahun</option>
                <option value="Semua Jenjang">Semua Jenjang</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pendidikan Min.</label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
              >
                <option value="SMA/SMK">SMA/SMK</option>
                <option value="D3">D3</option>
                <option value="S1">S1</option>
                <option value="Semua Tingkat">Semua Tingkat</option>
              </select>
            </div>
          </div>

          {/* Salary Section (Gaji Opsional Dispik / Dirahasiakan) */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800">Kisaran Gaji / UMK Subang (Opsional)</h4>
              <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                <input
                  type="checkbox"
                  checked={hideSalary}
                  onChange={(e) => setHideSalary(e.target.checked)}
                  className="rounded-sm text-teal-600"
                />
                <span>Sembunyikan Gaji (Tampilkan "Gaji Kompetitif")</span>
              </label>
            </div>

            {!hideSalary && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Gaji Minimum (Rp)</label>
                  <input
                    type="number"
                    step="50000"
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Gaji Maksimum (Rp)</label>
                  <input
                    type="number"
                    step="50000"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSalaryNegotiable}
                  onChange={(e) => setIsSalaryNegotiable(e.target.checked)}
                  className="rounded-sm text-teal-600"
                />
                <span>Gaji Terbuka untuk Negosiasi</span>
              </label>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Deskripsi Pekerjaan <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="Jelaskan peran kerja, tanggung jawab harian, dan lingkungan kerja..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
            />
          </div>

          {/* Requirements & Benefits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kualifikasi / Persyaratan</label>
              <textarea
                rows={4}
                placeholder="- Pria/Wanita, maks 25 tahun&#10;- Sehat jasmani (bebas buta warna)&#10;- Teliti dan jujur"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fasilitas / Tunjangan</label>
              <textarea
                rows={4}
                placeholder="- BPJS Kesehatan & Ketenagakerjaan&#10;- Makan siang di kantin&#10;- Uang lembur sesuai UU"
                value={benefits}
                onChange={(e) => setBenefits(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
              />
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Batas Akhir Pendaftaran Lowongan</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
            />
          </div>

          {/* Submit button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setActivePage('company-jobs')}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Memublikasikan...
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" /> Publikasikan Lowongan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobPostCreate;
