import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiAward, FiFeather, FiStar, FiCheckCircle } from 'react-icons/fi';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/MotionPrimitives';

// Assets
import masterLogo from '../assets/alma-master-logo-tight.webp';
import executiveWebp from '../assets/executive.webp';
import royalValeWebp from '../assets/royal-vale.webp';
import casaromaWebp from '../assets/casaroma.webp';
import extremeBlackWebp from '../assets/extreme-black.webp';
import millionaireWebp from '../assets/millionaire.webp';
import blueSecretsWebp from '../assets/blue-secrets.webp';
import dreamNightWebp from '../assets/dream-night.webp';
import mauveWebp from '../assets/mauve.webp';
import senoritaWebp from '../assets/senorita.webp';

const FlaconShowcaseCard = ({ img, alt, tierTitle, fragrances, isPremium = true }) => (
  <div
    className={`luxury-hero-stage relative w-full max-w-md bg-gradient-to-b from-[#1c1c1c] via-[#121212] to-[#0a0a0a] border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center overflow-hidden shadow-2xl transition-colors duration-250 ${
      isPremium ? 'border-luxury-gold/30 hover:border-luxury-gold/55' : 'border-luxury-border/80 hover:border-luxury-gold/45'
    }`}
  >
    {/* Showcase Flacon */}
    <picture className="relative z-10 w-full aspect-square flex items-center justify-center p-4">
      <source srcSet={img} type="image/webp" />
      <img
        src={img}
        alt={alt}
        className="luxury-hero-img max-h-[300px] w-auto object-contain"
      />
    </picture>

    <div className="relative z-10 text-center mt-3 space-y-1">
      <span className="text-xs uppercase tracking-widest text-luxury-gold font-semibold block">
        {tierTitle}
      </span>
      <span className="text-sm font-serif text-zinc-200 block">
        {fragrances}
      </span>
    </div>

    {/* Authentic Studio Portrait Badge */}
    <div className="absolute top-4 right-4 z-20 px-2.5 py-0.5 rounded-full bg-luxury-black/80 border border-luxury-gold/30 text-[9px] text-luxury-gold font-medium tracking-wider uppercase backdrop-blur-sm pointer-events-none">
      <span>Maison Portrait</span>
    </div>
  </div>
);

const isOriginalSignatureProduct = (product) => {
  const tokens = [
    ...(product?.category_slugs || []),
    ...(product?.categories || [])
  ].map((c) => String(c).toLowerCase().trim());
  return !tokens.includes('impression') && !tokens.includes('impressions');
};

