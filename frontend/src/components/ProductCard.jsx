import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiEye, FiCheck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { use3DTilt } from '../hooks/use3DTilt';
import { SmoothImage } from './MotionPrimitives';

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);

  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt: 5,
    perspective: 950,
    scale: 1.015,
    speed: 420,
    glare: true
  });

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
  const isPremium = product.categories && product.categories.some(c => c.toLowerCase() === 'premium');

  // Derive responsive WebP paths
  const baseImg = product.image || product.thumbnail || 'executive.jpg';
  const nameWithoutExt = baseImg.replace(/\.[^/.]+$/, "");
  const webp300 = `/uploads/${nameWithoutExt}-300w.webp`;
  const webp600 = `/uploads/${nameWithoutExt}-600w.webp`;
  const jpgFull = `/uploads/${baseImg}`;

  return (
    <div
      ref={ref}
      style={style}
      {...bind}
      className={`group relative bg-gradient-to-b from-[#131313] via-[#0f0f0f] to-[#0a0a0a] border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-xl transform-gpu hover:-translate-y-1 ${
        isHovered
          ? 'border-luxury-gold/75 shadow-2xl shadow-yellow-950/25'
          : 'border-luxury-border/80 hover:border-luxury-gold/45'
      }`}
    >
      {/* Dynamic Specular Sheen Overlay */}
      <div
        className="absolute inset-0 pointer-events-none rounded-2xl z-30"
        style={glareStyle}
      />

      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-luxury-black/90 border border-luxury-gold/40 text-luxury-gold backdrop-blur-md transition-colors duration-300 group-hover:border-luxury-gold/70">
          {isPremium ? 'Haute Parfumerie' : 'Artisan Parfumerie'}
        </span>

        {isSale && (
          <span className="px-2 py-0.5 bg-red-950/90 border border-red-700/80 text-red-200 text-[10px] uppercase font-bold tracking-wider rounded transition-transform duration-300 group-hover:scale-105">
            Special Offer
          </span>
        )}
      </div>

      {/* Flacon Showcase Stage */}
      <Link
        to={`/product/${product.slug}`}
        className="block bg-[#0b0b0b] aspect-[4/5] p-0 relative overflow-hidden flex items-center justify-center cursor-pointer"
        aria-label={`View ${product.title || product.name}`}
      >
        {/* Ambient Halo Behind Bottle */}
        <div
          className={`absolute inset-6 rounded-full pointer-events-none transition-opacity duration-500 blur-xl ${
            isHovered ? 'opacity-30' : 'opacity-10'
          }`}
          style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.38) 0%, transparent 70%)' }}
        />

        <picture className="w-full h-full flex items-center justify-center relative z-10">
          <source
            srcSet={`${webp300} 300w, ${webp600} 600w`}
            sizes="(max-width: 640px) 95vw, (max-width: 1024px) 48vw, 25vw"
            type="image/webp"
          />
          <SmoothImage
            src={webp600}
            alt={`Authentic bottle of ${product.title || product.name} Extrait de Parfum`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] block"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = jpgFull;
            }}
          />
        </picture>
      </Link>

      {/* Product Details Section (Always visible, never hidden) */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4 bg-gradient-to-b from-[#0e0e0e] to-[#090909] border-t border-luxury-border/60 relative z-20 transition-colors duration-300 group-hover:border-luxury-gold/30">
        <div className="space-y-1.5">
          <h3 className="font-serif text-base sm:text-lg text-white font-normal group-hover:text-luxury-gold-light transition-colors duration-300 line-clamp-1">
            <Link to={`/product/${product.slug}`}>
              {product.title || product.name}
            </Link>
          </h3>
          
          <p className="text-zinc-400 text-xs line-clamp-1">
            {product.top_notes ? `Notes: ${product.top_notes}` : '100% Pure Imported Perfume Oils · 50ml'}
          </p>
        </div>

        {/* Pricing from Database */}
        <div className="pt-2 border-t border-luxury-border/40 flex items-baseline justify-between">
          <div>
            <div className="font-mono text-base sm:text-lg font-bold text-luxury-gold transition-colors duration-300 group-hover:text-luxury-gold-light">
              Rs. {Number(isSale ? product.sale_price : (product.price || product.regular_price)).toLocaleString()}
            </div>
            {isSale && (
              <span className="text-[11px] text-zinc-500 line-through font-mono">
                Rs. {Number(product.regular_price).toLocaleString()}
              </span>
            )}
          </div>
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
            50ml Extrait
          </span>
        </div>

        {/* Action Controls: Dual Buttons (Add to Cart + View Details) */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            to={`/product/${product.slug}`}
            className="py-2.5 px-3 bg-luxury-card border border-luxury-border/80 hover:border-luxury-gold/70 text-zinc-300 hover:text-luxury-gold rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 active:scale-[0.97]"
          >
            <FiEye className="w-3.5 h-3.5" />
            <span>Details</span>
          </Link>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title || product.name} to Shopping Bag`}
            className={`btn-sheen py-2.5 px-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 shadow-md active:scale-[0.97] ${
              justAdded
                ? 'bg-emerald-500 text-black shadow-emerald-950/40'
                : 'bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black hover:from-luxury-gold-light hover:to-yellow-500 shadow-yellow-950/30'
            }`}
          >
            {justAdded ? (
              <>
                <FiCheck className="w-3.5 h-3.5 animate-badge-pop" />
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
