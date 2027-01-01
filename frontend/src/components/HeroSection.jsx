import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import masterLogoTight from '../assets/alma-master-logo-tight.webp';
import executiveWebp from '../assets/executive-600w.webp';
import royalValeWebp from '../assets/royal-vale-600w.webp';
import casaromaWebp from '../assets/casaroma-600w.webp';

const HERO_SLIDES = [
  {
    id: 'executive',
    slug: 'executive-extrait-de-parfum',
    title: 'Executive Extrait',
    subtitle: 'Private Reserve · 50ml Flacon',
    tier: 'Haute Parfumerie',
    price: 'Rs. 9,500',
    badge: 'Flagship Extrait',
    image: executiveWebp,
    fallback: '/uploads/executive.jpg',
    alt: 'Alma Signature Executive Extrait de Parfum Showcase'
  },
  {
    id: 'royal-vale',
    slug: 'royal-vale-extrait-de-parfum',
    title: 'Royal Vale',
    subtitle: 'Aristocratic Blend · 50ml Flacon',
    tier: 'Haute Parfumerie',
    price: 'Rs. 4,100',
    badge: 'Private Reserve',
    image: royalValeWebp,
    fallback: '/uploads/royal-vale.jpg',
    alt: 'Alma Signature Royal Vale Extrait de Parfum Showcase'
  },
  {
    id: 'casaroma',
    slug: 'casaroma-extrait-de-parfum',
    title: 'Casaroma',
    subtitle: 'Saffron & Oriental Resins · 50ml',
    tier: 'Haute Parfumerie',
    price: 'Rs. 3,500',
    badge: 'Spiced Amber',
    image: casaromaWebp,
    fallback: '/uploads/casaroma.jpg',
    alt: 'Alma Signature Casaroma Extrait de Parfum Showcase'
  }
];

