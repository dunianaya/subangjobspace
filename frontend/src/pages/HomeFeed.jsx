import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import ApplyModal from '../components/ApplyModal';
import UserProfileViewModal from '../components/UserProfileViewModal';
import { 
  Sparkles, 
  Briefcase, 
  PlusCircle, 
  TrendingUp, 
  FileText, 
  MapPin, 
  Building, 
  CheckCircle, 
  ArrowRight, 
  Search,
  Check,
  RotateCcw,
  Users,
  Loader2,
  Clock
} from 'lucide-react';
import api from '../services/api';

const formatInputDateTime = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;

  const dateFormatted = d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short'
  });
  const timeFormatted = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  return `${dateFormatted}, ${timeFormatted} WIB`;
};

const HomeFeed = ({ setActivePage, setSelectedJob }) => {
  const { user, isUser, isAuthenticated, updateUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [recentJobs, setRecentJobs] = useState([]);
  const [openToWorkUsers, setOpenToWorkUsers] = useState([]);
  const [recentRegisteredUsers, setRecentRegisteredUsers] = useState([]);
  const [applyingJob, setApplyingJob] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');


  const fetchFeed = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/posts?postType=${filterType}`);
      if (res.data.success) {
        setPosts(res.data.posts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentJobs = async () => {
    try {
      const res = await api.get('/jobs?limit=4');
      if (res.data.success) {
        setRecentJobs(res.data.jobs);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOpenToWorkUsers = async () => {
    try {
      const res = await api.get('/users?openToWork=true&limit=6');
      if (res.data.success) {
        setOpenToWorkUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRegisteredUsers = async () => {
    try {
      const res = await api.get('/users?role=all&limit=5');
      if (res.data.success) {
        setRecentRegisteredUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, [filterType]);

  useEffect(() => {
    fetchRecentJobs();
    fetchOpenToWorkUsers();
    fetchRegisteredUsers();
  }, []);


  const handleToggleOpenToWork = async () => {
    setTogglingStatus(true);
    setStatusMsg('');
    try {
      const res = await api.post('/users/toggle-open-to-work');
      if (res.data.success) {
        updateUser(res.data.user);
        setStatusMsg(res.data.message);
        fetchOpenToWorkUsers();
        setTimeout(() => setStatusMsg(''), 4000);
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengubah status karier.');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) {
      setActivePage('login');
      return;
    }
    try {
      const res = await api.post(`/posts/${postId}/like`);
      if (res.data.success) {
        setPosts(
          posts.map((p) => {
            if (p.id === postId) {
              return {
                ...p,
                hasLiked: res.data.liked,
                likesCount: res.data.likesCount,
              };
            }
            return p;
          })
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Yakin ingin menghapus postingan ini?')) return;
    try {
      const res = await api.delete(`/posts/${postId}`);
      if (res.data.success) {
        setPosts(posts.filter((p) => p.id !== postId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewJob = (job) => {
    setSelectedJob(job);
    setActivePage('job-detail');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-teal-800 via-teal-900 to-slate-900 text-white p-6 sm:p-10 mb-8 shadow-md border border-teal-700/40">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-400/30 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pusat Karier & Bursa Kerja Subang</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-3">
            Subang Job Space
          </h1>
          <p className="text-xs sm:text-base text-teal-100/90 leading-relaxed mb-6">
            Ekosistem karier profesional di Kabupaten Subang. Pasang lowongan, lamar dengan 1-Klik / link eksternal, buat <strong>CV ATS gratis</strong>, serta pamerkan profil <strong>#OpenToWork</strong> Anda kepada HRD perusahaan.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActivePage('jobs')}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-md transition-all flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4" />
              <span>Cari Lowongan Subang</span>
            </button>
            <button
              onClick={() => setActivePage('users')}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-teal-300" />
              <span>Cari Talenta & Pengguna</span>
            </button>
            <button
              onClick={() => setActivePage('cv-generator')}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-orange-400" />
              <span>Buat CV ATS (PDF)</span>
            </button>
          </div>
        </div>

        <div className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* Interactive Open to Work Career Status Switcher for Logged in User */}
      {isAuthenticated && isUser && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 mb-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shrink-0 ${
              user.isOpenToWork ? 'bg-orange-500' : 'bg-slate-500 dark:bg-slate-700'
            }`}>
              {user.isOpenToWork ? <Sparkles className="w-5 h-5" /> : <Check className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Status Karier Anda:</span>
                {user.isOpenToWork ? (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-orange-600 dark:text-orange-400" /> Sedang Mencari Kerja (#OpenToWork)
                  </span>
                ) : (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-teal-600 dark:text-teal-400" /> Sudah Mendapat Kerja
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {user.isOpenToWork
                  ? 'Profil Anda saat ini ditampilkan ke HRD perusahaan sebagai kandidat yang siap direkrut.'
                  : 'Lencana #OpenToWork dinonaktifkan. Anda dapat mengaktifkannya kembali kapan saja jika ingin mencari peluang baru.'}
              </p>
            </div>
          </div>

          <button
            onClick={handleToggleOpenToWork}
            disabled={togglingStatus}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center justify-center gap-1.5 shadow-xs ${
              user.isOpenToWork
                ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                : 'bg-orange-600 hover:bg-orange-700 text-white'
            }`}
          >
            {togglingStatus ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : user.isOpenToWork ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Ubah ke: Sudah Bekerja</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Aktifkan #OpenToWork</span>
              </>
            )}
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="mb-6 p-3 bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-xl text-xs font-bold animate-in fade-in">
          {statusMsg}
        </div>
      )}

      {/* Spotlight: Talenta Subang #OpenToWork */}
      {openToWorkUsers.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 mb-8 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Talenta Subang yang Sedang #OpenToWork</h2>
            </div>

            <button
              onClick={() => setActivePage('users')}
              className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-1"
            >
              <span>Lihat Semua Talenta</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {openToWorkUsers.map((u) => (
              <div
                key={u.id}
                onClick={() => setSelectedUserId(u.id)}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500 hover:bg-teal-50/20 dark:hover:bg-slate-800/60 cursor-pointer transition-all flex flex-col items-center text-center group"
              >
                {u.avatar ? (
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 mb-2 group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-sm mb-2">
                    {u.name.charAt(0)}
                  </div>
                )}
                <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 group-hover:text-teal-700 dark:group-hover:text-teal-400">
                  {u.name}
                </h4>
                <p className="text-[10px] text-orange-600 dark:text-orange-400 font-semibold line-clamp-1 mt-0.5">
                  {u.headline || 'Pencari Kerja'}
                </p>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1">📍 {u.location || 'Subang'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Create Post Action Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-xs flex items-center gap-3 transition-colors">
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                {user?.name ? user.name.charAt(0) : 'U'}
              </div>
            )}
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  setActivePage('login');
                } else {
                  setShowCreateModal(true);
                }
              }}
              className="flex-1 text-left px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 rounded-xl border border-slate-200 dark:border-slate-700 transition-all font-medium"
            >
              {isUser
                ? 'Bagikan status #OpenToWork atau keahlian Anda ke HRD Subang...'
                : 'Publikasikan info loker baru atau tips karier di Beranda...'}
            </button>
            <button
              onClick={() => {
                if (!isAuthenticated) setActivePage('login');
                else setShowCreateModal(true);
              }}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Posting</span>
            </button>
          </div>

          {/* Feed Filter Tabs */}
          <div className="flex items-center justify-between overflow-x-auto pb-1 gap-2">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === 'all'
                    ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setFilterType('open_to_work')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === 'open_to_work'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                <span>#OpenToWork</span>
              </button>
              <button
                onClick={() => setFilterType('job_announcement')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === 'job_announcement'
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Info Loker</span>
              </button>
              <button
                onClick={() => setFilterType('general')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === 'general'
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Tips & Diskusi
              </button>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline">
              {posts.length} Postingan
            </span>
          </div>

          {/* Posts List */}
          {loading ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-500 dark:text-slate-400">Memuat kabar terbaru di Subang...</p>
            </div>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onDelete={handleDelete}
                onViewJob={handleViewJob}
              />
            ))
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Belum ada postingan untuk kategori ini.</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Jadilah yang pertama membuat postingan di Beranda!</p>
            </div>
          )}
        </div>

        {/* Right Sidebar Column (Sticky when scrolling down) */}
        <div className="space-y-6 lg:sticky lg:top-20 self-start">
          {/* CV Generator Promo Widget */}
          <div className="bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-md text-[10px] font-bold mb-2">
                <FileText className="w-3 h-3 text-orange-200" />
                <span>Fitur Eksklusif</span>
              </div>
              <h3 className="font-extrabold text-base leading-tight mb-2">
                CV ATS Generator (Client-Side PDF)
              </h3>
              <p className="text-xs text-orange-100 leading-relaxed mb-4">
                Buat CV standar ATS yang disukai HRD perusahaan manufaktur & BUMN Subang. Generate file PDF langsung dari browser tanpa beban server hosting!
              </p>
              <button
                onClick={() => setActivePage('cv-generator')}
                className="w-full py-2.5 px-4 bg-white text-orange-700 hover:bg-orange-50 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <span>Buka CV Generator</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Recent Jobs Widget */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs transition-colors">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Lowongan Terbaru Subang</h3>
              </div>
              <button
                onClick={() => setActivePage('jobs')}
                className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300"
              >
                Lihat Semua
              </button>
            </div>

            <div className="space-y-3">
              {recentJobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => handleViewJob(job)}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-500 hover:bg-teal-50/20 dark:hover:bg-slate-800/50 cursor-pointer transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 hover:text-teal-700 dark:hover:text-teal-400">
                        {job.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{job.companyName}</p>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        <Clock className="w-2.5 h-2.5 text-teal-600 dark:text-teal-400 shrink-0" />
                        <span>Input: {formatInputDateTime(job.postedAt || job.createdAt)}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 px-1.5 py-0.5 rounded-sm shrink-0">
                      📍 {job.district || 'Subang'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* User Terdaftar Terbaru Widget (Card di bawah Lowongan Terbaru) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs transition-colors">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Pengguna Baru Terdaftar</h3>
              </div>
              <button
                onClick={() => setActivePage('users')}
                className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300"
              >
                Lihat Semua
              </button>
            </div>

            <div className="space-y-2.5">
              {recentRegisteredUsers.length > 0 ? (
                recentRegisteredUsers.map((regUser) => (
                  <div
                    key={regUser.id}
                    onClick={() => setSelectedUserId(regUser.id)}
                    className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500 hover:bg-teal-50/20 dark:hover:bg-slate-800/50 cursor-pointer transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {regUser.avatar ? (
                        <img
                          src={regUser.avatar}
                          alt={regUser.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {regUser.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-400">
                            {regUser.name}
                          </h4>
                          {regUser.isOpenToWork && (
                            <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" title="Open to Work"></span>
                          )}
                        </div>
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                          {regUser.headline || (regUser.role === 'company' ? 'Perusahaan Subang' : 'Pencari Kerja')}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[9.5px] text-slate-400 dark:text-slate-500 block">
                        📍 {regUser.location || 'Subang'}
                      </span>
                      <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400 group-hover:underline">
                        Lihat →
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic text-center py-2">
                  Belum ada data pengguna terdaftar.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>


      {/* Create Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={(newPost) => {
            setPosts([newPost, ...posts]);
          }}
          availableJobs={recentJobs}
        />
      )}

      {/* Apply Modal */}
      {applyingJob && (
        <ApplyModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSuccess={() => {
            alert('Lamaran berhasil terkirim!');
          }}
          onOpenCvGenerator={() => setActivePage('cv-generator')}
        />
      )}

      {/* User Profile View Modal */}
      {selectedUserId && (
        <UserProfileViewModal
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
          onViewJob={handleViewJob}
        />
      )}
    </div>
  );
};

export default HomeFeed;
