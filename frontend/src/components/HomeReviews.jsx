import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiStar, FiCheckCircle, FiEdit3, FiMessageSquare, FiSend, FiArrowRight, FiX } from 'react-icons/fi';
import { api } from '../services/api';
import { Reveal } from './MotionPrimitives';

const FRAGRANCE_OPTIONS = [
  { slug: 'casaroma', name: 'Alma Signature – Casaroma' },
  { slug: 'executive', name: 'Alma Signature – Executive' },
  { slug: 'dream-night', name: 'Alma Signature – Dream Night' },
  { slug: 'mauve', name: 'Alma Signature – Mauve' },
  { slug: 'royal-vale', name: 'Alma Signature – Royal Vale' },
  { slug: 'senorita', name: 'Alma Signature – Senorita' },
  { slug: 'blue-secret', name: 'Alma Signature – Blue Secret' },
  { slug: 'millionaire', name: 'Alma Signature – Millionaire' },
  { slug: 'extreme-black', name: 'Alma Signature – Extreme Black' },
  { slug: 'general', name: 'General Maison & Service Review' }
];

export const HomeReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Form state
  const [selectedProduct, setSelectedProduct] = useState('casaroma');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    loadAllReviews();
  }, []);

  const loadAllReviews = async () => {
    setLoading(true);
    try {
      const res = await api.getReviews(null);
      if (res.success && Array.isArray(res.data)) {
        setReviews(res.data);
      }
    } catch (e) {
      console.warn('Error fetching homepage reviews:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }
    if (!comment.trim()) {
      setErrorMessage('Please share your olfactory review.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.addReview({
        product_slug: selectedProduct,
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || null,
        rating,
        review_title: reviewTitle.trim() || null,
        comment: comment.trim()
      });

      if (res.success) {
        setSubmitSuccess(true);
        if (res.data) {
          setReviews(prev => [res.data, ...prev]);
        }
        setCustomerName('');
        setCustomerEmail('');
        setReviewTitle('');
        setComment('');
        setRating(5);
        setTimeout(() => {
          setSubmitSuccess(false);
          setShowModal(false);
        }, 3000);
      } else {
        setErrorMessage(res.message || 'Could not submit review. Please try again.');
      }
    } catch (err) {
      setErrorMessage('Submission error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalReviews).toFixed(1)
    : '5.0';

  const displayedReviews = reviews.slice(0, 6);

  const getFragranceLabel = (slug) => {
    const found = FRAGRANCE_OPTIONS.find(o => o.slug === slug);
    return found ? found.name.replace('Alma Signature – ', '') : slug?.toUpperCase() || 'EXTRAIT';
  };

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-[#0a0a0a] via-[#0e0e0e] to-[#0a0a0a] border-t border-luxury-border/80 relative overflow-hidden" id="customer-reviews">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-luxury-gold/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-12">
        {/* Section Header */}
        <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-luxury-border/60">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold text-[10px] uppercase font-bold tracking-widest rounded">
                Verified Client Impressions
              </span>
              <span className="text-xs text-zinc-500">•</span>
              <span className="text-xs text-zinc-400">Real Customer Feedback</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal">
              What Connoisseurs Say
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
              Genuine customer impressions on sillage, projection, and longevity across Pakistan. Share your own experience below.
            </p>
          </div>

          {/* Action & Stats Button */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-[#141414] border border-luxury-border px-4 py-2.5 rounded-xl">
              <div className="flex items-center gap-1 text-luxury-gold">
                {[...Array(5)].map((_, i) => (
                  <FiStar key={i} className="w-4 h-4 fill-luxury-gold" />
                ))}
              </div>
              <span className="text-sm font-semibold text-white">{avgRating}</span>
              <span className="text-xs text-zinc-500">({totalReviews} reviews)</span>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="btn-sheen inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-500 transition-all duration-300 shadow-lg hover:shadow-luxury-gold/20 active:scale-95"
            >
              <FiEdit3 className="w-4 h-4" />
              <span>Submit Your Review</span>
            </button>
          </div>
        </Reveal>

        {/* Reviews Grid */}
        {loading ? (
          <div className="py-16 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-widest">
            Loading Client Impressions...
          </div>
        ) : displayedReviews.length === 0 ? (
          <div className="py-16 text-center bg-[#121212] border border-luxury-border rounded-2xl p-8 space-y-4">
            <FiMessageSquare className="w-10 h-10 text-luxury-gold/50 mx-auto" />
            <h3 className="text-white font-serif text-lg">Be the First to Share an Impression</h3>
            <p className="text-zinc-400 text-xs max-w-md mx-auto">
              Our artisanal Extraits are formulated for elite presence. Share your feedback with other collectors.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 border border-luxury-gold text-luxury-gold text-xs uppercase tracking-widest rounded-lg hover:bg-luxury-gold hover:text-luxury-black transition-all"
            >
              Write First Review
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedReviews.map((rev, idx) => (
              <Reveal key={rev.id} variant="scale-up" delay={Math.min(idx * 70, 350)} className="h-full">
              <div
                className="h-full bg-gradient-to-b from-[#161616] via-[#121212] to-[#0d0d0d] border border-luxury-border/90 hover:border-luxury-gold/50 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-yellow-950/10"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-[10px] uppercase font-semibold tracking-wider rounded">
                      {getFragranceLabel(rev.product_slug)}
                    </span>
                    <div className="flex items-center gap-0.5 text-luxury-gold">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FiStar
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= Number(rev.rating || 5)
                              ? 'fill-luxury-gold text-luxury-gold'
                              : 'text-zinc-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {rev.review_title && (
                    <h4 className="text-white font-serif text-base font-normal leading-snug">
                      "{rev.review_title}"
                    </h4>
                  )}

                  <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-luxury-border/60 flex items-center justify-between text-xs text-zinc-500">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-200">
                      {rev.customer_name || 'Boutique Patron'}
                    </span>
                    {rev.verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-green-400 bg-green-950/40 border border-green-800/40 px-1.5 py-0.5 rounded">
                        <FiCheckCircle className="w-2.5 h-2.5" />
                        Verified
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {rev.created_at ? new Date(rev.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Verified Patron'}
                  </span>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        )}

        {/* View All Reviews Link */}
        <div className="text-center pt-2">
          <Link
            to="/reviews"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-luxury-gold hover:text-luxury-gold-light group hover:translate-x-1 transition-all"
          >
            <span>View All Client Impressions &amp; Full Reviews Page</span>
            <FiArrowRight />
          </Link>
        </div>
      </div>

      {/* Review Submission Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#141414] border border-luxury-gold/50 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative">
            {/* Close Button */}
            <button
              onClick={() => {
                setShowModal(false);
                setErrorMessage('');
              }}
              className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
              aria-label="Close review modal"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="space-y-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-luxury-gold block mb-1">
                  Share Your Olfactory Impression
                </span>
                <h3 className="font-serif text-2xl text-white">
                  Share Your Olfactory Review
                </h3>
                <p className="text-zinc-400 text-xs mt-1">
                  Your feedback helps connoisseurs choose their signature scent. Published directly on the store.
                </p>
              </div>

              {submitSuccess ? (
                <div className="p-6 bg-green-950/40 border border-green-800/60 rounded-xl text-center space-y-3">
                  <FiCheckCircle className="w-12 h-12 text-green-400 mx-auto" />
                  <h4 className="text-green-300 font-serif text-lg">Thank You for Your Review!</h4>
                  <p className="text-green-200/80 text-xs">
                    Your review has been successfully submitted and published live.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMessage && (
                    <div className="p-3 bg-red-950/50 border border-red-800 text-red-200 text-xs rounded-lg">
                      {errorMessage}
                    </div>
                  )}

                  {/* Fragrance Selector */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Which Perfume Did You Experience? *
                    </label>
                    <select
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                      className="w-full bg-[#1c1c1c] border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold"
                    >
                      {FRAGRANCE_OPTIONS.map((f) => (
                        <option key={f.slug} value={f.slug} className="bg-zinc-900 text-white">
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Rating Selector */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="p-1 text-2xl transition-transform hover:scale-110 focus:outline-none"
                            aria-label={`Rate ${star} stars`}
                          >
                            <FiStar
                              className={`w-6 h-6 ${
                                star <= (hoverRating || rating)
                                  ? 'fill-luxury-gold text-luxury-gold'
                                  : 'text-zinc-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-xs text-luxury-gold font-medium ml-2">
                        {rating} / 5 Stars
                      </span>
                    </div>
                  </div>

                  {/* Customer Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Farhan Ahmed"
                        className="w-full bg-[#1c1c1c] border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold placeholder:text-zinc-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="e.g. farhan@gmail.com"
                        className="w-full bg-[#1c1c1c] border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold placeholder:text-zinc-600"
                      />
                    </div>
                  </div>

                  {/* Review Title */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Review Headline / Summary
                    </label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="e.g. Incredible projection & lasted over 14 hours!"
                      className="w-full bg-[#1c1c1c] border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold placeholder:text-zinc-600"
                    />
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Your Olfactory Review &amp; Longevity *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Describe the projection, scent notes, compliments received, and performance on your skin or clothes..."
                      className="w-full bg-[#1c1c1c] border border-luxury-border rounded-lg p-3 text-xs text-white focus:outline-none focus:border-luxury-gold placeholder:text-zinc-600 resize-none leading-relaxed"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-5 py-2.5 border border-luxury-border text-zinc-400 hover:text-white text-xs uppercase tracking-wider rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <FiSend className="w-3.5 h-3.5" />
                          <span>Submit &amp; Publish Review</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
