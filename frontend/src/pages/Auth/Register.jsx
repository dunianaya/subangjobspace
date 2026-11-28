import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Building, User, Lock, Mail, Phone, MapPin, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const Register = ({ setActivePage }) => {
  const { register } = useAuth();
  const [role, setRole] = useState('user'); // 'user' | 'company'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Subang Kota');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Manufaktur & Industri');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const districts = [
    'Subang Kota', 'Kalijati', 'Cibogo', 'Pagaden', 'Jalancagak', 
    'Cipeundeuy', 'Purwadadi', 'Pamanukan', 'Dawuan', 'Ciater'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      await register({
        role,
        name,
        email,
        password,
        phone,
        district,
        companyName: role === 'company' ? (companyName || name) : undefined,
        industry: role === 'company' ? industry : undefined,
      });

      setActivePage('feed');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Registrasi gagal. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-8 text-white text-center">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Daftar Akun Baru</h2>
          <p className="text-xs text-teal-200 mt-1">
            Bergabung dengan ekosistem tenaga kerja dan industri terdepan Kabupaten Subang
          </p>
        </div>

        <div className="p-8 space-y-6">
          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Role Choice */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 text-center">
              Daftar Sebagai Apa?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center text-center gap-1.5 ${
                  role === 'user'
                    ? 'border-teal-600 bg-teal-50 text-teal-900 shadow-xs'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  role === 'user' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-xs block">Pencari Kerja</span>
                  <span className="text-[10px] text-slate-500">Cari lowongan & buat CV ATS</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('company')}
                className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center text-center gap-1.5 ${
                  role === 'company'
                    ? 'border-orange-500 bg-orange-50 text-orange-900 shadow-xs'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  role === 'company' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-xs block">Perusahaan / Pabrik</span>
                  <span className="text-[10px] text-slate-500">Pasang loker & kelola pelamar</span>
                </div>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {role === 'company' ? 'Nama Kontak HRD / PIC' : 'Nama Lengkap'}
                </label>
                <input
                  type="text"
                  placeholder={role === 'company' ? 'Bpk/Ibu HRD' : 'Nama Lengkap'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Email</label>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
                />
              </div>
            </div>

            {/* Company extra fields */}
            {role === 'company' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-orange-50/50 rounded-2xl border border-orange-200/80">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Perusahaan / Pabrik</label>
                  <input
                    type="text"
                    placeholder="Contoh: PT Subang JobSpace"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required={role === 'company'}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sektor Usaha / Industri</label>
                  <input
                    type="text"
                    placeholder="Contoh: Manufaktur Sepatu / Tekstil"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:border-orange-500"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp / HP</label>
                <input
                  type="text"
                  placeholder="0812-xxxx-xxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kecamatan Subang</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500 bg-white"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi (Password)</label>
              <input
                type="password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-teal-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 ${
                role === 'company' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Mendaftarkan Akun...
                </>
              ) : (
                <>
                  <span>Selesaikan Pendaftaran</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Sudah memiliki akun?{' '}
            <button
              onClick={() => setActivePage('login')}
              className="text-teal-700 font-bold hover:underline"
            >
              Masuk di Sini
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

