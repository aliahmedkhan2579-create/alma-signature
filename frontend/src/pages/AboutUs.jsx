import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiShield, FiAward, FiClock, FiStar, FiCheckCircle } from 'react-icons/fi';
import { use3DTilt } from '../hooks/use3DTilt';
import { Reveal } from '../components/MotionPrimitives';

// Assets
import masterLogo from '../assets/alma-master-logo-tight.webp';
import royalValeWebp from '../assets/royal-vale.webp';
import executiveWebp from '../assets/executive.webp';

// 3D Pillar Card
const PillarCard3D = ({ val }) => {
  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt: 6,
    perspective: 800,
    scale: 1.02,
    speed: 400,
    glare: true
  });

  return (
    <div
      ref={ref}
      style={style}
      {...bind}
      className={`bg-gradient-to-b from-[#141414] via-[#0f0f0f] to-[#0a0a0a] border rounded-2xl p-8 space-y-5 transition-all duration-300 relative overflow-hidden transform-gpu cursor-pointer ${
        isHovered
          ? 'border-luxury-gold/70 shadow-2xl shadow-yellow-950/20'
          : 'border-luxury-border/80 hover:border-luxury-gold/40'
      }`}
    >
      <div className="absolute inset-0 pointer-events-none rounded-2xl z-20" style={glareStyle} />
      
      {/* Accent Watermark Number */}
      <span className="absolute top-4 right-6 text-4xl font-serif font-bold text-zinc-800/40 select-none group-hover:text-luxury-gold/15 transition-colors">
        {val.number}
      </span>

      <div className="w-12 h-12 rounded-xl bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center group-hover:bg-luxury-gold/20 transition-colors">
        {val.icon}
      </div>

      <h3 className="font-serif text-xl text-white font-normal group-hover:text-luxury-gold transition-colors">
        {val.title}
      </h3>

      <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
        {val.description}
      </p>
    </div>
  );
};

