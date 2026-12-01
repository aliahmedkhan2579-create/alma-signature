import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { use3DTilt } from '../hooks/use3DTilt';
import { FiShoppingBag, FiTruck, FiShield, FiRotateCcw, FiPlus, FiMinus, FiArrowLeft, FiZoomIn, FiX, FiCheckCircle } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import ProductReviews from '../components/ProductReviews';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, setIsCartOpen, setActiveProductInfo, selectedCity } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('notes'); // 'notes', 'craft', 'shipping'
  const [zoomOpen, setZoomOpen] = useState(false);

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
    return (
      <div className="py-24 text-center text-luxury-gold animate-pulse text-sm uppercase tracking-widest">
        Loading Olfactory Profile...
      </div>
    );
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
  const isPremium = product.categories && product.categories.some(c => c.toLowerCase() === 'premium');

  // Derive responsive WebP paths
  const baseImg = product.image || product.thumbnail || 'executive.jpg';
  const nameWithoutExt = baseImg.replace(/\.[^/.]+$/, "");
  const webpFull = `/uploads/${nameWithoutExt}.webp`;
  const jpgFull = `/uploads/${baseImg}`;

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
            className="relative bg-gradient-to-b from-[#141414] via-[#0d0d0d] to-[#080808] border border-luxury-gold/30 rounded-3xl p-8 sm:p-12 aspect-square flex items-center justify-center overflow-hidden shadow-2xl shadow-yellow-950/20 group cursor-pointer transform-gpu"
          >
            {/* Dynamic Specular Sheen */}
            <div
              className="absolute inset-0 pointer-events-none rounded-3xl z-30"
              style={glareStyle}
            />

            {/* Ambient gold glow halo */}
            <div
              className="absolute inset-8 rounded-full pointer-events-none transition-opacity duration-700 blur-3xl opacity-20 group-hover:opacity-35"
              style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.4) 0%, rgba(212,175,55,0.05) 50%, transparent 75%)' }}
            />

            {isSale && (
              <span className="absolute top-4 left-4 z-20 px-3 py-1 bg-red-950/90 border border-red-700 text-red-200 text-xs uppercase font-bold tracking-wider rounded-lg backdrop-blur-sm">
                Special Offer
              </span>
            )}

            {isPremium && (
              <span className="absolute top-4 right-4 z-20 px-3 py-1 bg-luxury-gold/20 border border-luxury-gold/60 text-yellow-300 text-xs uppercase font-bold tracking-wider rounded-lg backdrop-blur-sm">
                Haute Parfumerie
              </span>
            )}

            <picture className="w-full h-full flex items-center justify-center relative z-10">
              <source srcSet={webpFull} type="image/webp" />
              <img
                src={jpgFull}
                alt={`Authentic bottle of ${product.title || product.name}`}
                className="max-h-[460px] w-auto object-contain filter drop-shadow-[0_25px_35px_rgba(0,0,0,0.98)] transition-transform duration-700 group-hover:scale-105 cursor-zoom-in"
                onClick={() => setZoomOpen(true)}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/uploads/executive.jpg';
                }}
              />
            </picture>

            {/* 3D Showcase Badge */}
            <div className="absolute bottom-4 left-4 z-20 px-3 py-1 rounded-full bg-luxury-black/80 border border-luxury-gold/30 text-[10px] text-luxury-gold font-medium tracking-wider uppercase backdrop-blur-sm pointer-events-none">
              <span>Interactive 3D Stage</span>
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
            ✨ Authentic Alma Signature Bottle Photography · Pure Extrait 50ml
          </p>
        </div>

        {/* Right Column: Fragrance Profile & Purchase Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-semibold block mb-2">
              {isPremium ? 'Haute Parfumerie • Private Reserve' : 'Artisan Parfumerie • Classic Line'}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-tight">
              {product.title || product.name}
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-mono">
              SKU: {product.sku || 'ALM-EXT-100'} • Extrait de Parfum (35% Oil Concentration)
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
                  className="p-2.5 text-zinc-400 hover:text-white transition-colors"
                  aria-label="Decrease quantity"
                >
                  <FiMinus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 font-mono text-sm font-semibold text-white">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 text-zinc-400 hover:text-white transition-colors"
                  aria-label="Increase quantity"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => addToCart(product, quantity)}
                className="w-full py-3.5 border border-luxury-gold text-luxury-gold rounded-lg text-xs font-semibold uppercase tracking-widest hover:bg-luxury-gold hover:text-luxury-black transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <FiShoppingBag /> Add to Bag
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black rounded-lg text-xs font-semibold uppercase tracking-widest hover:from-luxury-gold-light hover:to-yellow-500 transition-all shadow-lg shadow-yellow-900/25 active:scale-[0.99]"
              >
                Instant Checkout
              </button>
            </div>

            <a
              href={buildWhatsAppUrl({
                activeProductInfo: { product, quantity },
                selectedCity,
                user,
                currentUrl: typeof window !== 'undefined' ? window.location.href : ''
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 bg-[#25D366]/15 border border-[#25D366]/60 text-[#25D366] hover:bg-[#25D366] hover:text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <FaWhatsapp className="w-4 h-4" />
              <span>Order Directly on WhatsApp (Auto-Fill Details)</span>
            </a>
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
        </div>
      </div>

      {/* Tabs: Olfactory Pyramid & Specifications */}
      <div className="bg-luxury-card border border-luxury-border/80 rounded-2xl p-6 sm:p-10 mb-16">
        <div className="flex border-b border-luxury-border/60 gap-8 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('notes')}
            className={`pb-4 text-xs uppercase tracking-widest font-semibold transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'notes' ? 'border-luxury-gold text-luxury-gold' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Olfactory Pyramid
          </button>
          <button
            onClick={() => setActiveTab('craft')}
            className={`pb-4 text-xs uppercase tracking-widest font-semibold transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'craft' ? 'border-luxury-gold text-luxury-gold' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Artisan Craftsmanship
          </button>
          <button
            onClick={() => setActiveTab('shipping')}
            className={`pb-4 text-xs uppercase tracking-widest font-semibold transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'shipping' ? 'border-luxury-gold text-luxury-gold' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Logistics &amp; Guarantee
          </button>
        </div>

        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-luxury-black/70 border border-luxury-border/60 rounded-xl space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block">Opening Notes</span>
              <h3 className="font-serif text-base text-white">Top Accord</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {product.top_notes || 'Zesty Italian Bergamot, Pink Peppercorn, Crisp French Apple'}
              </p>
              <span className="text-[11px] text-zinc-500 block pt-1">Radiates for first 15–30 minutes</span>
            </div>

            <div className="p-5 bg-luxury-black/70 border border-luxury-border/60 rounded-xl space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block">Heart Bouquet</span>
              <h3 className="font-serif text-base text-white">Heart Accord</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {product.heart_notes || 'Smoky Birch Wood, Moroccan Jasmine, Patchouli Resins'}
              </p>
              <span className="text-[11px] text-zinc-500 block pt-1">Develops between 1–4 hours</span>
            </div>

            <div className="p-5 bg-luxury-black/70 border border-luxury-border/60 rounded-xl space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold block">Enduring Soul</span>
              <h3 className="font-serif text-base text-white">Base Accord</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {product.base_notes || 'Aged Grey Ambergris, Pure Musk, Oakmoss, Warm Vanilla'}
              </p>
              <span className="text-[11px] text-zinc-500 block pt-1">Persists on skin &amp; fabric for 12–16+ hours</span>
            </div>
          </div>
        )}

        {activeTab === 'craft' && (
          <div className="space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-3xl">
            <p>
              Each bottle of <strong className="text-white">{product.title || product.name}</strong> is formulated with 100% pure imported perfume oils sourced from premier European and Middle Eastern extraction houses.
            </p>
            <p>
              By hand-pouring at pure Extrait concentration (up to 35% oil to carrier ratio), we eliminate harsh alcoholic top notes, allowing rich natural resins and botanicals to bloom intimately with your body heat.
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
      </div>

      {/* Verified Client Reviews & Olfactory Impressions */}
      <ProductReviews product={product} />

      {/* Interactive High Resolution Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setZoomOpen(false)}
              className="absolute -top-10 right-0 text-zinc-400 hover:text-white text-sm flex items-center gap-1.5"
            >
              <FiX className="w-5 h-5" /> Close Inspection
            </button>
            <img
              src={jpgFull}
              alt={product.title || product.name}
              className="max-h-[80vh] w-auto object-contain rounded-xl border border-luxury-gold/40 shadow-2xl drop-shadow-[0_20px_40px_rgba(212,175,55,0.2)]"
            />
            <span className="text-xs text-luxury-gold mt-3 font-serif">
              {product.title || product.name} — Full High-Resolution Studio Photography
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
