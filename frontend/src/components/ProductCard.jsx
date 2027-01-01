import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiEye, FiCheck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { SmoothImage } from './MotionPrimitives';
import { resolveProductMedia } from '../utils/productAssets';

export const ProductCard = ({ product, showBestSellerBadge = false }) => {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleQuickAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1500);
  };

  const isSale = product.sale_price !== null && product.sale_price < product.regular_price;
  const catLower = (product.categories || []).map(c => String(c).toLowerCase());
  const slugLower = (product.category_slugs || []).map(s => String(s).toLowerCase());
  const isPremium = catLower.includes('premium') || slugLower.includes('premium');
  const isImpression = catLower.includes('impression') || catLower.includes('impressions') || slugLower.includes('impression');
  const tierLabel = isPremium ? 'Haute Parfumerie' : isImpression ? 'Signature Impression' : 'Artisan Parfumerie';

  // Derive authentic responsive WebP or exact PNG paths via bundled asset registry
  const { webp300, webp600, fallbackUrl: jpgFull, isExactRaster } = resolveProductMedia(product);

  return (
    <div className="luxury-card group relative bg-gradient-to-b from-[#131313] via-[#0e0e0e] to-[#090909] border border-luxury-border/80 rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
        <div className="flex flex-col items-start gap-1.5 min-w-0">
          {showBestSellerBadge && (
            <span className="px-2 py-0.5 bg-luxury-black/90 border border-luxury-gold/70 text-luxury-gold text-[10px] uppercase font-bold tracking-wider rounded whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              BEST SELLER
            </span>
          )}
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-luxury-black/90 border border-luxury-gold/40 text-luxury-gold">
            {tierLabel}
          </span>
        </div>

        {isSale && (
          <span className="px-2 py-0.5 bg-red-950/90 border border-red-700/80 text-red-200 text-[10px] uppercase font-bold tracking-wider rounded shrink-0">
            Special Offer
          </span>
        )}
      </div>

      {/* Flacon Showcase Stage */}
      <Link
        to={`/product/${product.slug}`}
        className="block bg-[#0a0a0a] aspect-[4/5] p-0 relative overflow-hidden flex items-center justify-center cursor-pointer"
        aria-label={`View ${product.title || product.name}`}
      >
        <picture className="w-full h-full flex items-center justify-center relative z-10">
          {!isExactRaster && (
            <source
              srcSet={`${webp300} 300w, ${webp600} 600w`}
              sizes="(max-width: 640px) 95vw, (max-width: 1024px) 48vw, 25vw"
              type="image/webp"
            />
          )}
          <SmoothImage
            src={webp600}
            alt={`Authentic bottle of ${product.title || product.name} ${isImpression ? 'Eau de Parfum' : 'Extrait de Parfum'}`}
            loading="lazy"
            decoding="async"
            className="luxury-card-img w-full h-full object-contain block"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = jpgFull;
            }}
          />
        </picture>
      </Link>

      {/* Product Details Section (steady typography & pricing) */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4 bg-gradient-to-b from-[#0e0e0e] to-[#080808] border-t border-luxury-border/60 relative z-20">
        <div className="space-y-1.5">
          <h3 className="font-serif text-base sm:text-lg text-white font-normal leading-snug">
            <Link to={`/product/${product.slug}`} className="hover:text-luxury-gold-light transition-colors duration-200">
              {product.title || product.name}
            </Link>
          </h3>

          <p className="text-zinc-400 text-xs line-clamp-1">
            {product.top_notes ? `Notes: ${product.top_notes}` : '100% Pure Imported Perfume Oils · 50ml'}
          </p>
        </div>

        {/* Pricing */}
        <div className="pt-2 border-t border-luxury-border/40 flex items-baseline justify-between">
          <div>
            <div className="font-mono text-base sm:text-lg font-bold text-luxury-gold">
              Rs. {Number(isSale ? product.sale_price : (product.price || product.regular_price)).toLocaleString()}
            </div>
            {isSale && (
              <span className="text-[11px] text-zinc-500 line-through font-mono">
                Rs. {Number(product.regular_price).toLocaleString()}
              </span>
            )}
          </div>
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
            {isImpression ? '50ml EDP' : '50ml Extrait'}
          </span>
        </div>

        {/* Dual Action Controls */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            to={`/product/${product.slug}`}
            className="py-2.5 px-3 bg-luxury-card border border-luxury-border/80 hover:border-luxury-gold/65 text-zinc-300 hover:text-luxury-gold rounded-xl text-xs font-semibold uppercase tracking-wider transition-[color,border-color,transform] duration-200 flex items-center justify-center gap-1.5 active:scale-[0.99]"
          >
            <FiEye className="w-3.5 h-3.5" />
            <span>Details</span>
          </Link>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title || product.name} to Shopping Bag`}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-[background-color,border-color,color,filter,transform] duration-200 flex items-center justify-center gap-1.5 active:scale-[0.99] ${
              justAdded
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-gradient-to-r from-luxury-gold to-yellow-600 border-luxury-gold/40 text-luxury-black hover:brightness-105'
            }`}
          >
            {justAdded ? (
              <>
                <FiCheck className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <FiShoppingBag className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
