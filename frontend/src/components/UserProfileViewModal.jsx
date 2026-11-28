import React, { useState, useEffect } from 'react';
import { 
  X, 
  MapPin, 
  Mail, 
  Sparkles, 
  Briefcase, 
  GraduationCap, 
  MessageCircle,
  Loader2,
  Building
} from 'lucide-react';
import api from '../services/api';

const UserProfileViewModal = ({ userId, onClose, onViewJob }) => {
  const [userData, setUserData] = useState(null);
  const [companyJobs, setCompanyJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get(`/users/${userId}`);
        if (res.data.success) {
          setUserData(res.data.user);
          setCompanyJobs(res.data.companyJobs || []);
        }
      } catch (err) {
        console.error('Gagal mengambil data profil:', err);
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchUser();
  }, [userId]);

  if (loading) {
    return (
      <div 
        className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        onClick={onClose}
      >
        <div 
          className="bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-xs w-full text-center border border-slate-200 dark:border-slate-800 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-2.5" />
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Memuat profil...</p>
        </div>
      </div>
    );
  }

  if (!userData) return null;

  let parsedResume = null;
  if (userData.resumeData) {
    try {
      parsedResume = typeof userData.resumeData === 'object' ? userData.resumeData : JSON.parse(userData.resumeData);
    } catch (e) {
      parsedResume = null;
    }
  }

  const cleanPhone = userData.phone ? userData.phone.replace(/[^0-9]/g, '') : '';
  const waUrl = cleanPhone.startsWith('0') ? `https://wa.me/62${cleanPhone.slice(1)}` : `https://wa.me/${cleanPhone}`;

  const skillsList = (() => {
    if (!parsedResume?.skills) return [];
    if (Array.isArray(parsedResume.skills)) return parsedResume.skills;
    if (typeof parsedResume.skills === 'string') {
      return parsedResume.skills.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
  })();

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {userData.role === 'company' ? 'Profil Perusahaan' : 'Profil Pengguna'}
            </span>
            {userData.isOpenToWork && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                <Sparkles className="w-3 h-3" />
                <span>#OpenToWork</span>
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Main User Info: Avatar + Details */}
          <div className="flex items-start gap-4">
            {userData.avatar ? (
              <img
                src={userData.avatar}
                alt={userData.name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm shrink-0 bg-slate-100 dark:bg-slate-800"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-black text-xl shrink-0 shadow-sm">
                {userData.name ? userData.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
                {userData.name}
              </h3>
              <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 mt-1 line-clamp-1">
                {userData.headline || (userData.role === 'company' ? 'Perusahaan Subang' : 'Pencari Kerja')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{userData.location || 'Subang, Jawa Barat'}</span>
              </p>
            </div>
          </div>

          {/* Contact Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {userData.phone && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            )}
            {userData.email && (
              <a
                href={`mailto:${userData.email}`}
                className="py-2 px-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Kirim Email</span>
              </a>
            )}
          </div>

          {/* Tentang Saya (Bio) */}
          {userData.bio && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                Tentang Saya
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                {userData.bio}
              </p>
            </div>
          )}

          {/* Keahlian & Skills */}
          {skillsList.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                Keahlian
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-xs font-medium bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800 rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Pengalaman Kerja Terakhir (Ringkas) */}
          {parsedResume?.experiences?.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Pengalaman Kerja</span>
              </h4>
              <div className="space-y-1.5">
                {parsedResume.experiences.map((exp, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                      <span>{exp.role}</span>
                      <span className="text-slate-400 dark:text-slate-500 font-normal text-[10px]">{exp.period}</span>
                    </div>
                    <div className="text-orange-600 dark:text-orange-400 font-medium text-[11px] mt-0.5">{exp.company}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pendidikan Terakhir (Ringkas) */}
          {parsedResume?.educations?.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Pendidikan Terakhir</span>
              </h4>
              <div className="space-y-1.5">
                {parsedResume.educations.map((edu, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{edu.degree}</span>
                      <span className="text-teal-700 dark:text-teal-400 text-[11px]">{edu.school}</span>
                    </div>
                    <span className="text-slate-400 dark:text-slate-500 text-[10px]">{edu.period}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lowongan Perusahaan (hanya jika role company) */}
          {companyJobs.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Lowongan Dibuka ({companyJobs.length})</span>
              </h4>
              <div className="space-y-1.5">
                {companyJobs.map((j) => (
                  <div
                    key={j.id}
                    onClick={() => {
                      onClose();
                      if (onViewJob) onViewJob(j);
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500 cursor-pointer transition-all hover:bg-teal-50/20 dark:hover:bg-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-900 dark:text-white truncate">{j.title}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0 ml-2">📍 {j.district}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfileViewModal;
