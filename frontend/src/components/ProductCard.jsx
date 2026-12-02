import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiEye, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { use3DTilt } from '../hooks/use3DTilt';

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt: 6,
    perspective: 900,
    scale: 1.02,
    speed: 400,
    glare: true
  });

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
      className={`group relative bg-gradient-to-b from-[#131313] via-[#0f0f0f] to-[#0a0a0a] border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-xl transform-gpu ${
        isHovered
          ? 'border-luxury-gold/70 shadow-2xl shadow-yellow-950/20'
          : 'border-luxury-border/80 hover:border-luxury-gold/40'
      }`}
    >
      {/* Dynamic Specular Sheen Overlay */}
      <div
        className="absolute inset-0 pointer-events-none rounded-2xl z-30"
        style={glareStyle}
      />

      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-luxury-black/90 border border-luxury-gold/40 text-luxury-gold backdrop-blur-md">
          {isPremium ? 'Haute Parfumerie' : 'Artisan Parfumerie'}
        </span>

        {isSale && (
          <span className="px-2 py-0.5 bg-red-950/90 border border-red-700/80 text-red-200 text-[10px] uppercase font-bold tracking-wider rounded">
            Special Offer
          </span>
        )}
      </div>

      {/* Flacon Showcase Stage */}
      <Link
        to={`/product/${product.slug}`}
        className="block bg-gradient-to-b from-[#161616] to-[#0c0c0c] aspect-square p-6 relative overflow-hidden flex items-center justify-center cursor-pointer"
        aria-label={`View ${product.title || product.name}`}
      >
        {/* Ambient Halo Behind Bottle */}
        <div
          className={`absolute inset-8 rounded-full pointer-events-none transition-opacity duration-500 blur-xl ${
            isHovered ? 'opacity-30' : 'opacity-10'
          }`}
          style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.4) 0%, transparent 70%)' }}
        />

        <picture className="w-full h-full flex items-center justify-center relative z-10">
          <source
            srcSet={`${webp300} 300w, ${webp600} 600w`}
            sizes="(max-width: 640px) 260px, 280px"
            type="image/webp"
          />
          <img
            src={webp300}
            alt={`Authentic bottle of ${product.title || product.name} Extrait de Parfum`}
            loading="lazy"
            decoding="async"
            className="w-full h-full max-h-[240px] sm:max-h-[260px] object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = jpgFull;
            }}
          />
        </picture>
      </Link>

      {/* Product Details Section (Always visible, never hidden) */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4 bg-gradient-to-b from-[#0e0e0e] to-[#090909] border-t border-luxury-border/60 relative z-20">
        <div className="space-y-1.5">
          <h3 className="font-serif text-base sm:text-lg text-white font-normal hover:text-luxury-gold transition-colors line-clamp-1">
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
            50ml Extrait
          </span>
        </div>

        {/* Action Controls: Dual Buttons (Add to Cart + View Details) */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            to={`/product/${product.slug}`}
            className="py-2.5 px-3 bg-luxury-card border border-luxury-border/80 hover:border-luxury-gold/60 text-zinc-300 hover:text-luxury-gold rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 active:scale-98"
          >
            <FiEye className="w-3.5 h-3.5" />
            <span>Details</span>
          </Link>

          <button
            onClick={() => addToCart(product, 1)}
            aria-label={`Add ${product.title || product.name} to Shopping Bag`}
            className="py-2.5 px-3 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black rounded-xl text-xs font-semibold uppercase tracking-wider hover:from-luxury-gold-light hover:to-yellow-500 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-yellow-950/30 active:scale-98"
          >
            <FiShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
