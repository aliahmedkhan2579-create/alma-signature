import React, { useState, useEffect } from 'react';
import { FiStar, FiTrash2, FiSearch, FiFilter, FiCheckCircle, FiEyeOff, FiEye, FiClock, FiUser, FiMessageSquare } from 'react-icons/fi';
import { api } from '../../services/api';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [filterProduct, setFilterProduct] = useState('all');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadReviews();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4000);
  };

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminReviews();
      if (res.success) {
        setReviews(res.data || []);
      }
    } catch (e) {
      showToast('Failed to load reviews: ' + e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!reviewToDelete) return;
    setDeleting(true);
    try {
      const res = await api.deleteReview(reviewToDelete.id);
      if (res.success) {
        setReviews(prev => prev.filter(r => r.id !== reviewToDelete.id));
        showToast(`Review by "${reviewToDelete.customer_name}" permanently removed.`);
        setReviewToDelete(null);
      } else {
        showToast(res.message || 'Failed to delete review.', 'error');
      }
    } catch (err) {
      showToast('Error removing review: ' + err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (review) => {
    const newStatus = review.status === 'approved' ? 'hidden' : 'approved';
    try {
      const res = await api.updateReviewStatus(review.id, newStatus);
      if (res.success) {
        setReviews(prev => prev.map(r => r.id === review.id ? { ...r, status: newStatus } : r));
        showToast(`Review status updated to "${newStatus}".`);
      } else {
        showToast(res.message || 'Failed to update status.', 'error');
      }
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  // Filter Logic
  const filteredReviews = reviews.filter(r => {
    if (filterRating !== 'all' && Number(r.rating) !== Number(filterRating)) return false;
    if (filterProduct !== 'all' && r.product_slug !== filterProduct) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const name = (r.customer_name || '').toLowerCase();
      const title = (r.review_title || '').toLowerCase();
      const comment = (r.comment || '').toLowerCase();
      const slug = (r.product_slug || '').toLowerCase();
      return name.includes(q) || title.includes(q) || comment.includes(q) || slug.includes(q);
    }
    return true;
  });

  // Unique Products for Filter
  const uniqueProducts = Array.from(new Set(reviews.map(r => r.product_slug).filter(Boolean)));

  // Metrics
  const totalCount = reviews.length;
  const avgScore = totalCount > 0
    ? (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / totalCount).toFixed(1)
    : '5.0';
  const fiveStarCount = reviews.filter(r => Number(r.rating) === 5).length;
  const lowerRatingsCount = reviews.filter(r => Number(r.rating) <= 3).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-3 text-xs font-medium transition-all ${
          toast.type === 'error'
            ? 'bg-red-950/90 border-red-700 text-red-200 shadow-red-950/40'
            : 'bg-emerald-950/90 border-emerald-700 text-emerald-200 shadow-emerald-950/40'
        }`}>
          <span>{toast.type === 'error' ? '⚠️' : '✨'}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest text-luxury-gold">
            Boutique Reputation &amp; Feedback
          </span>
          <h1 className="font-serif text-3xl text-luxury-gold mt-1">Review Moderation</h1>
          <p className="text-luxury-subtext text-xs mt-1">
            Manage verified client impressions, filter feedback, and remove unwanted or spam reviews.
          </p>
        </div>

        <button
          onClick={loadReviews}
          className="self-start md:self-auto px-4 py-2 bg-luxury-card border border-luxury-border rounded-lg text-xs uppercase tracking-wider text-luxury-gold hover:border-luxury-gold transition-colors"
        >
          Refresh Feed
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-5">
          <span className="text-[11px] uppercase tracking-wider text-luxury-subtext block">Total Impressions</span>
          <div className="text-2xl font-serif text-luxury-gold font-bold mt-2 font-mono">{totalCount}</div>
          <span className="text-[11px] text-zinc-400 mt-1 block">Live client reviews</span>
        </div>

        <div className="bg-luxury-card border border-luxury-border rounded-xl p-5">
          <span className="text-[11px] uppercase tracking-wider text-luxury-subtext block">Average Score</span>
          <div className="text-2xl font-serif text-luxury-gold font-bold mt-2 font-mono flex items-center gap-2">
            <span>{avgScore}</span>
            <div className="flex items-center text-luxury-gold">
              <FiStar className="w-4 h-4 fill-luxury-gold" />
            </div>
          </div>
          <span className="text-[11px] text-emerald-400 mt-1 block">Excellence rating</span>
        </div>

        <div className="bg-luxury-card border border-luxury-border rounded-xl p-5">
          <span className="text-[11px] uppercase tracking-wider text-luxury-subtext block">5-Star Masterpieces</span>
          <div className="text-2xl font-serif text-emerald-400 font-bold mt-2 font-mono">{fiveStarCount}</div>
          <span className="text-[11px] text-zinc-400 mt-1 block">Top-tier evaluations</span>
        </div>

        <div className="bg-luxury-card border border-luxury-border rounded-xl p-5">
          <span className="text-[11px] uppercase tracking-wider text-luxury-subtext block">Review Watchlist (≤3★)</span>
          <div className="text-2xl font-serif text-amber-400 font-bold mt-2 font-mono">{lowerRatingsCount}</div>
          <span className="text-[11px] text-zinc-400 mt-1 block">Candidate for review / removal</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-luxury-card border border-luxury-border rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-3.5 h-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patron name, headline, comment..."
            className="w-full bg-luxury-black border border-luxury-border rounded-lg pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-luxury-gold outline-none"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-medium text-[11px]">Fragrance:</span>
            <select
              value={filterProduct}
              onChange={(e) => setFilterProduct(e.target.value)}
              className="bg-luxury-black border border-luxury-border rounded-lg px-3 py-2 text-xs text-white focus:border-luxury-gold outline-none"
            >
              <option value="all">All Fragrances ({totalCount})</option>
              {uniqueProducts.map(slug => (
                <option key={slug} value={slug}>
                  {slug.replace('-extrait-de-parfum', '').replace(/-/g, ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-medium text-[11px]">Rating:</span>
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="bg-luxury-black border border-luxury-border rounded-lg px-3 py-2 text-xs text-white focus:border-luxury-gold outline-none"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars Only</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List Table */}
      <div className="bg-luxury-card border border-luxury-border rounded-xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 text-center text-xs text-luxury-gold font-mono uppercase tracking-widest animate-pulse">
            Loading Customer Feedback...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="py-20 text-center space-y-2 p-6">
            <FiMessageSquare className="w-10 h-10 text-luxury-gold/30 mx-auto" />
            <h3 className="font-serif text-lg text-white">No Reviews Match Filters</h3>
            <p className="text-xs text-zinc-500">Try clearing your search query or fragrance filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-luxury-border">
            {filteredReviews.map((r) => {
              const formattedDate = r.created_at
                ? new Date(r.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })
                : 'Recent';

              const cleanFragranceName = (r.product_slug || 'General')
                .replace('-extrait-de-parfum', '')
                .replace(/-/g, ' ')
                .toUpperCase();

              return (
                <div key={r.id} className="p-5 sm:p-6 hover:bg-luxury-black/30 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  {/* Review Content */}
                  <div className="space-y-2 flex-1 min-w-0 pr-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/30 font-semibold">
                        {cleanFragranceName}
                      </span>

                      {/* Stars */}
                      <div className="flex items-center gap-0.5 text-luxury-gold">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FiStar
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= (r.rating || 5)
                                ? 'fill-luxury-gold text-luxury-gold'
                                : 'text-zinc-700'
                            }`}
                          />
                        ))}
                        <span className="text-xs font-mono font-bold text-white ml-1">({r.rating}/5)</span>
                      </div>

                      {/* Status Badge */}
                      <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded ${
                        r.status === 'hidden'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                          : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                      }`}>
                        {r.status === 'hidden' ? 'Hidden from Store' : 'Published Live'}
                      </span>
                    </div>

                    {/* Headline */}
                    {r.review_title && (
                      <h3 className="font-serif text-sm text-white font-semibold">
                        "{r.review_title}"
                      </h3>
                    )}

                    {/* Comment Body */}
                    <p className="text-xs text-zinc-300 leading-relaxed max-w-3xl">
                      "{r.comment}"
                    </p>

                    {/* Patron Meta */}
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 pt-1">
                      <span className="font-medium text-white flex items-center gap-1.5">
                        <FiUser className="w-3 h-3 text-luxury-gold" />
                        {r.customer_name}
                      </span>
                      {r.customer_email && (
                        <span className="text-zinc-500 font-mono text-[10px]">
                          ({r.customer_email})
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-zinc-500 font-mono text-[10px]">
                        <FiClock className="w-3 h-3" />
                        {formattedDate}
                      </span>
                    </div>
                  </div>

                  {/* Actions Area */}
                  <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(r)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border ${
                        r.status === 'hidden'
                          ? 'border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/30'
                          : 'border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800/40'
                      }`}
                      title={r.status === 'hidden' ? 'Publish review to live website' : 'Hide review from website'}
                    >
                      {r.status === 'hidden' ? (
                        <>
                          <FiEye className="w-3.5 h-3.5" /> Publish
                        </>
                      ) : (
                        <>
                          <FiEyeOff className="w-3.5 h-3.5" /> Hide
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setReviewToDelete(r)}
                      className="px-3 py-2 rounded-lg text-xs font-medium bg-red-950/40 border border-red-900/70 text-red-300 hover:bg-red-900/60 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Permanently remove this review"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {reviewToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-luxury-card border border-red-800/80 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left">
            <div className="flex items-center gap-3 text-red-400 border-b border-luxury-border pb-3">
              <span className="p-2 bg-red-950/80 rounded-lg text-xl">🗑️</span>
              <div>
                <h3 className="font-serif text-lg text-white font-semibold">Remove Customer Review</h3>
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
                  Permanent Removal Action
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Are you sure you want to permanently delete this review submitted by{' '}
              <strong className="text-white">{reviewToDelete.customer_name}</strong> for{' '}
              <span className="text-luxury-gold uppercase font-mono text-[11px]">
                {(reviewToDelete.product_slug || '').replace('-extrait-de-parfum', '')}
              </span>
              ?
            </p>

            <div className="p-3 bg-luxury-black border border-luxury-border rounded-lg text-xs text-zinc-400 italic line-clamp-3">
              "{reviewToDelete.comment}"
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReviewToDelete(null)}
                className="px-4 py-2 border border-luxury-border text-zinc-400 hover:text-white text-xs uppercase tracking-wider rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="px-5 py-2 bg-red-800 hover:bg-red-700 text-white font-semibold text-xs uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-red-950/40 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