export default function AboutUs() {
  const brandValues = [
    {
      icon: <FiShield className="w-6 h-6 text-luxury-gold" />,
      number: '01',
      title: '100% Pure Imported Perfume Oils',
      description:
        'Every fragrance formulation begins with 100% pure imported perfume oils. We uphold an uncompromising standard of purity without unnecessary dilutions, delivering authentic aromatic depth and rich notes that stay true from the first spray.'
    },
    {
      icon: <FiAward className="w-6 h-6 text-luxury-gold" />,
      number: '02',
      title: 'Luxury Perfume Experience',
      description:
        'From our heavy flacon craftsmanship and gold accents to the velvety texture of every spray, Alma Signature is crafted to provide a true haute parfumerie experience for daily confidence and special occasions alike.'
    },
    {
      icon: <FiClock className="w-6 h-6 text-luxury-gold" />,
      number: '03',
      title: 'Lasting Impression',
      description:
        'A fragrance should linger with grace and memorable sillage. Formulated at pure Extrait concentration, our perfumes maintain exceptional longevity on skin and fabric across all climates and seasons.'
    }
  ];

  return (
    <div className="bg-[#070707] text-white min-h-screen py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-20 lg:space-y-28">

        {/* 1. Hero Section */}
        <Reveal variant="fade-up" as="section" className="text-center relative max-w-3xl mx-auto space-y-6 pt-4">
          {/* Subtle Ambient Radial Glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-luxury-gold/10 rounded-full blur-[90px] pointer-events-none"
            aria-hidden="true"
          />

          {/* Maison Master Brand Logo */}
          <div className="flex justify-center mb-3">
            <img
              src={masterLogo}
              alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression"
              className="w-[140px] sm:w-[150px] max-w-[155px] h-auto mx-auto object-contain filter drop-shadow-[0_3px_14px_rgba(212,175,55,0.35)] hover:scale-[1.02] transition-transform duration-300"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase">
            <FiStar className="w-3.5 h-3.5" />
            <span>Maison Philosophy</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal tracking-tight leading-[1.15]">
            The Art of <span className="text-gradient font-medium">Lasting Impressions</span>
          </h1>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-light">
            Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression.
          </p>
        </Reveal>

        {/* 2. Brand Introduction Section */}
        <Reveal variant="fade-up" delay={60} as="section" className="bg-gradient-to-b from-[#141414] via-[#0f0f0f] to-[#090909] border border-luxury-gold/30 rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-semibold block">
                Brand Essence
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-white font-normal leading-tight">
                Welcome to <span className="text-gradient">Alma Signature</span>
              </h2>

              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                At Alma Signature, we believe a fragrance is more than just a scent—it is your identity, your presence, and an unforgettable impression. We carefully source premium perfume oils from around the world, including France, Spain, Italy, and the UAE, to create fragrances that embody sophistication, elegance, and exceptional quality. Every creation is crafted to reflect individuality and leave a lasting impression wherever you go.
              </p>

              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                Our vision is to make luxury fragrance experiences accessible to everyone. We combine carefully selected imported oils with quality-driven formulations to deliver exceptional fragrance performance, captivating scents, and lasting impressions. At Alma Signature, we believe you deserve premium quality, remarkable performance, and long-lasting fragrances at a reasonable price—because luxury should be experienced, not just admired.
              </p>

              <div className="pt-2 flex flex-wrap gap-4 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                  <span>100% Pure Imported Oils</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                  <span>Extrait de Parfum Concentration</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiCheckCircle className="text-luxury-gold flex-shrink-0" />
                  <span>Nationwide Dispatch from Karachi</span>
                </div>
              </div>
            </div>

            {/* Right Visual Flacon */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm bg-gradient-to-b from-[#1c1c1c] to-[#0e0e0e] border border-luxury-gold/25 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center group overflow-hidden">
                <picture className="w-full aspect-square flex items-center justify-center">
                  <source srcSet={royalValeWebp} type="image/webp" />
                  <img
                    src={royalValeWebp}
                    alt="Alma Signature Craftsmanship: Royal Vale Flacon"
                    className="max-h-[280px] w-auto object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] group-hover:scale-105 transition-transform duration-500"
                  />
                </picture>
                <span className="text-xs font-serif text-luxury-gold uppercase tracking-widest mt-4">
                  Artisanal Craftsmanship
                </span>
              </div>
            </div>

          </div>
        </Reveal>

        {/* 3. Verified Brand Values Section */}
        <section aria-labelledby="brand-values-heading" className="space-y-10">
          <Reveal variant="fade-up" className="text-center space-y-3">
            <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-semibold">
              Foundational Standards
            </span>
            <h2 id="brand-values-heading" className="font-serif text-3xl sm:text-4xl text-white font-normal">
              Our Core Pillars
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto">
              Three essential principles define every bottle that leaves our atelier.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {brandValues.map((val, idx) => (
              <Reveal key={val.number} variant="scale-up" delay={idx * 90}>
                <PillarCard3D val={val} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* 4. Closing Call to Action Section */}
        <Reveal variant="fade-up" as="section" className="bg-gradient-to-r from-luxury-card via-[#181818] to-luxury-card border border-luxury-gold/40 rounded-3xl p-10 sm:p-14 text-center space-y-6 relative overflow-hidden shadow-2xl">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-luxury-gold/10 rounded-full blur-[100px] pointer-events-none"
            aria-hidden="true"
          />

          <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-semibold block">
            Begin Your Olfactory Journey
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal max-w-xl mx-auto">
            Discover Your <span className="text-gradient font-medium">Signature Scent</span>
          </h2>

          <p className="text-zinc-300 text-sm max-w-lg mx-auto leading-relaxed">
            Explore our curated fragrance catalog, featuring pure Extrait editions across our Premium and Classic collections.
          </p>

          <div className="pt-2">
            <Link
              to="/shop"
              className="btn-sheen inline-flex items-center gap-3 px-9 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 transition-all duration-300 shadow-xl shadow-yellow-900/30 hover:shadow-luxury-gold/25 active:scale-[0.98] group"
            >
              <span>Explore The Fragrance Shop</span>
              <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

      </div>
    </div>
  );
}
