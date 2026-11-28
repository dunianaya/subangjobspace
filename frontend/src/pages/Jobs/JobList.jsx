import React, { useState, useEffect } from 'react';
import JobCard from '../../components/JobCard';
import ApplyModal from '../../components/ApplyModal';
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Filter, 
  DollarSign, 
  X, 
  Loader2, 
  Sparkles 
} from 'lucide-react';
import api from '../../services/api';

const JobList = ({ setActivePage, setSelectedJob }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('Semua Lokasi');
  const [jobType, setJobType] = useState('Semua Tipe');
  const [category, setCategory] = useState('Semua Kategori');
  const [applyingJob, setApplyingJob] = useState(null);

  const districts = [
    'Semua Lokasi',
    'Subang Kota',
    'Kalijati',
    'Cibogo',
    'Pagaden',
    'Jalancagak',
    'Cipeundeuy',
    'Purwadadi',
    'Pamanukan',
    'Dawuan',
  ];

  const jobTypes = ['Semua Tipe', 'Full-time', 'Part-time', 'Kontrak', 'Magang', 'Freelance'];

  const categories = [
    'Semua Kategori',
    'Manufaktur & Produksi',
    'Teknik & Mekanik',
    'IT & Software',
    'F&B / Restoran',
    'Administrasi & HR',
    'Sales & Marketing',
    'Logistik & Gudang',
    'Kesehatan',
  ];

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (district && district !== 'Semua Lokasi') params.append('district', district);
      if (jobType && jobType !== 'Semua Tipe') params.append('jobType', jobType);
      if (category && category !== 'Semua Kategori') params.append('category', category);

      const res = await api.get(`/jobs?${params.toString()}`);
      if (res.data.success) {
        setJobs(res.data.jobs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [district, jobType, category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleClearFilters = () => {
    setSearch('');
    setDistrict('Semua Lokasi');
    setJobType('Semua Tipe');
    setCategory('Semua Kategori');
  };

  const hasActiveFilters = search || district !== 'Semua Lokasi' || jobType !== 'Semua Tipe' || category !== 'Semua Kategori';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Title */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Bursa Lowongan Kerja Subang Job Space
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Jelajahi kesempatan berkarier di kawasan industri Kalijati, BUMN Cibogo, sentra UMKM kuliner, hingga instansi resmi Kabupaten Subang.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 sm:p-5 mb-8 transition-colors">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          {/* Keyword Search Input */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari posisi kerja, skill (contoh: Operator, Teknisi, Admin, Web Dev), atau nama perusahaan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-28 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-teal-500 dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-700 transition-all font-medium"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
            >
              Cari
            </button>
          </div>

          {/* Quick Dropdown Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-teal-600 dark:text-teal-400" /> Wilayah / Kawasan
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-teal-500 font-medium"
              >
                {districts.map((d) => (
                  <option key={d} value={d} className="dark:bg-slate-900">{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Briefcase className="w-3 h-3 text-teal-600 dark:text-teal-400" /> Tipe Pekerjaan
              </label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-teal-500 font-medium"
              >
                {jobTypes.map((t) => (
                  <option key={t} value={t} className="dark:bg-slate-900">{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Filter className="w-3 h-3 text-teal-600 dark:text-teal-400" /> Kategori Bidang
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-teal-500 font-medium"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="dark:bg-slate-900">{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Clear Filters bar */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span>Filter aktif diterapkan</span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-700 font-semibold"
              >
                <X className="w-3.5 h-3.5" /> Reset Semua Filter
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
          Ditemukan <span className="text-teal-700 dark:text-teal-400">{jobs.length}</span> Lowongan Pekerjaan
        </h2>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-16 text-center">
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Mencari lowongan pekerjaan di database...</p>
        </div>
      ) : jobs.length > 0 ? (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onApply={(j) => setApplyingJob(j)}
              onViewDetail={(j) => {
                setSelectedJob(j);
                setActivePage('job-detail');
              }}
              onOpenCv={() => setActivePage('cv-generator')}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Tidak ada lowongan yang sesuai kriteria</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau reset filter lokasi/kategori untuk melihat lowongan lainnya di Subang.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Tampilkan Semua Lowongan
          </button>
        </div>
      )}

      {/* Apply Modal */}
      {applyingJob && (
        <ApplyModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSuccess={() => {
            alert('Lamaran Anda berhasil dikirim ke perusahaan!');
          }}
          onOpenCvGenerator={() => setActivePage('cv-generator')}
        />
      )}
    </div>
  );
};

export default JobList;

