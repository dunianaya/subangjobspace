import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApplyModal from '../../components/ApplyModal';
import { 
  ArrowLeft, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Building, 
  CheckCircle, 
  Share2, 
  Eye, 
  Sparkles,
  ExternalLink,
  FileText,
  Loader2,
  Clock
} from 'lucide-react';
import api from '../../services/api';

const formatRupiah = (num) => {
  if (!num) return '0';
  return 'Rp ' + Number(num).toLocaleString('id-ID');
};

const formatInputDateTime = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;

  const dateFormatted = d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const timeFormatted = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  return `${dateFormatted}, ${timeFormatted} WIB`;
};

const JobDetail = ({ job: initialJob, setActivePage }) => {
  const { user } = useAuth();
  const [job, setJob] = useState(initialJob);
  const [loading, setLoading] = useState(!initialJob);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationData, setApplicationData] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialJob?.id) {
      const loadJob = async () => {
        try {
          const res = await api.get(`/jobs/${initialJob.id}`);
          if (res.data.success) {
            setJob(res.data.job);
            setHasApplied(res.data.hasApplied);
            setApplicationData(res.data.applicationData);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      loadJob();
    }
  }, [initialJob?.id]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasExternalUrl = Boolean(job?.externalApplyUrl);

  const handleApplyClick = () => {
    if (!user) {
      if (hasExternalUrl) {
        window.open(job.externalApplyUrl, '_blank', 'noopener,noreferrer');
      } else {
        setActivePage('login');
      }
    } else {
      setShowApplyModal(true);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500">Memuat rincian lowongan...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-sm font-bold text-slate-700">Lowongan tidak ditemukan.</p>
        <button
          onClick={() => setActivePage('jobs')}
          className="mt-3 px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl"
        >
          Kembali ke Daftar Lowongan
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => setActivePage('jobs')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Lowongan
      </button>

      {/* Main Job Banner Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-6 sm:p-8 mb-8 transition-colors">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-4">
            {job.companyLogo || job.company?.logo ? (
              <img
                src={job.companyLogo || job.company?.logo}
                alt={job.companyName}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-50 dark:bg-slate-800"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-xl shrink-0">
                <Building className="w-8 h-8" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{job.companyName}</span>
                {(job.company?.verified || job.isOfficialPlatform) && (
                  <CheckCircle className="w-4 h-4 text-teal-600 dark:text-teal-400" title="Terverifikasi" />
                )}
                {job.isOfficialPlatform && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300">
                    Resmi Platform
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {job.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2">
                <span className="flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400">
                  <MapPin className="w-3.5 h-3.5" /> 📍 {job.district || 'Subang Kota'}, Subang
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> {job.jobType}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> Dilihat {job.viewsCount || 0} kali
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium" title="Tanggal dan waktu input data lowongan">
                  <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> Waktu Input: {formatInputDateTime(job.postedAt || job.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full sm:w-auto flex flex-col sm:items-end gap-2.5">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => setActivePage('cv-generator')}
                className="px-4 py-2.5 bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 dark:hover:bg-orange-900/50 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                title="Siapkan CV ATS Anda"
              >
                <FileText className="w-4 h-4 text-orange-500 dark:text-orange-400" />
                <span>Siapkan CV ATS</span>
              </button>

              {hasApplied ? (
                <div className="text-center px-5 py-2.5 bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-700 rounded-xl font-bold text-xs">
                  ✓ Sudah Dilamar ({applicationData?.status?.toUpperCase() || 'TERKIRIM'})
                </div>
              ) : (
                <button
                  onClick={handleApplyClick}
                  disabled={job.status === 'closed'}
                  className={`px-6 py-2.5 font-bold text-xs text-white rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${
                    hasExternalUrl && !user
                      ? 'bg-orange-600 hover:bg-orange-700 active:scale-95'
                      : 'bg-teal-600 hover:bg-teal-700 active:scale-95'
                  }`}
                >
                  {hasExternalUrl && !user ? (
                    <>
                      <span>Lamar di Website Perusahaan</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-orange-300" />
                      <span>{hasExternalUrl ? 'Pilih Opsi Melamar' : 'Lamar Sekarang (1-Click)'}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <button
              onClick={handleShare}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-semibold flex items-center gap-1 self-end"
            >
              <Share2 className="w-3 h-3" />
              <span>{copied ? 'Link Tersalin!' : 'Bagikan Loker'}</span>
            </button>
          </div>
        </div>

        {/* Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium block">Gaji Ditawarkan</span>
            <span className="text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-400">
              {job.hideSalary
                ? 'Gaji Kompetitif (Dirahasiakan)'
                : job.isSalaryNegotiable && job.salaryMin === 0
                ? 'Gaji Negosiasi'
                : `${formatRupiah(job.salaryMin)} - ${formatRupiah(job.salaryMax)}`}
            </span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium block">Pendidikan Minimal</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {job.educationLevel || 'Semua Jenjang'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium block">Pengalaman Kerja</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {job.experienceLevel || 'Fresh Graduate'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium block">Metode Melamar</span>
            <span className="text-xs sm:text-sm font-bold text-orange-600 dark:text-orange-400">
              {isExternal ? 'Website Luar / Hyperlink' : '1-Click Apply Platform'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Job Details Section (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs transition-colors">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
              Deskripsi Pekerjaan
            </h2>
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {job.description}
            </div>
          </div>

          {/* Requirements */}
          {job.requirements && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs transition-colors">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                Persyaratan & Kualifikasi
              </h2>
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {job.requirements}
              </div>
            </div>
          )}

          {/* Benefits */}
          {job.benefits && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs transition-colors">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                Fasilitas & Tunjangan
              </h2>
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {job.benefits}
              </div>
            </div>
          )}
        </div>

        {/* Company Overview (1 col) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs transition-colors">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Tentang Perusahaan</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {job.company?.description || `${job.companyName} adalah salah satu perusahaan yang beroperasi di wilayah Kabupaten Subang.`}
            </p>

            <div className="space-y-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-600 dark:text-slate-400">
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[11px]">Industri</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.company?.industry || job.category}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[11px]">Karyawan</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.company?.employeeCount || '50-500 Karyawan'}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[11px]">Lokasi Pabrik / Kantor</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.address || `${job.district}, Subang, Jawa Barat`}</span>
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Apply Modal */}
      {showApplyModal && (
        <ApplyModal
          job={job}
          onClose={() => setShowApplyModal(false)}
          onSuccess={() => {
            setHasApplied(true);
            alert('Lamaran berhasil dikirimkan!');
          }}
          onOpenCvGenerator={() => setActivePage('cv-generator')}
        />
      )}
    </div>
  );
};

export default JobDetail;