export const HeroSection = () => {
  const prefersReduced = usePrefersReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isShowcaseHovered, setIsShowcaseHovered] = useState(false);

  // Subtle auto-rotate across flagship photography unless hovered or reduced motion
  useEffect(() => {
    if (prefersReduced || isShowcaseHovered) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [prefersReduced, isShowcaseHovered]);

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <section className="relative min-h-[86vh] flex items-center justify-center bg-[#070707] border-b border-luxury-border/80 overflow-hidden py-14 sm:py-20 lg:py-24">
      {/* Subtle static ambient backdrop */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.05)_0%,transparent_60%)] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-[#070707] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left Editorial & Brand Column */}
        <div className="lg:col-span-7 space-y-7 text-left animate-hero-up">
          {/* Authentic Master Logo Lockup */}
          <div className="flex items-center gap-5">
            <img
              src={masterLogoTight}
              alt="Alma Signature Master Brand Identity"
              className="w-[160px] sm:w-[175px] h-auto object-contain"
              style={{ maxWidth: '175px', maxHeight: '210px' }}
            />
            <div className="space-y-1 border-l border-luxury-gold/30 pl-4 py-1">
              <span className="text-luxury-gold uppercase tracking-[0.24em] text-xs font-semibold block font-serif">
                Maison Alma Signature
              </span>
              <span className="text-zinc-400 text-[10px] sm:text-[11px] uppercase tracking-widest block">
                Haute Parfumerie &amp; Extrait de Parfum
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-luxury-gold text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] block">
                YOUR SEARCH ENDS HERE.
              </span>
              <span
                className="hidden sm:block h-px w-16 bg-gradient-to-r from-luxury-gold/60 to-transparent"
                aria-hidden="true"
              />
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-bold leading-[1.12] tracking-tight">
              Exceptional Fragrance. Remarkable Lasting.
            </h1>

            <p className="text-luxury-gold/90 text-base sm:text-lg lg:text-xl font-light tracking-wide">
              Try it once. Experience the difference.
            </p>
          </div>

          {/* Refined Action Controls */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/shop"
              className="px-8 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl border border-luxury-gold/40 hover:brightness-105 transition-[filter,border-color,transform] duration-200 active:scale-[0.99] flex items-center gap-2.5 group"
            >
              <span>Explore Our Collection</span>
              <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/collections"
              className="px-6 py-4 border border-luxury-gold/35 text-zinc-200 hover:text-luxury-gold hover:border-luxury-gold/70 hover:bg-luxury-gold/5 rounded-xl text-xs uppercase tracking-[0.18em] font-semibold transition-[color,border-color,background-color,transform] duration-200 active:scale-[0.99]"
            >
              View Signature Tiers
            </Link>
          </div>
        </div>

        {/* Right Editorial Product Flacon Showcase */}
        <div
          onMouseEnter={() => setIsShowcaseHovered(true)}
          onMouseLeave={() => setIsShowcaseHovered(false)}
          className="lg:col-span-5 flex flex-col items-center relative w-full animate-hero-image"
        >
          <div className="luxury-hero-stage relative w-full max-w-md bg-[#0a0a0a] border border-luxury-gold/35 hover:border-luxury-gold/55 rounded-3xl p-0 flex flex-col justify-between shadow-2xl shadow-black/80 transition-colors duration-300 group overflow-hidden">
            {/* Top Showcase Badge + Slide Count */}
            <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between pointer-events-none">
              <span className="px-2.5 py-1 rounded-full bg-luxury-black/85 border border-luxury-border text-[10px] text-zinc-300 font-mono">
                0{activeSlide + 1} / 0{HERO_SLIDES.length}
              </span>
              <span className="px-3 py-1 rounded-full bg-luxury-black/85 border border-luxury-gold/40 text-[10px] text-luxury-gold uppercase tracking-wider">
                {currentSlide.badge}
              </span>
            </div>

            {/* Product Photography Stage */}
            <Link
              to={`/product/${currentSlide.slug}`}
              className="relative z-10 w-full aspect-[4/5] bg-[#0a0a0a] flex items-center justify-center overflow-hidden cursor-pointer"
              aria-label={`View ${currentSlide.title}`}
            >
              <picture
                key={currentSlide.id}
                className="w-full h-full flex items-center justify-center relative z-10 animate-hero-image"
              >
                <source srcSet={currentSlide.image} type="image/webp" />
                <img
                  src={currentSlide.image}
                  alt={currentSlide.alt}
                  loading="eager"
                  fetchPriority="high"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = currentSlide.fallback;
                  }}
                  className="luxury-hero-img w-full h-full object-contain block"
                />
              </picture>
            </Link>

            {/* Bottom Product Info Bar */}
            <Link
              to={`/product/${currentSlide.slug}`}
              className="w-full bg-[#0d0c0a] border-t border-luxury-gold/30 p-3.5 sm:p-4 flex items-center justify-between gap-2 z-20 flex-shrink-0 hover:bg-[#12100c] transition-colors duration-200"
            >
              <div
                key={`caption-${currentSlide.id}`}
                className="w-full flex items-center justify-between gap-2 animate-hero-image"
              >
                <div className="min-w-0">
                  <span className="text-luxury-gold font-semibold block text-[11px] sm:text-xs uppercase tracking-wider font-serif truncate">
                    {currentSlide.title}
                  </span>
                  <span className="text-zinc-400 text-[10px] sm:text-[11px] block truncate">
                    {currentSlide.subtitle}
                  </span>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[11px] sm:text-xs text-luxury-gold font-mono font-bold block">
                    {currentSlide.price}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-light block">
                    {currentSlide.tier}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Atelier Carousel Controls */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous featured fragrance"
              className="p-1.5 text-zinc-500 hover:text-luxury-gold transition-colors duration-200 rounded-full hover:bg-luxury-gold/10 active:scale-[0.97]"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Featured fragrance showcase">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === idx}
                  aria-label={`Show ${slide.title}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-250 ${
                    activeSlide === idx
                      ? 'w-7 bg-luxury-gold'
                      : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next featured fragrance"
              className="p-1.5 text-zinc-500 hover:text-luxury-gold transition-colors duration-200 rounded-full hover:bg-luxury-gold/10 active:scale-[0.97]"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
