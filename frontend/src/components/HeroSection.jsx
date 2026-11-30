import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { GoldParticles } from './GoldParticles';
import { use3DTilt } from '../hooks/use3DTilt';
import masterLogoTight from '../assets/alma-master-logo-tight.png';
import executiveWebp from '../assets/executive.webp';
import executiveJpg from '../assets/executive.jpg';

export const HeroSection = () => {
  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt: 7,
    perspective: 1000,
    scale: 1.02,
    speed: 400,
    glare: true
  });

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center bg-[#070707] border-b border-luxury-border/80 overflow-hidden py-16 sm:py-20 lg:py-24">
      {/* 1. Ambient Gold Particle Atmosphere */}
      <GoldParticles count={25} />

      {/* 2. Layered Cinematic Radial Glows */}
      <div
        className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-luxury-gold/10 rounded-full blur-[150px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[650px] h-[650px] bg-yellow-600/10 rounded-full blur-[170px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#070707] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left Editorial & Brand Column */}
        <div className="lg:col-span-7 space-y-7 text-left">
          
          {/* Authentic Master Logo Lockup with Gold Ambient Glow */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="absolute -inset-2 bg-luxury-gold/15 rounded-full blur-xl pointer-events-none" />
              <img
                src={masterLogoTight}
                alt="Alma Signature Master Brand Identity"
                className="relative z-10 w-[160px] sm:w-[175px] h-auto object-contain"
                style={{ maxWidth: '175px', maxHeight: '210px' }}
              />
            </div>
            <div className="space-y-1 border-l border-luxury-gold/30 pl-4 py-1">
              <span className="text-luxury-gold uppercase tracking-[0.24em] text-xs font-semibold block font-serif">
                Maison Alma Signature
              </span>
              <span className="text-zinc-400 text-[10px] sm:text-[11px] uppercase tracking-widest block">
                Haute Parfumerie &amp; Extrait de Parfum
              </span>
            </div>
          </div>

          {/* Hero Heading */}
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-normal leading-[1.08] tracking-tight">
            Discover the <br />
            <span className="text-gradient font-medium italic">Art of Fragrance</span>
          </h1>

          {/* Exact Supporting Tagline */}
          <p className="text-zinc-200 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl font-light">
            Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression.
          </p>

          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-xl">
            Each creation is formulated at pure Extrait de Parfum concentration to deliver enduring sillage, intimate projection, and regal distinction across Pakistan.
          </p>

          {/* Call to Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/shop"
              className="px-8 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 transition-all shadow-xl shadow-yellow-900/30 active:scale-[0.99] flex items-center gap-2 group"
            >
              <span>Explore Our Collection</span>
              <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            
            <Link
              to="/about"
              className="px-8 py-4 border border-luxury-gold/40 bg-luxury-black/70 backdrop-blur-md text-zinc-200 font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:border-luxury-gold hover:text-luxury-gold transition-all"
            >
              Discover Alma Signature
            </Link>
          </div>

          {/* Micro Trust Pillars */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-luxury-border/60 max-w-xl text-xs">
            <div className="space-y-1">
              <span className="text-luxury-gold font-serif text-base sm:text-lg font-bold block">Free Delivery</span>
              <span className="text-zinc-400 text-[11px] block">Karachi Express Dispatch</span>
            </div>
            <div className="space-y-1">
              <span className="text-white font-serif text-base sm:text-lg font-bold block">Flat Rs. 250</span>
              <span className="text-zinc-400 text-[11px] block">Nationwide Delivery</span>
            </div>
            <div className="space-y-1">
              <span className="text-luxury-gold font-serif text-base sm:text-lg font-bold block">100% Pure Oils</span>
              <span className="text-zinc-400 text-[11px] block">Imported Concentrates</span>
            </div>
          </div>
        </div>

        {/* Right Restored Product Card Showcase */}
        <div className="lg:col-span-5 flex justify-center relative w-full">
          <Link
            to="/product/executive"
            ref={ref}
            style={style}
            {...bind}
            className={`relative w-full max-w-md aspect-[4/5] bg-gradient-to-b from-[#181818] via-[#101010] to-[#080808] border rounded-3xl p-4 sm:p-5 flex flex-col items-center justify-between shadow-2xl transition-all duration-300 transform-gpu group overflow-hidden cursor-pointer ${
              isHovered
                ? 'border-luxury-gold/70 shadow-2xl shadow-yellow-950/30'
                : 'border-luxury-gold/40 shadow-black/80'
            }`}
          >
            {/* Dynamic Specular Sheen Overlay */}
            <div
              className="absolute inset-0 pointer-events-none rounded-3xl z-30"
              style={glareStyle}
            />

            {/* Ambient Radial Backlight */}
            <div
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.12)_0%,rgba(0,0,0,0)_70%)] pointer-events-none"
              aria-hidden="true"
            />

            {/* Top Right Showcase Badge */}
            <div className="w-full flex justify-end z-20">
              <span className="px-3 py-1 rounded-full bg-luxury-black/80 border border-luxury-gold/30 text-[10px] text-luxury-gold uppercase tracking-wider backdrop-blur-md">
                Signature Flacon
              </span>
            </div>

            {/* Center Authentic Product Photography */}
            <div className="relative z-10 w-full flex-1 flex items-center justify-center my-auto">
              <picture className="w-full h-full flex items-center justify-center">
                <source srcSet={executiveWebp} type="image/webp" />
                <img
                  src={executiveJpg}
                  alt="Alma Signature Executive Extrait de Parfum Showcase"
                  loading="eager"
                  fetchPriority="high"
                  className="max-h-[340px] sm:max-h-[400px] w-auto mx-auto object-contain filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.95)] transition-transform duration-700 group-hover:scale-105 block"
                />
              </picture>
            </div>

            {/* Bottom Glassmorphic Product Info Bar */}
            <div className="w-full bg-[#0d0c0a]/92 backdrop-blur-md border border-luxury-gold/30 rounded-2xl p-4 flex items-center justify-between z-20 shadow-xl">
              <div>
                <span className="text-luxury-gold font-semibold block text-xs uppercase tracking-wider font-serif">
                  Executive Extrait
                </span>
                <span className="text-zinc-400 text-[11px] block">
                  Private Reserve · 50ml Flacon
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-luxury-gold font-medium tracking-widest uppercase block">
                  Haute Parfumerie
                </span>
                <span className="text-[10px] text-zinc-400 font-light block">
                  Extrait de Parfum
                </span>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
