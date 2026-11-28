import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  CheckCircle, 
  User, 
  Building, 
  ArrowRight, 
  Loader2, 
  Filter,
  X
} from 'lucide-react';
import api from '../../services/api';
import UserProfileViewModal from '../../components/UserProfileViewModal';

const UserSearch = ({ setActivePage, setSelectedJob }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [openToWorkOnly, setOpenToWorkOnly] = useState(false);
  const [role, setRole] = useState('user'); // 'all' | 'user' | 'company'
  const [location, setLocation] = useState('Semua Lokasi');
  const [selectedUserId, setSelectedUserId] = useState(null);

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

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (role && role !== 'all') params.append('role', role);
      if (openToWorkOnly) params.append('openToWork', 'true');
      if (location && location !== 'Semua Lokasi') params.append('location', location);

      const res = await api.get(`/users?${params.toString()}`);
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [openToWorkOnly, role, location]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Cari Talenta & Pengguna Subang
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Temukan pencari kerja potensial yang berdomisili di Subang, talenta berkualifikasi #OpenToWork, serta akun perusahaan rekanan.
        </p>
      </div>

      {/* Search & Filter Box */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 sm:p-5 mb-8 space-y-4 transition-colors">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, profesi (contoh: Operator, Web Dev, Admin, Teknisi), atau keahlian..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-24 py-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-teal-500 dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-700 transition-all font-medium"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
          >
            Cari
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {/* Open to Work Toggle */}
            <button
              type="button"
              onClick={() => setOpenToWorkOnly(!openToWorkOnly)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 border ${
                openToWorkOnly
                  ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Hanya yang #OpenToWork</span>
            </button>

            {/* Role Filter */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  role === 'user' ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Pencari Kerja
              </button>
              <button
                type="button"
                onClick={() => setRole('company')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  role === 'company' ? 'bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-400 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Perusahaan
              </button>
              <button
                type="button"
                onClick={() => setRole('all')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  role === 'all' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Semua
              </button>
            </div>

            {/* Location Select */}
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:border-teal-500 text-slate-900 dark:text-white"
            >
              {districts.map((d) => (
                <option key={d} value={d} className="dark:bg-slate-900">{d}</option>
              ))}
            </select>
          </div>

          <span className="text-slate-400 dark:text-slate-500 font-medium">
            Ditemukan {users.length} pengguna
          </span>
        </div>
      </div>

      {/* Users Grid */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-16 text-center">
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Mencari talenta di Subang Job Space...</p>
        </div>
      ) : users.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {users.map((u) => (
            <div
              key={u.id}
              onClick={() => setSelectedUserId(u.id)}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500 p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">

                  <div className="flex items-center gap-3">
                    {u.avatar ? (
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-base shrink-0">
                        {u.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-1">
                        {u.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {u.headline || (u.role === 'company' ? 'Perusahaan Subang' : 'Pencari Kerja')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Open to Work Badge */}
                <div className="flex items-center gap-2 mb-3">
                  {u.isOpenToWork ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                      <Sparkles className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                      <span>#OpenToWork Subang</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      <CheckCircle className="w-3 h-3 text-slate-400" />
                      <span>Sudah Bekerja</span>
                    </span>
                  )}

                  <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                    <span>{u.location || 'Subang'}</span>
                  </span>
                </div>

                {/* Bio snippet */}
                {u.bio && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-4 leading-relaxed bg-slate-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    {u.bio}
                  </p>
                )}
              </div>

              {/* Action Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs mt-auto">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 capitalize">
                  Peran: {u.role === 'company' ? 'Perusahaan' : 'Pencari Kerja'}
                </span>
                <span className="font-bold text-teal-700 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                  <span>Lihat Profil</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-16 text-center space-y-2">
          <User className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">Tidak ada pengguna yang cocok</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">

            Coba ganti kata kunci pencarian atau matikan filter #OpenToWork untuk melihat profil pengguna lainnya.
          </p>
        </div>
      )}

      {/* User Profile View Modal */}
      {selectedUserId && (
        <UserProfileViewModal
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
          onViewJob={(job) => {
            if (setSelectedJob) setSelectedJob(job);
            setActivePage('job-detail');
          }}
        />
      )}
    </div>
  );
};

export default UserSearch;

