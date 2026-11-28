import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, 
  Briefcase, 
  Building, 
  CheckCircle, 
  ArrowRight, 
  ExternalLink, 
  FileText,
  Clock
} from 'lucide-react';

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

const JobCard = ({ job, onApply, onViewDetail, onOpenCv }) => {
  const { user } = useAuth();
  const isExpired = job.deadline && new Date(job.deadline) < new Date();
  const hasExternalUrl = Boolean(job.externalApplyUrl);

  const handleApplyClick = (e) => {
    e.stopPropagation();
    // Jika belum login:
    // - Jika ada link website: langsung buka hyperlink eksternal tanpa dipaksa login
    // - Jika tidak ada link website: arahkan untuk login / onApply
    if (!user) {
      if (hasExternalUrl) {
        window.open(job.externalApplyUrl, '_blank', 'noopener,noreferrer');
      } else {
        onApply(job);
      }
    } else {
      // Jika sudah login: buka modal lamaran yang memuat Opsi A (Hyperlink) dan Opsi B (1-Click + Email CV)
      onApply(job);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group relative overflow-hidden">
      {/* Top indicator for official platform job or external portal */}
      <div className="flex items-center justify-between mb-3">
        {job.isOfficialPlatform ? (
          <span className="bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
            ⭐ Loker Resmi Platform
          </span>
        ) : (
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            {job.deadline ? `Batas: ${new Date(job.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}` : 'Pendaftaran Terbuka'}
          </span>
        )}

        {hasExternalUrl && (
          <span className="bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1" title="Tersedia pendaftaran via website resmi">
            <ExternalLink className="w-2.5 h-2.5 text-teal-600 dark:text-teal-400" />
            <span>Web Perusahaan</span>
          </span>
        )}
      </div>

      <div className="flex-1">
        {/* Company Header */}
        <div className="flex items-start gap-3 mb-3">
          {job.companyLogo || job.company?.logo ? (
            <img
              src={job.companyLogo || job.company?.logo}
              alt={job.companyName}
              className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-50 dark:bg-slate-800"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-sm shrink-0">
              <Building className="w-5 h-5" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 
              onClick={() => onViewDetail(job)} 
              className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-1 cursor-pointer"
              title={job.title}
            >
              {job.title}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">{job.companyName}</span>
              {(job.company?.verified || job.isOfficialPlatform) && (
                <CheckCircle className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" title="Perusahaan Terverifikasi" />
              )}
            </div>
            {/* Tanggal & Waktu Input */}
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium" title="Waktu lowongan diinput ke sistem">
              <Clock className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>Input: {formatInputDateTime(job.postedAt || job.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Badges / Meta tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800">
            <MapPin className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            {job.district || 'Subang'}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Briefcase className="w-3 h-3 text-slate-400" />
            {job.jobType}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {job.category}
          </span>
        </div>

        {/* Short description */}
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {job.description}
        </p>
      </div>

      {/* Structured 2-Tier Footer: Gaji Row + Action Buttons Row */}
      <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
        {/* Tier 1: Full-width clean Salary Bar */}
        <div className="bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl flex items-center justify-between border border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Gaji Ditawarkan
          </span>
          <span className="text-xs font-bold text-teal-800 dark:text-teal-400">
            {job.hideSalary ? (
              <span className="text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
                Gaji Kompetitif
              </span>
            ) : job.isSalaryNegotiable && job.salaryMin === 0 ? (
              <span className="text-orange-600 dark:text-orange-400 font-bold">Gaji Negosiasi</span>
            ) : (
              <span>
                {formatRupiah(job.salaryMin)} - {formatRupiah(job.salaryMax)}
              </span>
            )}
          </span>
        </div>

        {/* Tier 2: Button Actions Grid */}
        <div className="grid grid-cols-12 gap-1.5 items-center">
          {/* Button Buat CV */}
          {onOpenCv && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenCv();
              }}
              className="col-span-4 py-2 px-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center gap-1"
              title="Buat CV ATS untuk posisi ini"
            >
              <FileText className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span className="truncate">Buat CV</span>
            </button>
          )}

          <button
            onClick={() => onViewDetail(job)}
            className={`${onOpenCv ? 'col-span-3' : 'col-span-4'} py-2 px-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors text-center truncate`}
          >
            Detail
          </button>

          {/* Lamar Button (Hyperlink jika belum login, atau Modal 2 Opsi jika sudah login) */}
          <button
            onClick={handleApplyClick}
            disabled={isExpired || job.status === 'closed'}
            className={`${onOpenCv ? 'col-span-5' : 'col-span-8'} py-2 px-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-xs flex items-center justify-center gap-1 ${
              isExpired || job.status === 'closed'
                ? 'bg-slate-300 dark:bg-slate-800 cursor-not-allowed text-slate-500'
                : hasExternalUrl && !user
                ? 'bg-orange-600 hover:bg-orange-700 active:scale-95'
                : 'bg-teal-600 hover:bg-teal-700 active:scale-95'
            }`}
            title={
              hasExternalUrl && !user
                ? 'Buka link pendaftaran website resmi'
                : hasExternalUrl && user
                ? 'Pilih opsi: Buka Website Resmi atau Kirim Lamaran Cepat + Email CV'
                : 'Lamar lowongan & kirim CV via email'
            }
          >
            <span className="truncate">{job.status === 'closed' ? 'Tutup' : 'Lamar'}</span>
            {hasExternalUrl && !user ? (
              <ExternalLink className="w-3 h-3 shrink-0" />
            ) : (
              <ArrowRight className="w-3 h-3 shrink-0" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
