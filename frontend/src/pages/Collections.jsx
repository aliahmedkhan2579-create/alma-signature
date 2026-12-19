import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiAward, FiFeather, FiStar, FiCheckCircle } from 'react-icons/fi';
import { use3DTilt } from '../hooks/use3DTilt';
import { Reveal, HairlineRule, SmoothImage } from '../components/MotionPrimitives';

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

const FlaconShowcaseCard = ({ img, alt, tierTitle, fragrances, isPremium = true }) => {
  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt: 7,
    perspective: 1000,
    scale: 1.025,
    speed: 450,
    glare: true
  });

  return (
    <div
      ref={ref}
      style={style}
      {...bind}
      className={`relative w-full max-w-md bg-gradient-to-b from-[#1c1c1c] via-[#121212] to-[#0a0a0a] border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center group overflow-hidden shadow-2xl transition-all duration-300 transform-gpu cursor-pointer ${
        isPremium
          ? isHovered ? 'border-luxury-gold/70 shadow-yellow-950/30' : 'border-luxury-gold/30'
          : isHovered ? 'border-luxury-gold/50 shadow-yellow-950/20' : 'border-luxury-border/80'
      }`}
    >
      {/* Dynamic Specular Glare */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl z-30"
        style={glareStyle}
      />

      {/* Ambient Radial Halo */}
      <div
        className={`absolute inset-4 rounded-full pointer-events-none transition-opacity duration-700 blur-2xl ${
          isPremium ? 'bg-radial-gold opacity-20 group-hover:opacity-35' : 'bg-radial-amber opacity-10 group-hover:opacity-25'
        }`}
        style={{
          background: isPremium
            ? 'radial-gradient(circle, rgba(212,175,55,0.4) 0%, rgba(212,175,55,0.05) 50%, transparent 75%)'
            : 'radial-gradient(circle, rgba(236,200,118,0.25) 0%, transparent 70%)'
        }}
      />

      {/* 3D Showcase Flacon */}
      <picture className="relative z-10 w-full aspect-square flex items-center justify-center p-4">
        <source srcSet={img} type="image/webp" />
        <img
          src={img}
          alt={alt}
          className="max-h-[300px] w-auto object-contain filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.95)] group-hover:scale-105 transition-transform duration-500"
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
};

export const Collections = () => {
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

        {/* 1. Sophisticated Luxury Hero Section */}
        <Reveal variant="fade-up" as="section" className="text-center relative max-w-3xl mx-auto space-y-6 pt-4">
          {/* Subtle Ambient Radial Glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-luxury-gold/10 rounded-full blur-[90px] pointer-events-none"
            aria-hidden="true"
          />

          {/* Maison Master Logo */}
          <div className="flex justify-center mb-3">
            <img
              src={masterLogo}
              alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
              className="w-[130px] sm:w-[140px] max-w-[145px] h-auto mx-auto object-contain filter drop-shadow-[0_3px_12px_rgba(212,175,55,0.35)]"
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
        </Reveal>

        <HairlineRule className="max-w-lg mx-auto" />

        {/* 2. Dual Distinct Collection Showcases */}
        <div className="space-y-16 lg:space-y-24">

          {/* Collection 1: Premium Collection */}
          <Reveal variant="fade-up" delay={60}>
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
                    className="btn-sheen inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 transition-all duration-300 shadow-xl shadow-yellow-900/30 active:scale-[0.98] group"
                  >
                    <span>Explore Premium Perfumes</span>
                    <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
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
          </Reveal>

          {/* Collection 2: Classic Collection */}
          <Reveal variant="fade-up" delay={80}>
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
                    className="inline-flex items-center gap-3 px-8 py-4 border border-luxury-gold/80 bg-luxury-card/80 text-zinc-100 font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:border-luxury-gold hover:text-luxury-gold hover:bg-luxury-gold/10 transition-all shadow-md active:scale-[0.99] group"
                  >
                    <span>Explore Classic Impressions</span>
                    <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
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
          </Reveal>

        </div>

        {/* 3. Navigation Call to Action */}
        <Reveal variant="fade-up" delay={100}>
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
              className="group inline-flex items-center gap-2 px-7 py-3.5 bg-luxury-gold/15 border border-luxury-gold text-luxury-gold font-semibold text-xs uppercase tracking-widest rounded-lg hover:bg-luxury-gold hover:text-luxury-black transition-all duration-300 active:scale-95"
            >
              <span>View All Fragrances in Shop</span>
              <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        </Reveal>

      </div>
    </div>
  );
};

export default Collections;
