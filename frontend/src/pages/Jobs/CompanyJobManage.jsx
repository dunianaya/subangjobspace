import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Briefcase, 
  Users, 
  PlusCircle, 
  FileText, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trash2, 
  ExternalLink,
  Loader2,
  X
} from 'lucide-react';
import api from '../../services/api';

const CompanyJobManage = ({ setActivePage, setSelectedJob }) => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [viewingResume, setViewingResume] = useState(null);

  const fetchCompanyJobs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/company/my-jobs');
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
    fetchCompanyJobs();
  }, []);

  const handleOpenApplicants = async (job) => {
    setSelectedJobForApplicants(job);
    setLoadingApplicants(true);
    try {
      const res = await api.get(`/applications/job/${job.id}`);
      if (res.data.success) {
        setApplicants(res.data.applications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleUpdateApplicantStatus = async (appId, status, notes) => {
    try {
      const res = await api.put(`/applications/${appId}/status`, { status, employerNotes: notes });
      if (res.data.success) {
        setApplicants(
          applicants.map((a) => (a.id === appId ? { ...a, status, employerNotes: notes } : a))
        );
      }
    } catch (err) {
      console.error(err);
      alert('Gagal memperbarui status pelamar.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Hapus lowongan ini beserta data pelamar?')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        setJobs(jobs.filter((j) => j.id !== jobId));
        if (selectedJobForApplicants?.id === jobId) {
          setSelectedJobForApplicants(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Kelola Lowongan & Lamaran Masuk
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pantau performa lowongan, tinjau berkas CV pelamar dari Subang, dan atur tahapan rekrutmen.
          </p>
        </div>
        <button
          onClick={() => setActivePage('create-job')}
          className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Pasang Lowongan Baru</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Memuat data lowongan Anda...</p>
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List (1 col) */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              Daftar Lowongan ({jobs.length})
            </h2>
            {jobs.map((job) => {
              const isSelected = selectedJobForApplicants?.id === job.id;
              const appCount = job.applications?.length || 0;

              return (
                <div
                  key={job.id}
                  onClick={() => handleOpenApplicants(job)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-500 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{job.title}</h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      job.status === 'open' ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {job.status === 'open' ? 'Aktif' : 'Tutup'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>📍 {job.district || 'Subang'}</span>
                    <span className="font-bold text-orange-600 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {appCount} Pelamar
                    </span>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (setSelectedJob) setSelectedJob(job);
                        setActivePage('job-detail');
                      }}
                      className="text-[11px] font-semibold text-slate-600 hover:text-teal-700 flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> Lihat Detail
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteJob(job.id);
                      }}
                      className="text-[11px] font-semibold text-red-600 hover:text-red-700"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Applicants Panel (2 cols) */}
          <div className="lg:col-span-2">
            {selectedJobForApplicants ? (
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Pelamar: {selectedJobForApplicants.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Total {applicants.length} kandidat melamar untuk posisi ini.
                    </p>
                  </div>
                  <span className="text-xs font-bold bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
                    {selectedJobForApplicants.district}
                  </span>
                </div>

                {loadingApplicants ? (
                  <div className="py-12 text-center">
                    <Loader2 className="w-6 h-6 text-teal-600 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-slate-400">Memuat berkas pelamar...</p>
                  </div>
                ) : applicants.length > 0 ? (
                  <div className="space-y-4">
                    {applicants.map((app) => {
                      let parsedResume = null;
                      if (app.resumeSnapshot) {
                        try {
                          parsedResume = typeof app.resumeSnapshot === 'object' ? app.resumeSnapshot : JSON.parse(app.resumeSnapshot);
                        } catch (e) {
                          parsedResume = null;
                        }
                      }

                      return (
                        <div
                          key={app.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <h4 className="font-bold text-sm text-slate-900">{app.applicantName}</h4>
                              <p className="text-xs text-slate-500">
                                ✉ {app.applicantEmail} • ☎ {app.applicantPhone}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {/* Status Dropdown */}
                              <select
                                value={app.status}
                                onChange={(e) => handleUpdateApplicantStatus(app.id, e.target.value, app.employerNotes)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-xl border focus:outline-hidden ${
                                  app.status === 'accepted'
                                    ? 'bg-teal-100 text-teal-800 border-teal-300'
                                    : app.status === 'rejected'
                                    ? 'bg-red-100 text-red-800 border-red-300'
                                    : app.status === 'interviewed'
                                    ? 'bg-purple-100 text-purple-800 border-purple-300'
                                    : app.status === 'reviewing'
                                    ? 'bg-orange-100 text-orange-800 border-orange-300'
                                    : 'bg-slate-100 text-slate-800 border-slate-300'
                                }`}
                              >
                                <option value="pending">Menunggu Review</option>
                                <option value="reviewing">Sedang Ditinjau</option>
                                <option value="interviewed">Jadwal Wawancara</option>
                                <option value="accepted">Diterima</option>
                                <option value="rejected">Ditolak</option>
                              </select>
                            </div>
                          </div>

                          {/* Cover letter */}
                          {app.coverLetter && (
                            <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 whitespace-pre-line">
                              <span className="font-bold text-slate-800 block text-[11px] mb-1">Surat Pengantar:</span>
                              {app.coverLetter}
                            </div>
                          )}

                          {/* Resume Preview button */}
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-slate-400">
                              Dilamar: {new Date(app.createdAt).toLocaleDateString('id-ID')}
                            </span>

                            {parsedResume ? (
                              <button
                                onClick={() => setViewingResume({ name: app.applicantName, resume: parsedResume })}
                                className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Tinjau CV ATS Lengkap</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">CV tidak dilampirkan</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    Belum ada lamaran masuk untuk lowongan ini.
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-16 text-center text-slate-400 space-y-2">
                <Users className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600">Pilih Lowongan di Sebelah Kiri</p>
                <p className="text-xs">Klik salah satu lowongan kerja untuk meninjau pelamar dan berkas CV mereka.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center space-y-3">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">Belum Ada Lowongan yang Anda Pasang</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Mulai pasang lowongan pekerjaan pertama Anda untuk menjangkau tenaga kerja potensial di kawasan industri Subang.
          </p>
          <button
            onClick={() => setActivePage('create-job')}
            className="px-5 py-2.5 bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Pasang Lowongan Sekarang
          </button>
        </div>
      )}

      {/* Resume Viewer Modal */}
      {viewingResume && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-4 bg-teal-800 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Pratinjau CV ATS: {viewingResume.name}</h3>
              <button
                onClick={() => setViewingResume(null)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="border-b pb-3">
                <h2 className="text-lg font-bold text-teal-800">{viewingResume.resume.fullName}</h2>
                <p className="text-orange-600 font-bold">{viewingResume.resume.headline}</p>
                <p className="text-slate-500 mt-1">
                  {viewingResume.resume.email} • {viewingResume.resume.phone} • {viewingResume.resume.location}
                </p>
              </div>

              {viewingResume.resume.summary && (
                <div>
                  <h4 className="font-bold text-slate-800 uppercase text-[11px] mb-1">Ringkasan</h4>
                  <p className="text-slate-600 leading-relaxed">{viewingResume.resume.summary}</p>
                </div>
              )}

              {viewingResume.resume.skills && (
                <div>
                  <h4 className="font-bold text-slate-800 uppercase text-[11px] mb-1">Keahlian</h4>
                  <div className="flex flex-wrap gap-1">
                    {(Array.isArray(viewingResume.resume.skills)
                      ? viewingResume.resume.skills
                      : viewingResume.resume.skills.split(',')
                    ).map((s, i) => (
                      <span key={i} className="bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md font-semibold">
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {viewingResume.resume.experiences?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-800 uppercase text-[11px] mb-2">Pengalaman Kerja</h4>
                  <div className="space-y-2">
                    {viewingResume.resume.experiences.map((exp, i) => (
                      <div key={i} className="bg-slate-50 p-2.5 rounded-lg">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>{exp.role}</span>
                          <span className="text-slate-400 font-normal">{exp.period}</span>
                        </div>
                        <div className="text-orange-600 font-semibold">{exp.company}</div>
                        <p className="text-slate-600 mt-1">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewingResume.resume.educations?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-800 uppercase text-[11px] mb-2">Pendidikan</h4>
                  <div className="space-y-2">
                    {viewingResume.resume.educations.map((edu, i) => (
                      <div key={i} className="bg-slate-50 p-2.5 rounded-lg">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>{edu.degree}</span>
                          <span className="text-slate-400 font-normal">{edu.period}</span>
                        </div>
                        <div className="text-teal-700 font-semibold">{edu.school}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="p-3 bg-slate-50 border-t text-right">
              <button
                onClick={() => setViewingResume(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyJobManage;