export const Collections = () => {
  const [signatureProducts, setSignatureProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTier, setActiveTier] = useState('all');

  useEffect(() => {
    let mounted = true;
    api.getProducts()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data)) {
          setSignatureProducts(res.data.filter(isOriginalSignatureProduct));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const displayedSignatureProducts = useMemo(() => {
    if (activeTier === 'all') return signatureProducts;
    return signatureProducts.filter((p) => {
      const tokens = [
        ...(p.category_slugs || []),
        ...(p.categories || [])
      ].map((c) => String(c).toLowerCase().trim());
      return tokens.includes(activeTier);
    });
  }, [signatureProducts, activeTier]);

  const premiumPerfumes = [
    { name: 'Executive', img: executiveWebp, tag: 'Signature Extrait' },
    { name: 'Royal Vale', img: royalValeWebp, tag: 'Aristocratic Blend' },
    { name: 'Casaroma', img: casaromaWebp, tag: 'Warm Spiced Amber' },
    { name: 'Extreme Black', img: extremeBlackWebp, tag: 'Intense Woods' },
    { name: 'Millionaire', img: millionaireWebp, tag: 'Opulent Sillage' }
  ];

  const classicPerfumes = [
    { name: 'Blue Secret', img: blueSecretsWebp, tag: 'Aquatic Citrus' },
    { name: 'Dream Night', img: dreamNightWebp, tag: 'Velvet Florals' },
    { name: 'Mauve', img: mauveWebp, tag: 'Gentle Powder Accord' },
    { name: 'Senorita', img: senoritaWebp, tag: 'Radiant Fruity Amber' }
  ];

  return (
    <div className="bg-[#070707] text-white min-h-screen py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-20 lg:space-y-28">

        {/* 1. Luxury Hero Section */}
        <section className="text-center relative max-w-3xl mx-auto space-y-6 pt-4">
          {/* Maison Master Logo */}
          <div className="flex justify-center mb-3">
            <img
              src={masterLogo}
              alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
              className="w-[130px] sm:w-[140px] max-w-[145px] h-auto mx-auto object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase">
            <FiStar className="w-3.5 h-3.5" />
            <span>Pure Extrait de Parfum Portfolios</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal tracking-tight leading-[1.15]">
            Discover Our <span className="text-gradient font-medium">Collections</span>
          </h1>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Alma Signature organizes its creations into two distinct fragrance tiers. Each flacon is crafted with 100% pure imported perfume oils formulated for persistent luxury projection across Pakistan.
          </p>
        </section>

        <div className="h-px bg-gradient-to-r from-transparent via-luxury-gold/40 to-transparent max-w-lg mx-auto" aria-hidden="true" />

        {/* 1.5 Signature Tiers Product Grid (Strictly the 9 Original Alma Signature Creations) */}
        <section aria-labelledby="signature-tiers-grid-heading" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-luxury-border/70 pb-5">
            <div className="space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.22em] text-luxury-gold font-semibold block">
                Signature Tiers Collection
              </span>
              <h2 id="signature-tiers-grid-heading" className="font-serif text-2xl sm:text-3xl text-white font-normal">
                Original Alma Signature Extraits
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400">
                Showing {displayedSignatureProducts.length} original Extrait de Parfum {displayedSignatureProducts.length === 1 ? 'creation' : 'creations'} across our Premium and Classic tiers.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { slug: 'all', label: `All Signature (${signatureProducts.length})` },
                { slug: 'premium', label: 'Premium Perfumes (5)' },
                { slug: 'classic', label: 'Classic Impressions (4)' }
              ].map((tab) => {
                const isActive = activeTier === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    onClick={() => setActiveTier(tab.slug)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors duration-200 ${
                      isActive
                        ? 'bg-luxury-gold text-luxury-black border-luxury-gold'
                        : 'bg-[#171717] text-zinc-300 border-luxury-border hover:border-luxury-gold/60 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <ProductCardSkeleton count={3} gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedSignatureProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* 2. Dual Distinct Collection Showcases */}
        <div className="space-y-16 lg:space-y-24">

          {/* Collection 1: Premium Collection */}
          <section
            aria-labelledby="premium-heading"
            className="relative bg-gradient-to-b from-[#141414] via-[#0f0f0f] to-[#090909] border border-luxury-gold/40 rounded-3xl overflow-hidden shadow-2xl shadow-yellow-950/20"
          >
            {/* Top Gold Accent Line */}
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-luxury-gold to-transparent" />

            <div className="p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              
              {/* Left Column: Collection Narrative & Details */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold rounded-full text-[11px] font-semibold uppercase tracking-wider">
                  <FiAward className="w-3.5 h-3.5" />
                  <span>Private Reserve Tier</span>
                </div>

                <h2 id="premium-heading" className="font-serif text-3xl sm:text-4xl text-white font-normal leading-tight">
                  The <span className="text-gradient">Premium Perfumes</span>
                </h2>

                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                  Our zenith of perfumery art. Handcrafted with dense aged agarwood, dark smoky ambers, rare spices, and rich leather accords. Formulated at pure Extrait de Parfum concentration for maximum persistent sillage, designed for evening distinction and landmark occasions.
                </p>

                {/* Verified Characteristic Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-zinc-300">
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>100% Pure Imported Perfume Oils</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>Pure Extrait Concentration</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>Persistent Projection (12+ Hours)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>Free Delivery in Karachi</span>
                  </div>
                </div>

                {/* Fragrance Lineup Preview Pills */}
                <div className="pt-2">
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400 block mb-2 font-medium">
                    Masterpiece Creations:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {premiumPerfumes.map((perfume) => (
                      <span
                        key={perfume.name}
                        className="px-3 py-1 rounded-md bg-luxury-black/80 border border-luxury-gold/30 text-zinc-200 text-xs font-medium"
                      >
                        {perfume.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Call to Action Button */}
                <div className="pt-4">
                  <Link
                    to="/collection/premium"
                    className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl border border-luxury-gold/40 hover:brightness-105 transition-[filter,transform] duration-200 active:scale-[0.99] group"
                  >
                    <span>Explore Premium Perfumes</span>
                    <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Visual Showcase Portrait */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <FlaconShowcaseCard
                  img={executiveWebp}
                  alt="Premium Collection Showcase: Executive Extrait de Parfum"
                  tierTitle="Haute Parfumerie"
                  fragrances="Executive · Royal Vale · Extreme Black · Casaroma · Millionaire"
                  isPremium={true}
                />
              </div>

            </div>
          </section>

          {/* Collection 2: Classic Collection */}
          <section
            aria-labelledby="classic-heading"
            className="relative bg-gradient-to-b from-[#121212] via-[#0e0e0e] to-[#080808] border border-luxury-border/80 rounded-3xl overflow-hidden shadow-xl"
          >
            {/* Top Subtle Border */}
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-zinc-600 to-transparent" />

            <div className="p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              
              {/* Left Column: Collection Narrative & Details */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded-full text-[11px] font-semibold uppercase tracking-wider">
                  <FiFeather className="w-3.5 h-3.5" />
                  <span>Everyday Signature Tier</span>
                </div>

                <h2 id="classic-heading" className="font-serif text-3xl sm:text-4xl text-white font-normal leading-tight">
                  The <span className="text-gradient">Classic Impressions</span>
                </h2>

                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                  Lighter, dewy, and effortlessly versatile. Formulated with crisp Italian citrus, velvety florals, aquatic accords, and delicate powdery musks. Designed for daily wear, workplace poise, and daytime elegance in all seasons.
                </p>

                {/* Verified Characteristic Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-zinc-300">
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>100% Pure Imported Perfume Oils</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>Balanced Daily Longevity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>Versatile Office & Casual Scents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                    <span>Flat Rs. 250 Nationwide Delivery</span>
                  </div>
                </div>

                {/* Fragrance Lineup Preview Pills */}
                <div className="pt-2">
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400 block mb-2 font-medium">
                    Signature Creations:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {classicPerfumes.map((perfume) => (
                      <span
                        key={perfume.name}
                        className="px-3 py-1 rounded-md bg-luxury-black/80 border border-luxury-border text-zinc-200 text-xs font-medium"
                      >
                        {perfume.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Call to Action Button */}
                <div className="pt-4">
                  <Link
                    to="/collection/classic"
                    className="inline-flex items-center gap-3 px-8 py-4 border border-luxury-gold/80 bg-luxury-card/80 text-zinc-100 font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:border-luxury-gold hover:text-luxury-gold hover:bg-luxury-gold/10 transition-[color,border-color,background-color,transform] duration-200 active:scale-[0.99] group"
                  >
                    <span>Explore Classic Impressions</span>
                    <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Visual Showcase Portrait */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <FlaconShowcaseCard
                  img={blueSecretsWebp}
                  alt="Classic Collection Showcase: Blue Secret Extrait de Parfum"
                  tierTitle="Artisan Parfumerie"
                  fragrances="Blue Secret · Mauve · Dream Night · Senorita"
                  isPremium={false}
                />
              </div>

            </div>
          </section>

        </div>

        {/* 3. Navigation Call to Action */}
        <div className="bg-gradient-to-r from-luxury-card via-[#1c1c1c] to-luxury-card border border-luxury-border/80 rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <h3 className="font-serif text-xl sm:text-2xl text-white font-normal">
            Looking for a Specific Fragrance Profile?
          </h3>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-lg mx-auto">
            Browse our full catalog with advanced filters for masculine, feminine, and unisex perfume notes.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 px-7 py-3.5 bg-luxury-gold/15 border border-luxury-gold text-luxury-gold font-semibold text-xs uppercase tracking-widest rounded-lg hover:bg-luxury-gold hover:text-luxury-black transition-[background-color,color,transform] duration-200 active:scale-[0.99]"
            >
              <span>View All Fragrances in Shop</span>
              <FiArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Collections;
