import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { use3DTilt } from '../hooks/use3DTilt';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { Reveal, SmoothImage, ProductDetailSkeleton } from '../components/MotionPrimitives';
import { resolveProductMedia } from '../utils/productAssets';
import { FiShoppingBag, FiTruck, FiShield, FiRotateCcw, FiPlus, FiMinus, FiArrowLeft, FiZoomIn, FiX, FiCheckCircle } from 'react-icons/fi';
import ProductReviews from '../components/ProductReviews';

const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, setIsCartOpen, setActiveProductInfo } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('notes');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!zoomOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [zoomOpen]);

  useEffect(() => {
    if (!addedFeedback) return;
    const timer = setTimeout(() => setAddedFeedback(false), 1600);
    return () => clearTimeout(timer);
  }, [addedFeedback]);

  const { ref: bottleRef, style: bottle3DStyle, glareStyle, bind: bottle3DBind } = use3DTilt({
    maxTilt: 8,
    perspective: 1200,
    scale: 1.03,
    speed: 450,
    glare: true
  });

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getProduct(slug);
        if (res.success && res.data) {
          setProduct(res.data);
          setQuantity(1);
        } else {
          setError(res.message || 'Product not found');
        }
      } catch (err) {
        setError('Failed to connect to backend server');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // Keep side WhatsApp widget synced with current fragrance & quantity
  useEffect(() => {
    if (product) {
      setActiveProductInfo({ product, quantity });
    }
    return () => setActiveProductInfo(null);
  }, [product, quantity, setActiveProductInfo]);

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center space-y-4">
        <h2 className="font-serif text-3xl text-white">Fragrance Not Found</h2>
        <p className="text-zinc-400 text-sm">The requested perfume creation could not be located in our catalog.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider rounded-lg hover:bg-luxury-gold-light"
        >
          <FiArrowLeft /> Back to Fragrance Shop
        </Link>
      </div>
    );
  }

  const isSale = product.sale_price !== null && product.sale_price < product.regular_price;
  const catLower = (product.categories || []).map(c => String(c).toLowerCase());
  const slugLower = (product.category_slugs || []).map(s => String(s).toLowerCase());
  const isPremium = catLower.includes('premium') || slugLower.includes('premium');
  const isImpression = catLower.includes('impression') || catLower.includes('impressions') || slugLower.includes('impression');
  const badgeLabel = isPremium ? 'Haute Parfumerie' : isImpression ? 'Signature Impression' : 'Artisan Parfumerie';
  const tierSubtitle = isPremium
    ? 'Haute Parfumerie • Private Reserve'
    : isImpression
    ? 'Signature Impression • Alma Collection'
    : 'Artisan Parfumerie • Classic Line';

  // Derive authentic responsive WebP or exact PNG studio paths
  const { webpFull, fallbackUrl: jpgFull, isExactRaster } = resolveProductMedia(product);

  const handleAddToBag = () => {
    addToCart(product, quantity);
    setAddedFeedback(true);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400 mb-8">
        <Link to="/" className="hover:text-luxury-gold transition-colors">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-luxury-gold transition-colors">Shop</Link>
        <span>/</span>
        <span className="text-luxury-gold font-medium truncate">{product.title || product.name}</span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
        {/* Left Column: Bottle Photography Showcase with Interactive 3D */}
        <div className="lg:col-span-6 space-y-4">
          <div
            ref={bottleRef}
            style={bottle3DStyle}
            {...bottle3DBind}
            className="relative bg-[#0a0a0a] border border-luxury-gold/30 rounded-3xl p-0 aspect-[4/5] flex items-center justify-center overflow-hidden shadow-2xl shadow-yellow-950/20 group cursor-pointer transform-gpu"
          >
            {/* Dynamic Specular Sheen */}
            <div
              className="absolute inset-0 pointer-events-none rounded-3xl z-30"
              style={glareStyle}
            />

            {isSale && (
              <span className="absolute top-4 left-4 z-20 px-3 py-1 bg-red-950/90 border border-red-700 text-red-200 text-xs uppercase font-bold tracking-wider rounded-lg backdrop-blur-sm">
                Special Offer
              </span>
            )}

            {(isPremium || isImpression) && (
              <span className="absolute top-4 right-4 z-20 px-3 py-1 bg-luxury-gold/20 border border-luxury-gold/60 text-yellow-300 text-xs uppercase font-bold tracking-wider rounded-lg backdrop-blur-sm">
                {badgeLabel}
              </span>
            )}

            <picture className="w-full h-full flex items-center justify-center relative z-10">
              {!isExactRaster && <source srcSet={webpFull} type="image/webp" />}
              <SmoothImage
                src={jpgFull}
                alt={`Authentic bottle of ${product.title || product.name}`}
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 cursor-zoom-in block"
                onClick={() => setZoomOpen(true)}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/uploads/executive.jpg';
                }}
              />
            </picture>

            {/* Honest Studio Portrait Label */}
            <div className="absolute bottom-4 left-4 z-20 px-3 py-1 rounded-full bg-luxury-black/80 border border-luxury-gold/30 text-[10px] text-luxury-gold font-medium tracking-wider uppercase backdrop-blur-sm pointer-events-none">
              <span>Boutique Studio Portrait</span>
            </div>

            {/* Zoom Inspection Button */}
            <button
              onClick={() => setZoomOpen(true)}
              className="absolute bottom-4 right-4 z-20 p-2.5 bg-luxury-card/90 border border-luxury-gold/40 hover:border-luxury-gold text-zinc-300 hover:text-luxury-gold rounded-full text-xs flex items-center gap-1.5 transition-colors shadow-lg"
              aria-label="Inspect high resolution image"
            >
              <FiZoomIn className="w-4 h-4" />
              <span className="text-[11px] uppercase tracking-wider hidden sm:inline">Inspect Flacon</span>
            </button>
          </div>

          <p className="text-center text-xs text-zinc-500">
            ✨ {isImpression ? 'Authentic Alma Signature Impression Photography · 50ml Eau de Parfum' : 'Authentic Alma Signature Bottle Photography · Pure Extrait 50ml'}
          </p>
        </div>

        {/* Right Column: Fragrance Profile & Purchase Controls */}
        <Reveal variant="fade-up" delay={100} className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-semibold block mb-2">
              {tierSubtitle}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-tight">
              {product.title || product.name}
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-mono">
              SKU: {product.sku || 'ALM-EXT-100'} • {isImpression ? `${product.concentration || 'Eau de Parfum'} • 50ml` : 'Extrait de Parfum (35% Oil Concentration)'}
            </p>
          </div>

          {/* Pricing */}
          <div className="p-4 bg-luxury-card border border-luxury-border/80 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">Maison Price (PKR)</span>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-luxury-gold">
                Rs. {Number(isSale ? product.sale_price : (product.price || product.regular_price)).toLocaleString()}
              </div>
            </div>
            {isSale && (
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Regular Price</span>
                <span className="font-mono text-base text-zinc-500 line-through">
                  Rs. {Number(product.regular_price).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Narrative / Description */}
          <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line space-y-3">
            {product.description || product.short_description || product.short_desc || 'An exclusive luxury fragrance macerated with 100% pure imported perfume oils for enduring projection and distinction.'}
          </div>

          {/* Stock Notice (Transparent, not claiming unconfirmed inventory) */}
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Available in Atelier • Hand-poured in Small Batches</span>
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs uppercase tracking-wider text-luxury-gold font-medium">Quantity:</span>
              <div className="flex items-center border border-luxury-border rounded-lg bg-luxury-black">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 text-zinc-400 hover:text-white transition-all duration-150 active:scale-90"
                  aria-label="Decrease quantity"
                >
                  <FiMinus className="w-3.5 h-3.5" />
                </button>
                <span key={quantity} className="px-4 font-mono text-sm font-semibold text-white inline-block animate-badge-pop">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 text-zinc-400 hover:text-white transition-all duration-150 active:scale-90"
                  aria-label="Increase quantity"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToBag}
                className={`w-full py-3.5 rounded-lg text-xs font-semibold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] ${
                  addedFeedback
                    ? 'bg-emerald-950/80 border border-emerald-500/70 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                    : 'border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <FiCheckCircle className="w-4 h-4 animate-badge-pop" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <FiShoppingBag />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="btn-sheen w-full py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black rounded-lg text-xs font-semibold uppercase tracking-widest hover:from-luxury-gold-light hover:to-yellow-500 transition-all duration-300 shadow-lg shadow-yellow-900/25 hover:shadow-luxury-gold/25 active:scale-[0.98]"
              >
                Instant Checkout
              </button>
            </div>
          </div>

          {/* Delivery & Assurance Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-luxury-border/60 text-xs">
            <div className="p-3 bg-luxury-black/60 border border-luxury-border/60 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-luxury-gold font-medium">
                <FiTruck /> Free in Karachi
              </div>
              <p className="text-[11px] text-zinc-400">Rs. 250 all other Pakistani cities (3–4 days)</p>
            </div>

            <div className="p-3 bg-luxury-black/60 border border-luxury-border/60 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-luxury-gold font-medium">
                <FiRotateCcw /> 15-Day Trial
              </div>
              <p className="text-[11px] text-zinc-400">Opened bottles eligible if ≤10% consumed</p>
            </div>

            <div className="p-3 bg-luxury-black/60 border border-luxury-border/60 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-luxury-gold font-medium">
                <FiShield /> Pure Oils
              </div>
              <p className="text-[11px] text-zinc-400">Zero synthetic fillers or watered down bases</p>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Tabs: Olfactory Pyramid & Specifications */}
      <Reveal variant="fade-up" delay={80} className="bg-luxury-card border border-luxury-border/80 rounded-2xl p-6 sm:p-10 mb-16">
        <div className="flex border-b border-luxury-border/60 gap-8 mb-8 overflow-x-auto">
          {[
            { id: 'notes', label: 'Olfactory Pyramid' },
            { id: 'craft', label: 'Artisan Craftsmanship' },
            { id: 'shipping', label: 'Logistics & Guarantee' }
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-4 text-xs uppercase tracking-widest font-semibold transition-colors duration-200 whitespace-nowrap ${
                  active ? 'text-luxury-gold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {active && (
                  <motion.span
                    layoutId="product-tab-indicator"
                    transition={{ duration: 0.3, ease: LUXURY_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-luxury-gold"
                  />
                )}
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeTab}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: LUXURY_EASE }}
        >
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-luxury-black/70 border border-luxury-border/60 rounded-xl space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block">Opening Notes</span>
              <h3 className="font-serif text-base text-white">Top Accord</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {product.top_notes || 'Balanced Top Aromatic Opening Crafted with 100% Pure Imported Oils'}
              </p>
              <span className="text-[11px] text-zinc-500 block pt-1">Radiates for first 15–30 minutes</span>
            </div>

            <div className="p-5 bg-luxury-black/70 border border-luxury-border/60 rounded-xl space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block">Heart Bouquet</span>
              <h3 className="font-serif text-base text-white">Heart Accord</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {product.heart_notes || 'Signature Core Perfume Accord Formulated for Refinement'}
              </p>
              <span className="text-[11px] text-zinc-500 block pt-1">Develops between 1–4 hours</span>
            </div>

            <div className="p-5 bg-luxury-black/70 border border-luxury-border/60 rounded-xl space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block">Enduring Soul</span>
              <h3 className="font-serif text-base text-white">Base Accord</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {product.base_notes || 'Warm Long-Lasting Fixatives Crafted for Enduring Sillage'}
              </p>
              <span className="text-[11px] text-zinc-500 block pt-1">Persists on skin &amp; fabric with lasting projection</span>
            </div>
          </div>
        )}

        {activeTab === 'craft' && (
          <div className="space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-3xl">
            <p>
              Each bottle of <strong className="text-white">{product.title || product.name}</strong> is formulated with 100% pure imported perfume oils sourced from premier European and Middle Eastern extraction houses.
            </p>
            <p>
              {isImpression
                ? 'Formulated as part of our Alma Signature Impression Eau de Parfum portfolio, this creation delivers remarkable lasting power, smooth dry-down, and unmistakable everyday sophistication.'
                : 'By hand-pouring at pure Extrait concentration (up to 35% oil to carrier ratio), we eliminate harsh alcoholic top notes, allowing rich natural resins and botanicals to bloom intimately with your body heat.'}
            </p>
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-300 leading-relaxed">
            <div className="space-y-2">
              <h4 className="font-serif text-sm text-luxury-gold font-semibold">Delivery Across Pakistan</h4>
              <p>• Karachi: Complimentary delivery within 1–2 business days.</p>
              <p>• Lahore, Islamabad, Rawalpindi &amp; nationwide: Rs. 250 flat shipping charge (3–4 working days).</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-sm text-luxury-gold font-semibold">15-Day Quality Guarantee</h4>
              <p>• Eligible if no more than 10% of total fragrance has been used for personal testing.</p>
              <p>• Simply submit an application from your account portal to initiate inspection.</p>
            </div>
          </div>
        )}
        </motion.div>
      </Reveal>

      {/* Verified Client Reviews & Olfactory Impressions */}
      <Reveal variant="fade-up" delay={60}>
        <ProductReviews product={product} />
      </Reveal>

      {/* Interactive High Resolution Zoom Modal */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? false : { opacity: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => {
              setZoomOpen(false);
              setLightboxZoomed(false);
            }}
            role="dialog"
            aria-modal="true"
            aria-label="High resolution bottle preview"
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              className="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-10 left-0 right-0 flex items-center justify-between text-xs">
                <span className="text-zinc-400">
                  {lightboxZoomed ? 'Click bottle to reset zoom' : 'Click bottle to inspect closer detail'}
                </span>
                <button
                  onClick={() => {
                    setZoomOpen(false);
                    setLightboxZoomed(false);
                  }}
                  className="text-zinc-400 hover:text-white text-sm flex items-center gap-1.5"
                >
                  <FiX className="w-5 h-5" /> Close Inspection
                </button>
              </div>
              <div className="overflow-hidden rounded-xl border border-luxury-gold/40 bg-[#080808] shadow-2xl">
                <img
                  src={jpgFull}
                  alt={product.title || product.name}
                  onClick={() => setLightboxZoomed((prev) => !prev)}
                  className={`max-h-[78vh] w-auto object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    lightboxZoomed ? 'scale-125 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                  }`}
                />
              </div>
              <span className="text-xs text-luxury-gold mt-3 font-serif">
                {product.title || product.name} — High-Resolution Studio Photography
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetails;
