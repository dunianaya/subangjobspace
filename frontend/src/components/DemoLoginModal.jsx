import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Building2, User, Sparkles, X, ArrowRight, Loader2 } from 'lucide-react';

const DemoLoginModal = ({ onClose, onSuccess }) => {
  const { login } = useAuth();
  const [loadingRole, setLoadingRole] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const demoAccounts = [
    {
      role: 'superadmin',
      title: 'Superadmin (Platform)',
      email: 'admin@subangjobspace.com',
      password: 'password123',
      icon: ShieldCheck,
      color: 'from-purple-600 to-indigo-700',
      badge: 'Kontrol Penuh Sistem',
      desc: 'Kelola data pengguna, ban/suspend akun nakal, moderasi feed, dan posting lowongan atas nama portal resmi.',
    },
    {
      role: 'company',
      title: 'Perusahaan (PT Subang JobSpace)',
      email: 'subangjobspace@gmail.com',
      password: 'password123',
      icon: Building2,
      color: 'from-orange-500 to-amber-600',
      badge: 'Pemberi Kerja',
      desc: 'Pasang lowongan baru, tinjau CV pelamar masuk, ubah status lamaran (Review/Interview/Terima), dan update profil pabrik.',
    },
    {
      role: 'user',
      title: 'Pencari Kerja (Budi Santoso)',
      email: 'pencari.kerja@gmail.com',
      password: 'password123',
      icon: User,
      color: 'from-teal-600 to-teal-800',
      badge: 'Pelamar Kerja',
      desc: 'Buat postingan Open To Work di Feed, generate CV ATS ke format PDF, dan lamar loker pabrik dengan 1-Klik Apply.',
    },
  ];

  const handleDemoSelect = async (account) => {
    setLoadingRole(account.role);
    setErrorMsg('');
    try {
      await login(account.email, account.password);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Gagal login dengan akun demo.');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-400/40 flex items-center justify-center text-orange-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Pilih Akun Demo (1-Click Login)</h3>
              <p className="text-xs text-teal-200">Coba seluruh fitur Subang Job Space sesuai hak akses</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-teal-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 mx-4 mt-4 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs rounded-lg border border-red-200 dark:border-red-800">
            {errorMsg}
          </div>
        )}

        {/* Demo Cards */}
        <div className="p-5 space-y-3">
          {demoAccounts.map((acc) => {
            const Icon = acc.icon;
            const isLoading = loadingRole === acc.role;

            return (
              <div
                key={acc.role}
                onClick={() => !isLoading && handleDemoSelect(acc)}
                className="group relative p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-400 bg-white dark:bg-slate-850 hover:bg-teal-50/30 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-xs hover:shadow-md flex items-start gap-4"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${acc.color} text-white flex items-center justify-center shrink-0 shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                      {acc.title}
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {acc.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
                    {acc.desc}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                    <span>Email: <strong className="text-slate-600 dark:text-slate-300">{acc.email}</strong></span>
                    <span className="flex items-center gap-1 font-bold text-teal-700 dark:text-teal-400 group-hover:translate-x-1 transition-transform">
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Masuk...
                        </>
                      ) : (
                        <>
                          Masuk Sebagai {acc.role === 'superadmin' ? 'Admin' : acc.role === 'company' ? 'HRD' : 'Pelamar'} <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Semua akun memiliki password default: <code className="font-mono text-teal-700 dark:text-teal-400 font-bold">password123</code></span>
          <button
            onClick={onClose}
            className="text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white font-medium"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoLoginModal;

