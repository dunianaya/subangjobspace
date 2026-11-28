import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  Users, 
  Building, 
  Briefcase, 
  FileText, 
  MessageSquare, 
  Ban, 
  CheckCircle, 
  Trash2, 
  PlusCircle, 
  Search, 
  Loader2, 
  RefreshCw, 
  ExternalLink, 
  Clock, 
  Terminal, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Globe, 
  Sparkles, 
  ArrowRight,
  Plus,
  Edit3,
  Link,
  Power,
  RotateCcw,
  X
} from 'lucide-react';
import api from '../../services/api';

const AdminDashboard = ({ setActivePage }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [postsList, setPostsList] = useState([]);
  const [activeTab, setActiveTab] = useState('import-loker'); // default ke import-loker sesuai kebutuhan admin
  const [loading, setLoading] = useState(true);
  const [searchUser, setSearchUser] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Auto-import states
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [showImportLogs, setShowImportLogs] = useState(false);

  // Import sources states (Link Sumber Loker)
  const [sourcesList, setSourcesList] = useState([]);
  const [loadingSources, setLoadingSources] = useState(false);
  const [showSourceModal, setShowSourceModal] = useState(false);
  const [editingSourceId, setEditingSourceId] = useState(null);
  const [sourceForm, setSourceForm] = useState({
    name: '',
    url: '',
    category: 'Portal Perusahaan',
    description: '',
    isActive: true,
  });
  const [formError, setFormError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const statsRes = await api.get('/admin/stats');
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }

      const usersRes = await api.get('/admin/users');
      if (usersRes.data.success) {
        setUsersList(usersRes.data.users);
      }

      const postsRes = await api.get('/admin/posts');
      if (postsRes.data.success) {
        setPostsList(postsRes.data.posts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSources = async () => {
    setLoadingSources(true);
    try {
      const res = await api.get('/admin/sources');
      if (res.data.success) {
        setSourcesList(res.data.sources || []);
      }
    } catch (err) {
      console.error('Gagal mengambil sumber link:', err);
    } finally {
      setLoadingSources(false);
    }
  };

  const handleResetDefaultSources = async () => {
    setLoadingSources(true);
    try {
      const res = await api.post('/admin/sources/reset-defaults');
      if (res.data.success) {
        setSourcesList(res.data.sources || []);
        alert('✅ Berhasil memasukkan 4 link sumber resmi Subang ke database!');
      }
    } catch (err) {
      console.error('Gagal memuat sumber link default:', err);
      alert(err.response?.data?.message || 'Gagal memuat sumber link default ke database.');
    } finally {
      setLoadingSources(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchSources();
  }, []);

  const handleRunAutoImport = async () => {
    setImporting(true);
    try {
      const res = await api.post('/admin/import-jobs');
      if (res.data.success) {
        setImportResult(res.data);
        setShowImportLogs(true);
        // Refresh sources list & stats
        await fetchSources();
        const statsRes = await api.get('/admin/stats');
        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Gagal menjalankan import loker otomatis.');
    } finally {
      setImporting(false);
    }
  };

  const handleOpenAddSourceModal = () => {
    setEditingSourceId(null);
    setSourceForm({
      name: '',
      url: '',
      category: 'Portal Perusahaan',
      description: '',
      isActive: true,
    });
    setFormError('');
    setShowSourceModal(true);
  };

  const handleOpenEditSourceModal = (source) => {
    setEditingSourceId(source.id);
    setSourceForm({
      name: source.name || '',
      url: source.url || '',
      category: source.category || 'Portal Perusahaan',
      description: source.description || '',
      isActive: source.isActive !== false,
    });
    setFormError('');
    setShowSourceModal(true);
  };

  const handleSaveSource = async (e) => {
    e.preventDefault();
    if (!sourceForm.name.trim() || !sourceForm.url.trim()) {
      setFormError('Nama sumber dan URL target wajib diisi.');
      return;
    }

    try {
      if (editingSourceId) {
        await api.put(`/admin/sources/${editingSourceId}`, sourceForm);
      } else {
        await api.post('/admin/sources', sourceForm);
      }
      setShowSourceModal(false);
      await fetchSources();
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Gagal menyimpan sumber link ke database.');
    }
  };

  const handleToggleSourceActive = async (source) => {
    try {
      await api.put(`/admin/sources/${source.id}`, {
        isActive: !source.isActive,
      });
      await fetchSources();
    } catch (err) {
      console.error(err);
      alert('Gagal mengubah status aktif sumber link.');
    }
  };

  const handleDeleteSource = async (source) => {
    if (!window.confirm(`Yakin ingin menghapus sumber "${source.name}" (${source.url}) dari database?`)) {
      return;
    }
    try {
      await api.delete(`/admin/sources/${source.id}`);
      await fetchSources();
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus sumber link.');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/toggle-status`);
      if (res.data.success) {
        setUsersList(
          usersList.map((u) => (u.id === userId ? { ...u, status: res.data.user.status } : u))
        );
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengubah status akun pengguna.');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Hapus postingan ini dari beranda publik?')) return;
    try {
      const res = await api.delete(`/posts/${postId}`);
      if (res.data.success) {
        setPostsList(postsList.filter((p) => p.id !== postId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = usersList.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(searchUser.toLowerCase()) || u.email.toLowerCase().includes(searchUser.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Admin Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Superadmin System Control Panel</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Dashboard Pengelola Subang Job Space
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Kelola data link sumber loker ke database, jalankan sinkronisasi import otomatis kapan saja, pantau pengguna, dan publikasikan lowongan kerja terverifikasi.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleRunAutoImport}
            disabled={importing}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
            title="Jalankan skrip import lowongan otomatis dari seluruh link sumber aktif di database"
          >
            {importing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengimpor Data Loker...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 text-orange-300" />
                <span>Import Loker Otomatis</span>
              </>
            )}
          </button>

          <button
            onClick={() => setActivePage('create-job')}
            className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pasang Loker Manual</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 text-xs font-bold mb-1">
              <Users className="w-4 h-4" /> Pencari Kerja
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.totalUsers}</div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Pendaftar akun pelamar</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 text-xs font-bold mb-1">
              <Building className="w-4 h-4" /> Perusahaan
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.totalCompanies}</div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Pabrik & Industri Subang</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 text-xs font-bold mb-1">
              <Briefcase className="w-4 h-4" /> Total Lowongan
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.totalJobs}</div>
            <p className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold mt-1">{stats.totalActiveJobs} Loker Aktif</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 text-xs font-bold mb-1">
              <FileText className="w-4 h-4" /> Lamaran Masuk
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.totalApplications}</div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Total berkas terkirim</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-bold mb-1">
              <MessageSquare className="w-4 h-4" /> Postingan Feed
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.totalPosts}</div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Open To Work & Info</p>
          </div>
        </div>
      )}

      {/* Tabs Selector */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('import-loker')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'import-loker'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-800'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Kelola Sumber Link & Import Loker ({sourcesList.length} Link)</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'users'
              ? 'bg-teal-700 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Manajemen Pengguna ({usersList.length})
        </button>

        <button
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'posts'
              ? 'bg-teal-700 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Moderasi Beranda ({postsList.length})
        </button>
      </div>

      {/* TAB 1: KELOLA SUMBER LINK & IMPORT LOKER OTOMATIS */}
      {activeTab === 'import-loker' && (
        <div className="space-y-6">
          {/* Main Card: Action & Info */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 transition-colors">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-orange-50 dark:bg-orange-950/70 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sistem Import Loker Dinamis Berbasis Database</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  Kelola Link Sumber & Eksekusi Import Loker
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                  Daftar link di bawah ini tersimpan langsung di database. Anda bebas menambah link website baru, mengubah link, atau menonaktifkan sumber yang tidak ingin diambil. Skrip <strong>importLoker.js</strong> akan otomatis mengeksekusi semua link sumber yang berstatus <strong>Aktif</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
                <button
                  onClick={handleResetDefaultSources}
                  disabled={loadingSources}
                  className="py-3 px-4 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 dark:hover:bg-teal-900/60 border border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300 rounded-2xl font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                  title="Muat ulang 4 link sumber default resmi ke database"
                >
                  <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Muat 4 Sumber Default</span>
                </button>

                <button
                  onClick={handleOpenAddSourceModal}
                  className="py-3 px-5 bg-teal-600 hover:bg-teal-500 text-white rounded-2xl font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>+ Tambah Link Sumber Baru</span>
                </button>

                <button
                  onClick={handleRunAutoImport}
                  disabled={importing}
                  className="py-3 px-6 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 disabled:opacity-60 text-white rounded-2xl font-extrabold text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {importing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Sedang Menyinkronkan...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 text-white" />
                      <span>Jalankan Import Sekarang</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Results Banner if imported */}
            {importResult && (
              <div className="my-6 pt-2 space-y-4">
                <div className="bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black shrink-0">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-teal-950 dark:text-teal-200">
                        {importResult.message}
                      </h4>
                      <p className="text-xs text-teal-700 dark:text-teal-400 mt-0.5">
                        Waktu Eksekusi: <span className="font-semibold">{importResult.executionTime}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => setShowImportLogs(!showImportLogs)}
                      className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300 text-xs font-bold rounded-xl flex items-center gap-1.5"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>{showImportLogs ? 'Tutup Log' : 'Lihat Log Console'}</span>
                      {showImportLogs ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={() => setActivePage('jobs')}
                      className="px-3.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl flex items-center gap-1"
                    >
                      <span>Buka Loker</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Console Terminal Logs Output */}
                {showImportLogs && importResult.logs && (
                  <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 text-slate-200 font-mono text-[11px] overflow-x-auto max-h-72 space-y-1 shadow-inner">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-teal-400" /> Output Eksekusi importLoker.js:
                      </span>
                      <span className="text-[10px]">{importResult.totalCount} lowongan diproses</span>
                    </div>
                    {importResult.logs.map((log, index) => (
                      <div key={index} className="leading-relaxed">
                        {log}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Table of Database Stored Import Sources */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Link className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>Daftar Link Target Sumber Loker di Database</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Hanya link berstatus <strong>Aktif</strong> yang akan diproses oleh skrip import.
                  </p>
                </div>
                <button
                  onClick={fetchSources}
                  className="p-2 text-slate-500 hover:text-teal-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Segarkan data dari database"
                >
                  <RotateCcw className={`w-4 h-4 ${loadingSources ? 'animate-spin text-teal-600' : ''}`} />
                </button>
              </div>

              {loadingSources ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-teal-600" />
                  Memuat daftar link dari database...
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase text-[10px] font-bold">
                        <th className="py-3 px-4">Nama Sumber / Entitas</th>
                        <th className="py-3 px-4">URL Link Target</th>
                        <th className="py-3 px-4">Kategori</th>
                        <th className="py-3 px-4 text-center">Status Import</th>
                        <th className="py-3 px-4">Terakhir Diimport</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                      {sourcesList.length > 0 ? (
                        sourcesList.map((src) => (
                          <tr key={src.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">{src.name}</span>
                              {src.description && (
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1">
                                  {src.description}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <a
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[11px] text-teal-700 dark:text-teal-400 hover:underline max-w-xs truncate"
                                title={src.url}
                              >
                                <span>{src.url}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                src.category === 'Portal Perusahaan'
                                  ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                                  : src.category === 'Media Sosial'
                                  ? 'bg-pink-50 dark:bg-pink-950/70 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800'
                                  : 'bg-orange-50 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800'
                              }`}>
                                {src.category}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                onClick={() => handleToggleSourceActive(src)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all flex items-center justify-center gap-1 mx-auto cursor-pointer ${
                                  src.isActive
                                    ? 'bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 hover:bg-teal-200'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300'
                                }`}
                                title={src.isActive ? 'Klik untuk menonaktifkan sumber ini' : 'Klik untuk mengaktifkan sumber ini'}
                              >
                                <Power className={`w-3 h-3 ${src.isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                                <span>{src.isActive ? 'Aktif' : 'Nonaktif'}</span>
                              </button>
                            </td>
                            <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                              {src.lastSyncAt ? (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
                                  <span>{new Date(src.lastSyncAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} WIB</span>
                                </span>
                              ) : (
                                <span className="text-slate-400">Belum disinkronkan</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenEditSourceModal(src)}
                                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                                  title="Edit Link Sumber"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSource(src)}
                                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                                  title="Hapus Link Sumber dari Database"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="py-12 px-4 text-center">
                            <div className="max-w-md mx-auto space-y-4">
                              <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto shadow-sm">
                                <Link className="w-6 h-6" />
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                  Belum Ada Sumber Link Tersimpan di Database
                                </h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                  Database belum mendeteksi link sumber aktif. Klik tombol di bawah untuk langsung memasukkan <strong>4 Link Sumber Resmi Subang</strong> (PT TKG Taekwang, Portal Loker Subang, Instagram, dan Facebook).
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <button
                                  onClick={handleResetDefaultSources}
                                  disabled={loadingSources}
                                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
                                >
                                  <Sparkles className="w-4 h-4" />
                                  <span>+ Masukkan 4 Link Sumber Resmi ke Database</span>
                                </button>
                                <button
                                  onClick={handleOpenAddSourceModal}
                                  className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>Tambah Manual</span>
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Users Management */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 transition-colors">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari user berdasarkan nama atau email..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Filter Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
              >
                <option value="all">Semua Role</option>
                <option value="user">Pencari Kerja (User)</option>
                <option value="company">Perusahaan</option>
                <option value="superadmin">Superadmin</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase text-[10px] font-bold">
                  <th className="py-3 px-4">Nama / Entitas</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Lokasi</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {u.name}
                      {u.companyProfile && (
                        <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-normal">
                          {u.companyProfile.companyName}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === 'superadmin'
                          ? 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300'
                          : u.role === 'company'
                          ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300'
                          : 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                      }`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{u.location || 'Subang'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.status === 'active'
                          ? 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                          : 'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300'
                      }`}>
                        {u.status === 'active' ? 'Aktif' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.role !== 'superadmin' && (
                        <button
                          onClick={() => handleToggleUserStatus(u.id)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            u.status === 'active'
                              ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-300 hover:bg-red-100'
                              : 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 hover:bg-teal-100'
                          }`}
                        >
                          {u.status === 'active' ? 'Ban / Bekukan' : 'Aktifkan Kembali'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Feed Moderation */}
      {activeTab === 'posts' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4 transition-colors">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Daftar Seluruh Postingan di Beranda
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {postsList.map((post) => (
              <div key={post.id} className="py-4 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{post.author?.name}</span>
                    <span className="text-[10px] text-slate-400">({post.author?.role})</span>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-semibold text-slate-600 dark:text-slate-300">
                      {post.postType}
                    </span>
                  </div>
                  {post.title && <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 mb-0.5">{post.title}</h4>}
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{post.content}</p>
                </div>
                <button
                  onClick={() => handleDeletePost(post.id)}
                  className="px-3 py-1.5 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-300 text-xs font-bold rounded-lg shrink-0 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus Post
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: Tambah / Edit Link Sumber Loker */}
      {showSourceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Globe className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  {editingSourceId ? 'Edit Link Sumber Loker' : 'Tambah Link Sumber Baru'}
                </h3>
              </div>
              <button
                onClick={() => setShowSourceModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSource} className="space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-xl">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Sumber / Perusahaan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: PT Dahana (Persero) atau Disnaker Subang"
                  value={sourceForm.name}
                  onChange={(e) => setSourceForm({ ...sourceForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  URL Link Lengkap Website <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={sourceForm.url}
                  onChange={(e) => setSourceForm({ ...sourceForm, url: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Kategori Sumber
                </label>
                <select
                  value={sourceForm.category}
                  onChange={(e) => setSourceForm({ ...sourceForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  <option value="Portal Perusahaan">Portal Perusahaan / Pabrik</option>
                  <option value="Portal Loker">Portal Loker / Job Board</option>
                  <option value="Media Sosial">Media Sosial (Instagram / FB / Telegram)</option>
                  <option value="Instansi Pemerintah">Instansi Pemerintah / BUMN</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Deskripsi / Catatan Tambahan (Opsional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Catatan mengenai loker dari website ini..."
                  value={sourceForm.description}
                  onChange={(e) => setSourceForm({ ...sourceForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-teal-500"
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="sourceIsActive"
                  checked={sourceForm.isActive}
                  onChange={(e) => setSourceForm({ ...sourceForm, isActive: e.target.checked })}
                  className="w-4 h-4 text-teal-600 rounded-sm"
                />
                <label htmlFor="sourceIsActive" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Aktifkan sumber ini untuk dieksekusi oleh importLoker.js
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSourceModal(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
                >
                  {editingSourceId ? 'Simpan Perubahan' : 'Tambahkan ke Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
