import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  Briefcase, 
  FileText, 
  CheckCircle, 
  Send, 
  Loader2, 
  Sparkles, 
  AlertCircle,
  ExternalLink,
  Globe,
  Mail,
  ShieldCheck,
  Check,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';

const ApplyModal = ({ job, onClose, onSuccess, onOpenCvGenerator }) => {
  const { user } = useAuth();
  
  const hasExternalUrl = Boolean(job?.externalApplyUrl);
  // Default mode: if job has external URL, allow switching or show both options
  const [selectedOption, setSelectedOption] = useState('email-cv'); // 'email-cv' | 'external-web'

  const [coverLetter, setCoverLetter] = useState(
    `Dengan hormat,\n\nSaya bermaksud mengajukan lamaran pekerjaan untuk posisi ${job.title} di ${job.companyName}. Saya memiliki motivasi tinggi, integritas, dan siap berkontribusi secara profesional untuk kemajuan tim.\n\nBesar harapan saya untuk dapat diberikan kesempatan wawancara.\n\nTerima kasih.`
  );
  const [applicantName, setApplicantName] = useState(user?.name || '');
  const [applicantEmail, setApplicantEmail] = useState(user?.email || '');
  const [applicantPhone, setApplicantPhone] = useState(user?.phone || '0812-3456-7890');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [emailStatus, setEmailStatus] = useState(false);

  // Validasi apakah user sudah memiliki data CV yang valid
  let parsedResume = null;
  let hasValidCv = false;

  if (user?.resumeData) {
    try {
      parsedResume = typeof user.resumeData === 'object' ? user.resumeData : JSON.parse(user.resumeData);
      if (
        parsedResume &&
        (parsedResume.summary ||
          (parsedResume.skills && parsedResume.skills.length > 0) ||
          (parsedResume.experiences && parsedResume.experiences.length > 0) ||
          (parsedResume.educations && parsedResume.educations.length > 0))
      ) {
        hasValidCv = true;
      }
    } catch (e) {
      hasValidCv = false;
    }
  }

  const handleOpenExternalUrl = () => {
    if (job?.externalApplyUrl) {
      window.open(job.externalApplyUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();

    if (!hasValidCv) {
      setErrorMsg('Anda belum membuat CV ATS! Harap buat CV terlebih dahulu menggunakan menu Buat CV ATS sebelum melamar.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.post('/applications/apply', {
        jobId: job.id,
        coverLetter,
        applicantName,
        applicantEmail,
        applicantPhone,
        resumeData: parsedResume,
      });

      if (res.data.success) {
        setEmailStatus(res.data.emailSent || false);
        setSuccessMsg('Lamaran dan berkas CV ATS berhasil dikirimkan!');
        setTimeout(() => {
          if (onSuccess) onSuccess();
          onClose();
        }, 1800);
      }
    } catch (err) {
      console.error(err);
      if (err.response?.data?.needCv) {
        setErrorMsg('Anda belum membuat CV ATS! Silakan buat CV terlebih dahulu menggunakan menu CV Generator.');
      } else {
        setErrorMsg(err.response?.data?.message || 'Gagal mengirimkan lamaran pekerjaan.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200 transition-colors">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-800 to-slate-900 p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-orange-400 shrink-0">
              <Briefcase className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/30 text-teal-200 border border-teal-400/30">
                  {hasExternalUrl ? '2 Opsi Melamar Tersedia' : '1-Click Apply Platform'}
                </span>
              </div>
              <h3 className="font-extrabold text-base sm:text-lg leading-tight mt-1 line-clamp-1">{job.title}</h3>
              <p className="text-xs text-teal-200 line-clamp-1 mt-0.5">{job.companyName} • {job.district || 'Subang'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-teal-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab / Opsi Selector jika lowongan memiliki External URL */}
        {hasExternalUrl && !successMsg && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedOption('email-cv')}
              className={`p-3 rounded-2xl text-left border transition-all ${
                selectedOption === 'email-cv'
                  ? 'bg-white dark:bg-slate-800 border-teal-500 dark:border-teal-400 shadow-xs'
                  : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs text-teal-800 dark:text-teal-300">
                <Mail className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Opsi B: Kirim Cepat + Email CV</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                Kirim via sistem & lampirkan CV ATS
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedOption('external-web')}
              className={`p-3 rounded-2xl text-left border transition-all ${
                selectedOption === 'external-web'
                  ? 'bg-white dark:bg-slate-800 border-orange-500 dark:border-orange-400 shadow-xs'
                  : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs text-orange-700 dark:text-orange-400">
                <Globe className="w-4 h-4 text-orange-500" />
                <span>Opsi A: Website Resmi</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                Lamar langsung di portal eksternal
              </p>
            </button>
          </div>
        )}

        {/* Content Body */}
        {successMsg ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">
              {successMsg}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              Berkas Anda telah tersimpan di sistem. {emailStatus ? 'Email pemberitahuan beserta CV ATS Anda telah berhasil dikirimkan ke pihak perusahaan.' : 'HRD dapat meninjau CV Anda langsung melalui dashboard.'}
            </p>
          </div>
        ) : selectedOption === 'external-web' ? (
          /* TAMPILAN OPSI A: WEBSITE RESMI (HYPERLINK) */
          <div className="p-6 space-y-5">
            <div className="p-4 bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 rounded-2xl">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-orange-950 dark:text-orange-200">
                    Pendaftaran Melalui Website Resmi {job.companyName}
                  </h4>
                  <p className="text-xs text-orange-800 dark:text-orange-300 mt-1 leading-relaxed">
                    Lowongan ini membuka pendaftaran secara langsung pada sistem / portal resmi perusahaan atau instansi berikut:
                  </p>
                  <div className="mt-2 text-xs font-mono text-teal-700 dark:text-teal-400 bg-white/70 dark:bg-slate-900/70 p-2 rounded-lg border border-orange-200/80 dark:border-orange-900/50 break-all select-all">
                    {job.externalApplyUrl}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Dengan menekan tombol di bawah, tab baru akan terbuka menuju website pendaftaran resmi. Anda dapat mengisi formulir pendaftaran kerja langsung di website tersebut.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleOpenExternalUrl}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Buka Website Pendaftaran</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* TAMPILAN OPSI B: 1-CLICK APPLY + KIRIM EMAIL CV VIA SMTP */
          <form onSubmit={handleApplySubmit} className="p-5 sm:p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs rounded-xl border border-red-200 dark:border-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Resume Status Box / ALERT JIKA BELUM BUAT CV */}
            {hasValidCv ? (
              <div className="p-3.5 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-orange-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-teal-950 dark:text-teal-200">Berkas CV ATS Terlampir</span>
                      <span className="text-[10px] bg-teal-200 dark:bg-teal-900 text-teal-900 dark:text-teal-200 font-bold px-1.5 py-0.2 rounded-full">
                        Siap Kirim
                      </span>
                    </div>
                    <p className="text-[11px] text-teal-800 dark:text-teal-400 mt-0.5">
                      CV atas nama <strong>{parsedResume?.fullName || user?.name}</strong> akan dilampirkan & dikirim via email.
                    </p>
                  </div>
                </div>

                {onOpenCvGenerator && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCvGenerator();
                    }}
                    className="px-2.5 py-1 text-[11px] font-bold text-teal-800 dark:text-teal-300 hover:underline shrink-0"
                  >
                    Edit CV
                  </button>
                )}
              </div>
            ) : (
              /* ALERT WAJIB BUAT CV */
              <div className="p-4 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-2xl space-y-2">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-xs text-amber-900 dark:text-amber-200">
                      Anda Belum Membuat CV ATS!
                    </h4>
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                      Untuk melamar menggunakan metode pengiriman email & sistem platform, Anda diwajibkan memiliki CV ATS terlebih dahulu agar pihak perusahaan mendapatkan berkas kualifikasi lengkap Anda.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onOpenCvGenerator) onOpenCvGenerator();
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-200" />
                    <span>Buat CV ATS Sekarang (Gratis)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Applicant Contacts */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">No. WhatsApp / HP</label>
                <input
                  type="text"
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Aktif</label>
              <input
                type="email"
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500"
              />
            </div>

            {/* Cover Letter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Surat Pengantar / Catatan Singkat
              </label>
              <textarea
                rows={3}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500 leading-relaxed font-sans"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline">
                {hasValidCv ? 'CV ATS akan dilampirkan via email SMTP' : 'Harap buat CV sebelum melamar'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || !hasValidCv}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengirim Lamaran & Email...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 text-orange-300" />
                      <span>Kirim Lamaran & Email CV</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ApplyModal;
