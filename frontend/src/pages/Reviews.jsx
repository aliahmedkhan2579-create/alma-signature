import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiStar, FiCheckCircle, FiEdit3, FiMessageSquare, FiSend, FiSearch, FiX, FiArrowRight } from 'react-icons/fi';
import { api } from '../services/api';
import { resolveProductMedia } from '../utils/productAssets';
import {
  REVIEW_CATEGORY_FILTERS,
  matchProductForReview,
  reviewMatchesProductSlug,
  reviewMatchesCategory,
  groupReviewsByProduct
} from '../utils/reviewCatalog';

export const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFragrance, setSelectedFragrance] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const [groupByProduct, setGroupByProduct] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [formProduct, setFormProduct] = useState('casaroma-extrait-de-parfum');
  const [formRating, setFormRating] = useState(5);
  const [formHoverRating, setFormHoverRating] = useState(0);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formComment, setFormComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadReviewsAndProducts();
  }, []);

  const loadReviewsAndProducts = async () => {
    setLoading(true);
    try {
      const [revRes, prodRes] = await Promise.all([
        api.getReviews(null),
        api.getProducts()
      ]);
      if (revRes.success && Array.isArray(revRes.data)) {
        setReviews(revRes.data);
      }
      if (prodRes.success && Array.isArray(prodRes.data)) {
        setProducts(prodRes.data);
      }
    } catch (e) {
      console.warn('Error loading reviews:', e);
    } finally {
      setLoading(false);
    }
  };

  const fragranceOptions = useMemo(() => {
    return [
      ...products.map((p) => ({ slug: p.slug, name: p.title || p.name })),
      { slug: 'general', name: 'General Maison & Service Review' }
    ];
  }, [products]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formName.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }
    if (!formComment.trim()) {
      setErrorMessage('Please share your review.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.addReview({
        product_slug: formProduct,
        customer_name: formName.trim(),
        customer_email: formEmail.trim() || null,
        rating: formRating,
        review_title: formTitle.trim() || null,
        comment: formComment.trim()
      });

      if (res.success) {
        setSubmitSuccess(true);
        if (res.data) {
          setReviews(prev => [res.data, ...prev]);
        }
        setFormName('');
        setFormEmail('');
        setFormTitle('');
        setFormComment('');
        setFormRating(5);
        setTimeout(() => {
          setSubmitSuccess(false);
          setShowModal(false);
        }, 3000);
      } else {
        setErrorMessage(res.message || 'Could not submit review.');
      }
    } catch (err) {
      setErrorMessage('Submission error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter logic across category, individual fragrance, rating, and text query
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (selectedCategory !== 'all' && !reviewMatchesCategory(r, selectedCategory, products)) {
        return false;
      }
      if (selectedFragrance !== 'all' && !reviewMatchesProductSlug(r.product_slug, selectedFragrance)) {
        return false;
      }
      if (selectedRating !== 'all' && Number(r.rating) !== Number(selectedRating)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchedProd = matchProductForReview(r, products);
        const matchName = (r.customer_name || '').toLowerCase().includes(q);
        const matchTitle = (r.review_title || '').toLowerCase().includes(q);
        const matchComment = (r.comment || '').toLowerCase().includes(q);
        const matchProdTitle = ((matchedProd?.title || matchedProd?.name || r.product_slug) || '').toLowerCase().includes(q);
        if (!matchName && !matchTitle && !matchComment && !matchProdTitle) return false;
      }
      return true;
    });
  }, [reviews, products, selectedCategory, selectedFragrance, selectedRating, searchQuery]);

  const groupedByProduct = useMemo(
    () => groupReviewsByProduct(filteredReviews, products),
    [filteredReviews, products]
  );

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalReviews).toFixed(1)
    : '—';

  const getFragranceLabel = (review) => {
    const matched = matchProductForReview(review, products);
    if (matched) return matched.title || matched.name;
    const rawSlug = String(review?.product_slug || 'general');
    return rawSlug === 'general'
      ? 'Maison Concierge'
      : rawSlug.replace(/-extrait-de-parfum$/i, '').replace(/-/g, ' ');
  };

  return (
    <div className="min-h-screen bg-luxury-black text-white pt-8 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Breadcrumb & Hero */}
        <div className="space-y-4 text-center max-w-3xl mx-auto pt-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold text-[10px] uppercase font-bold tracking-widest rounded">
            Client Impressions &amp; Feedback
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl text-white font-normal">
            Customer Reviews &amp; Sillage
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Read verified experiences from fragrance lovers across Pakistan or share your own review for any Alma Signature Extrait de Parfum.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-3 bg-[#141414] border border-luxury-border px-5 py-3 rounded-2xl shadow-lg">
              <div className="flex items-center gap-1 text-luxury-gold">
                {[...Array(5)].map((_, i) => (
                  <FiStar key={i} className="w-5 h-5 fill-luxury-gold" />
                ))}
              </div>
              <span className="text-base font-semibold text-white">{avgRating}{totalReviews > 0 ? ' / 5.0' : ''}</span>
              <span className="text-xs text-zinc-500">({totalReviews} genuine impressions)</span>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-2xl border border-luxury-gold/40 hover:brightness-105 transition-[filter,transform] duration-200 active:scale-[0.99]"
            >
              <FiEdit3 className="w-4 h-4" />
              <span>Submit Your Review</span>
            </button>
          </div>
        </div>

        {/* Product Category Filters, Search & View Organization */}
        <div className="bg-[#121212] border border-luxury-border/80 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {REVIEW_CATEGORY_FILTERS.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors duration-200 ${
                      active
                        ? 'bg-luxury-gold text-luxury-black border-luxury-gold'
                        : 'bg-[#181818] text-zinc-300 border-luxury-border hover:border-luxury-gold/55 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex rounded-lg border border-luxury-border bg-[#181818] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setGroupByProduct(true)}
                className={`px-3 py-1 rounded-md font-semibold uppercase tracking-wider transition-colors ${
                  groupByProduct ? 'bg-luxury-gold text-luxury-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                By Perfume
              </button>
              <button
                type="button"
                onClick={() => setGroupByProduct(false)}
                className={`px-3 py-1 rounded-md font-semibold uppercase tracking-wider transition-colors ${
                  !groupByProduct ? 'bg-luxury-gold text-luxury-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                All Cards
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-luxury-border/40">
            {/* Search */}
            <div className="relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
              <input
                type="text"
                placeholder="Search reviews by name, perfume or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#181818] border border-luxury-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-luxury-gold"
              />
            </div>

            {/* Filter by Fragrance */}
            <div>
              <select
                value={selectedFragrance}
                onChange={(e) => setSelectedFragrance(e.target.value)}
                className="w-full bg-[#181818] border border-luxury-border rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold"
              >
                <option value="all" className="bg-zinc-900 text-white">All Fragrances</option>
                {fragranceOptions.map((f) => (
                  <option key={f.slug} value={f.slug} className="bg-zinc-900 text-white">
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Rating */}
            <div>
              <select
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
                className="w-full bg-[#181818] border border-luxury-border rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold"
              >
                <option value="all">All Star Ratings</option>
                <option value="5">5 Stars Only</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reviews List: Grouped by Perfume or Flat Grid */}
        {loading ? (
          <div className="py-20 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-widest">
            Loading Reviews from Supabase...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="py-20 text-center bg-[#121212] border border-luxury-border rounded-2xl p-8 space-y-4 max-w-md mx-auto">
            <FiMessageSquare className="w-12 h-12 text-luxury-gold/40 mx-auto" />
            <h3 className="text-white font-serif text-lg">No reviews found</h3>
            <p className="text-zinc-400 text-xs">
              No genuine customer reviews matched your filter criteria yet. Be the first to share an impression.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-lg hover:bg-luxury-gold-light transition-colors"
            >
              Write a Review
            </button>
          </div>
        ) : groupByProduct ? (
          <div className="space-y-8">
            {groupedByProduct.map((group) => {
              const media = group.product ? resolveProductMedia(group.product) : null;
              return (
                <section
                  key={group.key}
                  className="bg-[#111111] border border-luxury-border/80 rounded-2xl p-5 sm:p-7 space-y-6"
                >
                  {/* Fragrance Section Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-luxury-border/60">
                    <div className="flex items-center gap-4">
                      {media && (
                        <img
                          src={media.webp300}
                          alt={group.title}
                          onError={(e) => { e.target.onerror = null; e.target.src = media.fallbackUrl; }}
                          className="w-14 h-16 object-contain rounded-lg bg-[#080808] border border-luxury-border/70 p-1 flex-shrink-0"
                        />
                      )}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-serif text-xl sm:text-2xl text-white font-normal">
                            {group.title}
                          </h2>
                          {group.categories.map((cat) => (
                            <span
                              key={cat}
                              className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1 text-luxury-gold font-mono font-semibold">
                            <FiStar className="w-3.5 h-3.5 fill-luxury-gold" /> {group.avgRating} / 5.0
                          </span>
                          <span>•</span>
                          <span>{group.count} {group.count === 1 ? 'review' : 'reviews'}</span>
                        </div>
                      </div>
                    </div>

                    {group.slug && (
                      <Link
                        to={`/product/${group.slug}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-luxury-gold/45 text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors self-start sm:self-center"
                      >
                        <span>View Perfume</span>
                        <FiArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>

                  {/* Genuine Reviews for This Perfume */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {group.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="h-full bg-[#161616] border border-luxury-border/75 rounded-xl p-5 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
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
                            {Boolean(rev.verified_purchase) && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-green-400 bg-green-950/40 border border-green-800/40 px-1.5 py-0.5 rounded">
                                <FiCheckCircle className="w-2.5 h-2.5" />
                                Verified
                              </span>
                            )}
                          </div>

                          {rev.review_title && (
                            <h3 className="text-white font-serif text-base font-normal leading-snug">
                              "{rev.review_title}"
                            </h3>
                          )}

                          <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed italic">
                            "{rev.comment}"
                          </p>
                        </div>

                        <div className="pt-4 border-t border-luxury-border/50 text-xs">
                          <span className="font-semibold text-zinc-200">
                            {rev.customer_name || 'Boutique Patron'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="h-full bg-gradient-to-b from-[#161616] via-[#121212] to-[#0d0d0d] border border-luxury-border/90 hover:border-luxury-gold/45 rounded-2xl p-6 flex flex-col justify-between transition-colors duration-250"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-[10px] uppercase font-semibold tracking-wider rounded">
                      {getFragranceLabel(rev)}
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
                    <h3 className="text-white font-serif text-base font-normal leading-snug">
                      "{rev.review_title}"
                    </h3>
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
                    {Boolean(rev.verified_purchase) && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-green-400 bg-green-950/40 border border-green-800/40 px-1.5 py-0.5 rounded">
                        <FiCheckCircle className="w-2.5 h-2.5" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#141414] border border-luxury-gold/50 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative">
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
                  Share Your Olfactory Impression
                </h3>
                <p className="text-zinc-400 text-xs mt-1">
                  Your feedback helps connoisseurs choose their signature scent. Published directly on the boutique.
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
                      value={formProduct}
                      onChange={(e) => setFormProduct(e.target.value)}
                      className="w-full bg-[#1c1c1c] border border-luxury-border rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold"
                    >
                      {fragranceOptions.map((f) => (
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
                            onClick={() => setFormRating(star)}
                            onMouseEnter={() => setFormHoverRating(star)}
                            onMouseLeave={() => setFormHoverRating(0)}
                            className="p-1 text-2xl transition-transform hover:scale-110 focus:outline-none"
                            aria-label={`Rate ${star} stars`}
                          >
                            <FiStar
                              className={`w-6 h-6 ${
                                star <= (formHoverRating || formRating)
                                  ? 'fill-luxury-gold text-luxury-gold'
                                  : 'text-zinc-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-xs text-luxury-gold font-medium ml-2">
                        {formRating} / 5 Stars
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
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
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
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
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
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Extraordinary sillage and longevity on linen"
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
                      value={formComment}
                      onChange={(e) => setFormComment(e.target.value)}
                      placeholder="Describe the projection, compliment factor, and longevity of the perfume oils..."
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
    </div>
  );
};

export default Reviews;
