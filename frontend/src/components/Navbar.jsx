import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Briefcase, 
  User, 
  FileText, 
  Home, 
  PlusCircle, 
  ShieldCheck, 
  LogOut, 
  Building2, 
  Sparkles,
  Menu,
  X,
  Layers,
  Search,
  ChevronDown,
  ExternalLink,
  Sun,
  Moon
} from 'lucide-react';
import DemoLoginModal from './DemoLoginModal';

const Navbar = ({ activePage, setActivePage }) => {
  const { user, logout, isUser, isCompany, isAdmin, isAuthenticated } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navigate = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Minimalist Logo */}
            <div 
              onClick={() => navigate('feed')} 
              className="flex items-center gap-2.5 cursor-pointer select-none group shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-600 dark:bg-teal-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-all">
                <Briefcase className="w-4 h-4 text-orange-400 stroke-[2.5]" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  Subang <span className="text-teal-700 dark:text-teal-400">Job Space</span>
                </span>
              </div>
            </div>

            {/* Minimalist Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => navigate('feed')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activePage === 'feed'
                    ? 'text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                }`}
              >
                Beranda
              </button>

              <button
                onClick={() => navigate('jobs')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activePage === 'jobs' || activePage === 'job-detail'
                    ? 'text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                }`}
              >
                Lowongan
              </button>

              {/* Fitur Cari User / Talenta */}
              <button
                onClick={() => navigate('users')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activePage === 'users'
                    ? 'text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Cari Talenta</span>
              </button>

              <button
                onClick={() => navigate('cv-generator')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activePage === 'cv-generator'
                    ? 'text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                <span>Buat CV</span>
              </button>

              {/* Quick link for company */}
              {(isCompany || isAdmin) && (
                <button
                  onClick={() => navigate('create-job')}
                  className="ml-2 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white transition-all shadow-xs"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Pasang Loker</span>
                </button>
              )}

              {/* Quick direct link for admin */}
              {isAdmin && (
                <button
                  onClick={() => navigate('admin-dashboard')}
                  className={`ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activePage === 'admin-dashboard'
                      ? 'bg-slate-900 text-white dark:bg-teal-700 shadow-xs'
                      : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title="Masuk ke Admin Control Panel & Import Loker"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>Admin Panel</span>
                </button>
              )}
            </nav>

            {/* Right Side Minimalist Controls */}
            <div className="hidden md:flex items-center gap-2">
              {/* Dark Mode Toggle Button */}
              <button
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 transition-all"
                title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400 transition-transform rotate-0 scale-100 hover:rotate-45" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700 transition-transform rotate-0 scale-100 hover:-rotate-12" />
                )}
              </button>

              {/* Quick Demo Switcher Pill */}
              <button
                onClick={() => setShowDemoModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 dark:hover:bg-orange-900/60 border border-orange-200/80 dark:border-orange-800/80 rounded-lg transition-all"
                title="Ganti akun simulasi demo"
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                <span>Demo</span>
              </button>

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1 pl-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 bg-slate-50 dark:bg-slate-800 transition-all"
                  >
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[110px] truncate">
                      {user.name}
                    </span>
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-teal-500" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                        {user.name.charAt(0)}
                      </div>
                    )}
                    <ChevronDown className="w-3 h-3 text-slate-400 pr-0.5" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div 
                      className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 py-1.5 z-50 animate-in fade-in slide-in-from-top-2"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">Masuk sebagai ({user.role})</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{user.email}</p>
                      </div>

                      {isUser && (
                        <>
                          <button
                            onClick={() => navigate('profile')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-2"
                          >
                            <User className="w-4 h-4 text-teal-600 dark:text-teal-400" /> Profil & CV Saya
                          </button>
                          <button
                            onClick={() => navigate('my-applications')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-2"
                          >
                            <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" /> Lamaran Saya
                          </button>
                        </>
                      )}

                      {isCompany && (
                        <>
                          <button
                            onClick={() => navigate('company-jobs')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-2"
                          >
                            <Briefcase className="w-4 h-4 text-teal-600 dark:text-teal-400" /> Kelola Pelamar
                          </button>
                          <button
                            onClick={() => navigate('company-profile')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-2"
                          >
                            <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" /> Profil Perusahaan
                          </button>
                        </>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => navigate('admin-dashboard')}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-800 flex items-center gap-2"
                        >
                          <ShieldCheck className="w-4 h-4 text-orange-500" /> Admin Dashboard
                        </button>
                      )}

                      <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>

                      <button
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" /> Keluar
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => navigate('login')}
                    className="px-3 py-1.5 text-xs font-bold text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    Masuk
                  </button>
                  <button
                    onClick={() => navigate('register')}
                    className="px-3.5 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs transition-colors"
                  >
                    Daftar
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Actions */}
            <div className="flex md:hidden items-center gap-1.5">
              {/* Dark mode switch mobile */}
              <button
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>

              <button
                onClick={() => setShowDemoModal(true)}
                className="p-1 px-2 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/60 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Demo
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 dark:text-slate-300 hover:text-teal-700 rounded-lg"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-4 space-y-1">
            <button
              onClick={() => navigate('feed')}
              className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg"
            >
              Beranda
            </button>
            <button
              onClick={() => navigate('jobs')}
              className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg"
            >
              Lowongan Kerja Subang
            </button>
            <button
              onClick={() => navigate('users')}
              className="w-full text-left px-3 py-2 text-xs font-bold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg"
            >
              Cari Talenta & Pengguna
            </button>
            <button
              onClick={() => navigate('cv-generator')}
              className="w-full text-left px-3 py-2 text-xs font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-800 rounded-lg"
            >
              Buat CV ATS (PDF)
            </button>

            {isCompany && (
              <button
                onClick={() => navigate('create-job')}
                className="w-full text-left px-3 py-2 text-xs font-bold text-orange-700 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-800 rounded-lg"
              >
                + Pasang Lowongan Baru
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => navigate('admin-dashboard')}
                className="w-full text-left px-3 py-2 text-xs font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-orange-500" />
                <span>Admin Panel (Kelola & Import Loker)</span>
              </button>
            )}

            <div className="border-t border-slate-100 dark:border-slate-800 pt-2">
              {isAuthenticated ? (
                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"
                >
                  Keluar ({user.name})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => navigate('login')}
                    className="py-2 text-center text-xs font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-slate-800 rounded-lg"
                  >
                    Masuk
                  </button>
                  <button
                    onClick={() => navigate('register')}
                    className="py-2 text-center text-xs font-bold text-white bg-teal-600 rounded-lg"
                  >
                    Daftar
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Demo Modal */}
      {showDemoModal && (
        <DemoLoginModal
          onClose={() => setShowDemoModal(false)}
          onSuccess={() => {
            setShowDemoModal(false);
            navigate('feed');
          }}
        />
      )}
    </>
  );
};

export default Navbar;
