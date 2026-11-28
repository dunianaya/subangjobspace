import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Sparkles, Briefcase, MessageSquare, Send, Loader2 } from 'lucide-react';
import api from '../services/api';

const CreatePostModal = ({ onClose, onSuccess, availableJobs = [] }) => {
  const { user, isUser, isCompany, isAdmin } = useAuth();
  const [postType, setPostType] = useState(isUser ? 'open_to_work' : 'job_announcement');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState(isUser ? 'OpenToWork, Subang, SiapKerja' : 'LokerSubang, InfoKerja');
  const [linkedJobId, setLinkedJobId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMsg('Konten postingan tidak boleh kosong.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.post('/posts', {
        postType,
        title: title.trim() || null,
        content: content.trim(),
        tags: tags.trim() || null,
        linkedJobId: linkedJobId ? parseInt(linkedJobId, 10) : null,
      });

      if (res.data.success) {
        if (onSuccess) onSuccess(res.data.post);
        onClose();
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Gagal membagikan postingan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-orange-400" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Buat Postingan Baru</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mx-5 mt-4 p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Post Type Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Tipe Postingan</label>
            <div className="grid grid-cols-3 gap-2">
              {isUser && (
                <button
                  type="button"
                  onClick={() => setPostType('open_to_work')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                    postType === 'open_to_work'
                      ? 'bg-teal-50 border-teal-500 text-teal-800 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  <span>Open To Work</span>
                </button>
              )}

              {(isCompany || isAdmin) && (
                <button
                  type="button"
                  onClick={() => setPostType('job_announcement')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                    postType === 'job_announcement'
                      ? 'bg-orange-50 border-orange-500 text-orange-800 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Briefcase className="w-4 h-4 text-teal-600" />
                  <span>Info Lowongan</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPostType('general')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                  postType === 'general'
                    ? 'bg-teal-50 border-teal-500 text-teal-800 shadow-xs'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <MessageSquare className="w-4 h-4 text-teal-600" />
                <span>Diskusi & Tips</span>
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul / Headline Singkat (Opsional)
            </label>
            <input
              type="text"
              placeholder={postType === 'open_to_work' ? 'Contoh: Siap Bekerja sebagai Operator / Admin di Subang' : 'Judul postingan...'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:border-teal-500"
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Isi Postingan <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder={
                postType === 'open_to_work'
                  ? 'Ceritakan keahlian Anda, pengalaman, jurusan kelulusan, dan kesiapan Anda bekerja di wilayah Subang...'
                  : 'Tuliskan informasi penting, pengumuman lowongan, atau panduan kerja...'
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:border-teal-500 leading-relaxed"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tags / Kata Kunci (Pisahkan dengan koma)
            </label>
            <input
              type="text"
              placeholder="Contoh: Kalijati, Operator, SMK, SiapKerja"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:border-teal-500"
            />
          </div>

          {/* Link Job if Company / Admin */}
          {(isCompany || isAdmin) && availableJobs.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tautkan Lowongan Pekerjaan (Opsional)
              </label>
              <select
                value={linkedJobId}
                onChange={(e) => setLinkedJobId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:border-teal-500 bg-white"
              >
                <option value="">-- Pilih Lowongan untuk Dilampirkan --</option>
                {availableJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.district || 'Subang'})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Membagikan...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" /> Bagikan ke Beranda
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;

