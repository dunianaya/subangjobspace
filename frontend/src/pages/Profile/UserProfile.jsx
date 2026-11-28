import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  User, 
  Sparkles, 
  MapPin, 
  Phone, 
  Mail, 
  FileText, 
  Edit3, 
  Save, 
  CheckCircle,
  Loader2
} from 'lucide-react';
import api from '../../services/api';

const UserProfile = ({ setActivePage }) => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || 'Subang Kota, Subang');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isOpenToWork, setIsOpenToWork] = useState(Boolean(user?.isOpenToWork));
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const res = await api.put('/auth/profile', {
        name,
        headline,
        bio,
        location,
        phone,
        avatar,
        isOpenToWork,
      });

      if (res.data.success) {
        updateUser(res.data.user);
        setEditing(false);
        setMsg('Profil berhasil diperbarui!');
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  const parsedResume = user?.resumeData ? JSON.parse(user.resumeData) : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden mb-8">
        {/* Banner Top */}
        <div className="h-32 bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 relative">
          {isOpenToWork && (
            <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md border border-white/40 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-orange-400" />
              <span>#OpenToWork Subang</span>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 relative pt-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-6">
            <div className="flex items-end gap-4">
              {avatar ? (
                <img
                  src={avatar}
                  alt={user?.name}
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md bg-white shrink-0"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-teal-600 text-white border-4 border-white shadow-md flex items-center justify-center font-bold text-2xl shrink-0">
                  {user?.name?.charAt(0)}
                </div>
              )}
              <div className="mb-1">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                  {user?.name}
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-orange-600">
                  {user?.headline || 'Pencari Kerja Aktif di Subang'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className="px-4 py-2 border border-slate-200 hover:border-teal-400 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editing ? 'Tutup Edit' : 'Edit Profil'}</span>
            </button>
          </div>

          {msg && (
            <div className="mb-4 p-3 bg-teal-50 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold">
              {msg}
            </div>
          )}

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4 pt-4 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Headline Profesional</label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp / HP</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Domisili Kecamatan</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL Avatar / Foto Profil</label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bio Singkat</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl leading-relaxed"
                />
              </div>

              <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-teal-900">
                  <input
                    type="checkbox"
                    checked={isOpenToWork}
                    onChange={(e) => setIsOpenToWork(e.target.checked)}
                    className="rounded-sm text-teal-600"
                  />
                  <span>Tampilkan Lencana #OpenToWork (Pencari Kerja Aktif) di Profil & Beranda</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-teal-600" /> {user?.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-teal-600" /> {user?.phone || 'Belum diisi'}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-600" /> {user?.location || 'Subang'}
                </span>
              </div>

              {user?.bio && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  {user.bio}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* CV Snapshot Widget */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">CV ATS yang Tersimpan di Sistem</h3>
              <p className="text-xs text-slate-500">CV ini digunakan otomatis saat Anda menekan tombol 1-Click Apply</p>
            </div>
          </div>
          <button
            onClick={() => setActivePage('cv-generator')}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
          >
            Buka CV Generator
          </button>
        </div>

        {parsedResume ? (
          <div className="space-y-4 text-xs text-slate-700">
            <div>
              <span className="font-bold text-slate-800 block text-xs mb-1">Keahlian Utama:</span>
              <div className="flex flex-wrap gap-1.5">
                {(Array.isArray(parsedResume.skills) ? parsedResume.skills : (parsedResume.skills || '').split(',')).map((s, idx) => (
                  <span key={idx} className="bg-teal-50 text-teal-800 px-2.5 py-1 rounded-md font-semibold border border-teal-200">
                    {s.trim()}
                  </span>
                ))}
              </div>
            </div>

            {parsedResume.experiences?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800 block text-xs mb-1">Pengalaman Terakhir:</span>
                <p className="text-slate-600">
                  <strong>{parsedResume.experiences[0].role}</strong> di {parsedResume.experiences[0].company} ({parsedResume.experiences[0].period})
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-400 text-xs space-y-2">
            <p>Anda belum menyimpan CV ATS ke sistem.</p>
            <button
              onClick={() => setActivePage('cv-generator')}
              className="text-teal-700 font-bold hover:underline"
            >
              Buat CV ATS Sekarang (Gratis) →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;

