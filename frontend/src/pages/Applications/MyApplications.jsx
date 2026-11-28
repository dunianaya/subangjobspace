import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Briefcase, 
  Clock, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  ExternalLink,
  Loader2,
  Calendar
} from 'lucide-react';
import api from '../../services/api';

const MyApplications = ({ setActivePage, setSelectedJob }) => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyApplications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/applications/my-applications');
      if (res.data.success) {
        setApplications(res.data.applications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
            <CheckCircle className="w-3.5 h-3.5" /> Diterima Kerja
          </span>
        );
      case 'interviewed':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <Clock className="w-3.5 h-3.5" /> Tahap Wawancara
          </span>
        );
      case 'reviewing':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200">
            <Clock className="w-3.5 h-3.5" /> CV Sedang Ditinjau
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle className="w-3.5 h-3.5" /> Belum Sesuai
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <Clock className="w-3.5 h-3.5" /> Menunggu Tinjauan
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Riwayat & Status Lamaran Kerja Saya
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pantau perkembangan seleksi berkas CV yang telah Anda kirimkan ke perusahaan di Subang.
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Memuat status lamaran Anda...</p>
        </div>
      ) : applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-teal-300 p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center font-bold text-sm shrink-0">
                  <Briefcase className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 leading-snug">
                    {app.job?.title}
                  </h3>
                  <p className="text-xs text-slate-600 font-semibold mt-0.5">
                    {app.job?.companyName} • 📍 {app.job?.district || 'Subang'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Dikirim pada:{' '}
                    {new Date(app.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>

                  {app.employerNotes && (
                    <div className="mt-2 text-xs bg-amber-50 text-amber-900 border border-amber-200 p-2 rounded-lg">
                      <span className="font-bold">Catatan HRD: </span>
                      {app.employerNotes}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
                {getStatusBadge(app.status)}
                {app.job && (
                  <button
                    onClick={() => {
                      if (setSelectedJob) setSelectedJob(app.job);
                      setActivePage('job-detail');
                    }}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1"
                  >
                    <span>Lihat Lowongan</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center space-y-3">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">Belum Ada Lamaran yang Dikirim</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Anda belum pernah melamar ke lowongan manapun. Temukan posisi yang cocok dan gunakan fitur 1-Click Apply sekarang.
          </p>
          <button
            onClick={() => setActivePage('jobs')}
            className="px-5 py-2.5 bg-teal-600 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Jelajahi Lowongan Subang
          </button>
        </div>
      )}
    </div>
  );
};

export default MyApplications;

