import React, { useState, useEffect } from 'react';
import { FiStar, FiCheckCircle, FiEdit3, FiMessageSquare, FiSend, FiClock } from 'react-icons/fi';
import { api } from '../services/api';

export default function ProductReviews({ product }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');

  const productSlug = product?.slug || '';

  useEffect(() => {
    if (productSlug) {
      loadReviews();
    }
  }, [productSlug]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await api.getReviews(productSlug);
      if (res.success) {
        setReviews(res.data || []);
      }
    } catch (e) {
      console.warn('Failed to load reviews:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim()) {
      setErrorMessage('Please provide your name.');
      return;
    }
    if (!comment.trim()) {
      setErrorMessage('Please share your thoughts or olfactory impression.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.addReview({
        product_slug: productSlug,
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || null,
        rating,
        review_title: reviewTitle.trim() || null,
        comment: comment.trim()
      });

      if (res.success) {
        setSubmitSuccess(true);
        // Prepend new review to active list
        if (res.data) {
          setReviews(prev => [res.data, ...prev]);
        }
        // Reset form
        setCustomerName('');
        setCustomerEmail('');
        setReviewTitle('');
        setComment('');
        setRating(5);
        setTimeout(() => {
          setShowForm(false);
          setSubmitSuccess(false);
        }, 3500);
      } else {
        setErrorMessage(res.message || 'Could not submit your review.');
      }
    } catch (err) {
      setErrorMessage('Submission error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Aggregate Metrics
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalReviews).toFixed(1)
    : '5.0';

  const ratingDescriptions = {
    1: '1 Star — Not satisfied',
    2: '2 Stars — Below expectations',
    3: '3 Stars — Pleasant aroma',
    4: '4 Stars — Highly recommended',
    5: '5 Stars — Masterpiece signature'
  };

  return (
    <section className="bg-luxury-card border border-luxury-border/80 rounded-2xl p-6 sm:p-10 mb-16 shadow-2xl">
      {/* Header & Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-luxury-border/60">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block mb-1">
            Verified Client Impressions
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-white">
            Olfactory Reviews &amp; Sillage
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Authentic experiences from collectors and patrons of {product?.title || product?.name}.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center md:text-right">
            <div className="flex items-center justify-center md:justify-end gap-1.5 text-luxury-gold mb-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <FiStar
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(Number(avgRating))
                      ? 'fill-luxury-gold text-luxury-gold'
                      : 'text-zinc-600'
                  }`}
                />
              ))}
              <span className="font-mono text-base font-bold text-white ml-1">{avgRating}</span>
            </div>
            <span className="text-[11px] text-zinc-400">
              Based on {totalReviews} {totalReviews === 1 ? 'verified review' : 'verified reviews'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="px-5 py-3 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all shadow-md shadow-yellow-950/20 flex items-center gap-2 active:scale-95 cursor-pointer"
          >
            <FiEdit3 className="w-3.5 h-3.5" />
            {showForm ? 'Cancel Review' : 'Write a Review'}
          </button>
        </div>
      </div>

      {/* Review Submission Form Drawer */}
      {showForm && (
        <div className="mt-8 p-6 sm:p-8 bg-gradient-to-b from-[#141414] to-[#0d0d0d] border border-luxury-gold/40 rounded-xl transition-all shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-luxury-border/60 mb-6">
            <div>
              <h3 className="font-serif text-lg text-luxury-gold">Share Your Impression</h3>
              <p className="text-[11px] text-zinc-400">Your genuine review helps other connoisseurs select their signature.</p>
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 flex items-center gap-1">
              <FiCheckCircle /> Live Instant Publishing
            </span>
          </div>

          {submitSuccess ? (
            <div className="p-6 bg-emerald-950/60 border border-emerald-700/80 rounded-xl text-center space-y-2">
              <FiCheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
              <h4 className="font-serif text-lg text-emerald-200">Thank You For Your Review!</h4>
              <p className="text-xs text-emerald-300">
                Your olfactory impression for {product?.title || product?.name} has been published live.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMessage && (
                <div className="p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs rounded-lg">
                  ⚠️ {errorMessage}
                </div>
              )}

              {/* Star Rating Selector */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxury-gold mb-2 font-semibold">
                  Overall Fragrance Rating:
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        className="p-1 focus:outline-none transition-transform hover:scale-125"
                        aria-label={`Rate ${star} stars`}
                      >
                        <FiStar
                          className={`w-6 h-6 transition-colors ${
                            star <= (hoverRating || rating)
                              ? 'fill-luxury-gold text-luxury-gold drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]'
                              : 'text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-mono text-zinc-300 ml-2">
                    {ratingDescriptions[hoverRating || rating]}
                  </span>
                </div>
              </div>

              {/* Name & Email Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                    Your Name <span className="text-luxury-gold">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Farhan Ahmed"
                    className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-luxury-gold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                    Email Address <span className="text-zinc-500 text-[10px]">(Optional, not shown publicly)</span>
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="e.g. farhan@example.com"
                    className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-luxury-gold outline-none"
                  />
                </div>
              </div>

              {/* Review Headline */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                  Review Headline <span className="text-zinc-500 text-[10px]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Extraordinary sillage and longevity on linen"
                  className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-luxury-gold outline-none"
                />
              </div>

              {/* Detailed Experience */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                  Your Olfactory Experience <span className="text-luxury-gold">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe the projection, compliment factor, and longevity of the perfume oils..."
                  className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-luxury-gold outline-none leading-relaxed"
                />
              </div>

              {/* Submit CTA */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 border border-luxury-border text-zinc-400 hover:text-white text-xs uppercase tracking-wider rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-lg hover:bg-luxury-gold-light transition-all flex items-center gap-2 shadow-lg shadow-yellow-950/20 disabled:opacity-50 cursor-pointer"
                >
                  <FiSend className="w-3.5 h-3.5" />
                  {submitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Review List */}
      <div className="mt-8 space-y-4">
        {loading ? (
          <div className="py-12 text-center text-xs text-luxury-gold animate-pulse uppercase tracking-wider font-mono">
            Loading verified impressions...
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-luxury-border/60 rounded-xl p-8 space-y-2">
            <FiMessageSquare className="w-8 h-8 text-luxury-gold/40 mx-auto" />
            <h4 className="font-serif text-base text-zinc-300">No impressions published yet</h4>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Be the first connoisseur to wear {product?.title || product?.name} and share your olfactory perspective.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-3 inline-block text-xs text-luxury-gold underline hover:text-white"
            >
              Write the first review →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => {
              const formattedDate = r.created_at
                ? new Date(r.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })
                : 'Verified Recent';

              return (
                <div
                  key={r.id}
                  className="p-5 bg-[#121212] border border-luxury-border/70 rounded-xl space-y-3 hover:border-luxury-gold/40 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    {/* Stars & Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-luxury-gold">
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
                      </div>

                      <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
                        <FiCheckCircle className="w-2.5 h-2.5" /> Verified Patron
                      </span>
                    </div>

                    {/* Headline */}
                    {r.review_title && (
                      <h4 className="font-serif text-sm text-white font-medium">
                        "{r.review_title}"
                      </h4>
                    )}

                    {/* Comment */}
                    <p className="text-xs text-zinc-300 leading-relaxed italic">
                      "{r.comment}"
                    </p>
                  </div>

                  {/* Customer & Timestamp */}
                  <div className="pt-3 border-t border-luxury-border/40 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-medium text-luxury-gold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold/80" />
                      {r.customer_name}
                    </span>
                    <span className="flex items-center gap-1 text-zinc-500 font-mono text-[10px]">
                      <FiClock className="w-2.5 h-2.5" />
                      {formattedDate}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
