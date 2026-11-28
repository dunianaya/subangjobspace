import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Building, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Users, 
  Edit3, 
  Save, 
  CheckCircle,
  Loader2,
  Briefcase
} from 'lucide-react';
import api from '../../services/api';

const CompanyProfile = ({ setActivePage, setSelectedJob }) => {
  const { user, updateUser } = useAuth();
  const company = user?.companyProfile || {};
  const [editing, setEditing] = useState(false);
  const [companyName, setCompanyName] = useState(company.companyName || user?.name || '');
  const [industry, setIndustry] = useState(company.industry || 'Manufaktur & Industri');
  const [district, setDistrict] = useState(company.district || 'Kalijati');
  const [address, setAddress] = useState(company.address || '');
  const [website, setWebsite] = useState(company.website || '');
  const [phone, setPhone] = useState(company.phone || '');
  const [email, setEmail] = useState(company.email || user?.email || '');
  const [description, setDescription] = useState(company.description || '');
  const [employeeCount, setEmployeeCount] = useState(company.employeeCount || '50-500 Karyawan');
  const [logo, setLogo] = useState(company.logo || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await api.get('/jobs/company/my-jobs');
        if (res.data.success) {
          setJobs(res.data.jobs);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadJobs();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const res = await api.put('/auth/company-profile', {
        companyName,
        industry,
        district,
        address,
        website,
        phone,
        email,
        description,
        employeeCount,
        logo,
      });

      if (res.data.success) {
        const updated = { ...user, companyProfile: res.data.company };
        updateUser(updated);
        setEditing(false);
        setMsg('Profil perusahaan berhasil diperbarui!');
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan profil perusahaan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden mb-8">
        <div className="h-36 bg-gradient-to-r from-orange-600 via-amber-600 to-teal-800 relative"></div>

        <div className="p-6 sm:p-8 relative pt-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 mb-6">
            <div className="flex items-end gap-4">
              {company.logo || logo ? (
                <img
                  src={company.logo || logo}
                  alt={companyName}
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md bg-white shrink-0"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-orange-500 text-white border-4 border-white shadow-md flex items-center justify-center font-bold text-2xl shrink-0">
                  <Building className="w-10 h-10" />
                </div>
              )}
              <div className="mb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                    {companyName}
                  </h1>
                  <CheckCircle className="w-4 h-4 text-teal-600" title="Terverifikasi" />
                </div>
                <p className="text-xs sm:text-sm font-semibold text-teal-700">
                  {industry} • 📍 {district}, Subang
                </p>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className="px-4 py-2 border border-slate-200 hover:border-orange-400 bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editing ? 'Tutup Edit' : 'Edit Profil Perusahaan'}</span>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Perusahaan / Pabrik</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sektor Industri</label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kecamatan Subang</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jumlah Karyawan</label>
                  <input
                    type="text"
                    value={employeeCount}
                    onChange={(e) => setEmployeeCount(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL Logo Perusahaan</label>
                  <input
                    type="text"
                    value={logo}
                    onChange={(e) => setLogo(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. Telp Perusahaan</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Rekrutmen</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Website Resmi</label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Lengkap Pabrik / Kantor</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tentang Perusahaan</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl leading-relaxed"
                />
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
                  className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs flex items-center gap-1.5"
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
                  <Mail className="w-3.5 h-3.5 text-teal-600" /> {email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-teal-600" /> {phone || 'Belum diisi'}
                </span>
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-teal-600" /> {website || 'Website resmi'}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-teal-600" /> {employeeCount}
                </span>
              </div>

              {description && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  {description}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Active Jobs by this Company */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <h3 className="font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-teal-600" />
          <span>Lowongan Aktif dari {companyName} ({jobs.length})</span>
        </h3>

        {jobs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                onClick={() => {
                  if (setSelectedJob) setSelectedJob(job);
                  setActivePage('job-detail');
                }}
                className="p-4 rounded-2xl border border-slate-200 hover:border-teal-500 cursor-pointer transition-all hover:bg-teal-50/20"
              >
                <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{job.title}</h4>
                <p className="text-xs text-slate-500 mt-1">📍 {job.district} • {job.jobType}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">Belum ada lowongan aktif yang dipasang.</p>
        )}
      </div>
    </div>
  );
};

export default CompanyProfile;

