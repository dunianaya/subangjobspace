import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Trash2, 
  Briefcase, 
  MapPin, 
  Sparkles, 
  Send,
  Building,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import api from '../services/api';

const PostCard = ({ post, onLike, onDelete, onViewJob }) => {
  const { user, isAdmin } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);

  const isAuthor = user?.id === post.userId;
  const canDelete = isAuthor || isAdmin;

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/posts/${post.id}/comment`, { content: newComment });
      if (res.data.success) {
        setComments([...comments, res.data.comment]);
        setNewComment('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPostTypeBadge = () => {
    if (post.postType === 'open_to_work') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-teal-50 to-orange-50 dark:from-teal-950/70 dark:to-orange-950/70 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-700 shadow-xs">
          <Sparkles className="w-3 h-3 text-orange-500 fill-orange-500" />
          <span>#OpenToWork Subang</span>
        </span>
      );
    }
    if (post.postType === 'job_announcement') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
          <Briefcase className="w-3 h-3 text-orange-600 dark:text-orange-400" />
          <span>Pengumuman Loker</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
        <span>Diskusi & Tips</span>
      </span>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-all p-5 mb-4">
      {/* Post Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          {post.author?.avatar ? (
            <img
              src={post.author.avatar}
              alt={post.author.name}
              className="w-11 h-11 rounded-full object-cover border-2 border-teal-500 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-teal-600 to-teal-800 text-white flex items-center justify-center font-bold text-sm shrink-0">
              {post.author?.name ? post.author.name.charAt(0) : 'U'}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">{post.author?.name || 'Pengguna'}</h4>
              {post.author?.role === 'company' && (
                <span className="text-[10px] bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 font-bold px-1.5 py-0.2 rounded-md">
                  Perusahaan
                </span>
              )}
              {post.author?.role === 'superadmin' && (
                <span className="text-[10px] bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 font-bold px-1.5 py-0.2 rounded-md">
                  Official
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {post.author?.headline || post.author?.companyProfile?.companyName || 'Member Subang Job Space'}
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              <span>{new Date(post.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
              {post.author?.location && (
                <span className="flex items-center gap-0.5">
                  • <MapPin className="w-2.5 h-2.5" /> {post.author.location}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {getPostTypeBadge()}
          {canDelete && (
            <button
              onClick={() => onDelete(post.id)}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
              title="Hapus Postingan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Post Title & Content */}
      {post.title && (
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 leading-snug">
          {post.title}
        </h3>
      )}
      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed mb-3">
        {post.content}
      </p>

      {/* Tags */}
      {post.tags && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.split(',').map((tag, idx) => (
            <span
              key={idx}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/70 px-2 py-0.5 rounded-md hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
            >
              #{tag.trim()}
            </span>
          ))}
        </div>
      )}

      {/* Linked Job Card Preview */}
      {post.linkedJob && (
        <div className="my-3 p-3.5 bg-gradient-to-r from-teal-50/70 to-slate-50 dark:from-slate-800/80 dark:to-slate-850 border border-teal-200/80 dark:border-teal-900/60 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold shrink-0">
              <Briefcase className="w-5 h-5 text-orange-300" />
            </div>
            <div>
              <h5 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">{post.linkedJob.title}</h5>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {post.linkedJob.companyName} • 📍 {post.linkedJob.district || 'Subang'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onViewJob && onViewJob(post.linkedJob)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>Lihat Lowongan</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Interaction Buttons */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onLike(post.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors font-medium ${
              post.hasLiked 
                ? 'text-red-600 dark:text-red-400 font-bold bg-red-50 dark:bg-red-950/50' 
                : 'hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Heart className={`w-4 h-4 ${post.hasLiked ? 'fill-red-600 text-red-600 dark:text-red-400 dark:fill-red-400' : ''}`} />
            <span>{post.likesCount || 0} Apresiasi</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:text-teal-700 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{comments.length} Komentar</span>
          </button>
        </div>

        <button
          onClick={handleShare}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg hover:text-teal-700 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium"
        >
          <Share2 className="w-4 h-4" />
          <span>{copied ? 'Tersalin!' : 'Bagikan'}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 animate-in fade-in duration-200">
          {/* Comments List */}
          {comments.length > 0 ? (
            <div className="space-y-2 mb-3">
              {comments.map((comment) => (
                <div key={comment.id} className="bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl flex items-start gap-2.5 text-xs">
                  {comment.user?.avatar ? (
                    <img
                      src={comment.user.avatar}
                      alt={comment.user.name}
                      className="w-7 h-7 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                      {comment.user?.name ? comment.user.name.charAt(0) : 'U'}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{comment.user?.name}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {new Date(comment.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1">Belum ada tanggapan. Jadilah yang pertama berkomentar!</p>
          )}

          {/* Comment Form */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Tulis tanggapan atau dukungan profesional..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:border-teal-500 dark:focus:border-teal-400 transition-all"
              />
              <button
                type="submit"
                disabled={submittingComment || !newComment.trim()}
                className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg text-center">
              Silakan login untuk ikut berdiskusi dan memberikan komentar.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PostCard;
