import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { GoldParticles } from './GoldParticles';
import { use3DTilt } from '../hooks/use3DTilt';
import masterLogoTight from '../assets/alma-master-logo-tight.webp';
import executiveWebp from '../assets/executive-600w.webp';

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

      {/* 2. Layered Cinematic Radial Glows with Slow Ambient Drift */}
      <div
        className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-luxury-gold/10 rounded-full blur-[150px] pointer-events-none animate-ambient-drift"
        aria-hidden="true"
      />
      <div
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[650px] h-[650px] bg-yellow-600/10 rounded-full blur-[170px] pointer-events-none animate-ambient-drift"
        style={{ animationDelay: '-5s' }}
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
          <div className="flex items-center gap-5 animate-hero-up" style={{ '--stagger': '0ms' }}>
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

          {/* Hero Messaging */}
          <div className="space-y-4">
            <span
              className="text-luxury-gold text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] block animate-hero-up"
              style={{ '--stagger': '90ms' }}
            >
              YOUR SEARCH ENDS HERE.
            </span>
            <h1
              className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-bold leading-[1.12] tracking-tight animate-hero-up"
              style={{ '--stagger': '180ms' }}
            >
              Exceptional Fragrance. Remarkable Lasting.
            </h1>
            <p
              className="text-luxury-gold/90 text-base sm:text-lg lg:text-xl font-light tracking-wide animate-hero-up"
              style={{ '--stagger': '270ms' }}
            >
              Try it once. Experience the difference.
            </p>
          </div>

          {/* Call to Action Button */}
          <div
            className="flex flex-wrap items-center gap-4 pt-2 animate-hero-up"
            style={{ '--stagger': '360ms' }}
          >
            <Link
              to="/shop"
              className="btn-sheen px-8 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 hover:-translate-y-0.5 transition-all duration-300 shadow-xl shadow-yellow-900/30 hover:shadow-yellow-600/30 active:scale-[0.98] flex items-center gap-2 group"
            >
              <span>Explore Our Collection</span>
              <FiArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Right Restored Product Card Showcase */}
        <div className="lg:col-span-5 flex justify-center relative w-full animate-hero-image">
          <Link
            to="/product/executive"
            ref={ref}
            style={style}
            {...bind}
            className={`relative w-full max-w-md bg-[#0a0a0a] border rounded-3xl p-0 flex flex-col justify-between shadow-2xl transition-all duration-300 transform-gpu group overflow-hidden cursor-pointer ${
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

            {/* Top Right Showcase Badge */}
            <div className="absolute top-3 right-3 z-20 pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-luxury-black/80 border border-luxury-gold/40 text-[10px] text-luxury-gold uppercase tracking-wider backdrop-blur-md">
                Signature Flacon
              </span>
            </div>

            {/* Full-Width Product Photography */}
            <div className="relative z-10 w-full aspect-[4/5] bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
              <picture className="w-full h-full flex items-center justify-center">
                <source srcSet={executiveWebp} type="image/webp" />
                <img
                  src={executiveWebp}
                  alt="Alma Signature Executive Extrait de Parfum Showcase"
                  loading="eager"
                  fetchPriority="high"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/uploads/executive.jpg';
                  }}
                  className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 block"
                />
              </picture>
            </div>

            {/* Bottom Glassmorphic Product Info Bar */}
            <div className="w-full bg-[#0d0c0a] border-t border-luxury-gold/30 p-3.5 sm:p-4 flex items-center justify-between gap-2 z-20 flex-shrink-0">
              <div className="min-w-0">
                <span className="text-luxury-gold font-semibold block text-[11px] sm:text-xs uppercase tracking-wider font-serif">
                  Executive Extrait
                </span>
                <span className="text-zinc-400 text-[10px] sm:text-[11px] block">
                  Private Reserve · 50ml Flacon
                </span>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-[10px] sm:text-[11px] text-luxury-gold font-medium tracking-wider sm:tracking-widest uppercase block">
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
