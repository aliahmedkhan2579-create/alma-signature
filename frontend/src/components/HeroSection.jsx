import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { GoldParticles } from './GoldParticles';
import { use3DTilt } from '../hooks/use3DTilt';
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

const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const HeroSection = () => {
  const prefersReduced = usePrefersReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isShowcaseHovered, setIsShowcaseHovered] = useState(false);

  const isDesktopPointer =
    typeof window !== 'undefined' &&
    window.innerWidth >= 1024 &&
    !window.matchMedia?.('(pointer: coarse)').matches &&
    !prefersReduced;

  // Desktop pointer atmospheric parallax
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 24, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 24, mass: 0.8 });

  const auraX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const auraY = useTransform(smoothY, [-1, 1], [-14, 14]);
  const bottleShiftX = useTransform(smoothX, [-1, 1], [8, -8]);
  const bottleShiftY = useTransform(smoothY, [-1, 1], [6, -6]);

  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt: 6,
    perspective: 1100,
    scale: 1.018,
    speed: 450,
    glare: true
  });

  const handleHeroMouseMove = useCallback(
    (e) => {
      if (!isDesktopPointer) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerX.set(nx);
      pointerY.set(ny);
    },
    [isDesktopPointer, pointerX, pointerY]
  );

  const handleHeroMouseLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  // Subtle auto-rotate across flagship photography every 6.5s unless hovered or reduced motion
  useEffect(() => {
    if (prefersReduced || isShowcaseHovered) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [prefersReduced, isShowcaseHovered]);

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <section
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative min-h-[88vh] flex items-center justify-center bg-[#070707] border-b border-luxury-border/80 overflow-hidden py-14 sm:py-20 lg:py-24"
    >
      {/* 1. Ambient Champagne Particle Atmosphere (pauses offscreen / hidden tab) */}
      <GoldParticles count={22} />

      {/* 2. Layered Cinematic Candlelight / Warm Amber Volumetric Lighting */}
      <motion.div
        style={isDesktopPointer ? { x: auraX, y: auraY } : undefined}
        className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] bg-luxury-gold/10 rounded-full blur-[150px] pointer-events-none animate-ambient-drift"
        aria-hidden="true"
      />
      <motion.div
        style={isDesktopPointer ? { x: bottleShiftX, y: bottleShiftY, animationDelay: '-5s' } : { animationDelay: '-5s' }}
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[620px] h-[620px] bg-amber-600/10 rounded-full blur-[170px] pointer-events-none animate-ambient-drift"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.06)_0%,transparent_60%)] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#070707] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left Editorial & Brand Column */}
        <div className="lg:col-span-7 space-y-7 text-left">
          {/* Authentic Master Logo Lockup with Sequential Choreography */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="flex items-center gap-5"
          >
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
          </motion.div>

          {/* Sequential Editorial Typography Reveal */}
          <div className="space-y-4">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: LUXURY_EASE }}
              className="flex items-center gap-3"
            >
              <span className="text-luxury-gold text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] block">
                YOUR SEARCH ENDS HERE.
              </span>
              <motion.span
                initial={prefersReduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, delay: 0.25, ease: LUXURY_EASE }}
                style={{ transformOrigin: 'left center' }}
                className="hidden sm:block h-px w-16 bg-gradient-to-r from-luxury-gold/70 to-transparent"
                aria-hidden="true"
              />
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.2, ease: LUXURY_EASE }}
              className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-bold leading-[1.12] tracking-tight"
            >
              Exceptional Fragrance. Remarkable Lasting.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32, ease: LUXURY_EASE }}
              className="text-luxury-gold/90 text-base sm:text-lg lg:text-xl font-light tracking-wide"
            >
              Try it once. Experience the difference.
            </motion.p>
          </div>

          {/* Call to Action Entrance + Secondary Collection Link */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: LUXURY_EASE }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <Link
              to="/shop"
              className="btn-sheen px-8 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 hover:-translate-y-0.5 transition-all duration-300 shadow-xl shadow-yellow-900/30 hover:shadow-yellow-600/35 active:scale-[0.98] flex items-center gap-2.5 group"
            >
              <span>Explore Our Collection</span>
              <FiArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              to="/collections"
              className="px-6 py-4 border border-luxury-gold/35 text-zinc-200 hover:text-luxury-gold hover:border-luxury-gold/75 rounded-xl text-xs uppercase tracking-[0.18em] font-semibold transition-all duration-300 hover:bg-luxury-gold/5 active:scale-[0.98]"
            >
              View Signature Tiers
            </Link>
          </motion.div>
        </div>

        {/* Right Editorial Product Flacon Showcase */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22, ease: LUXURY_EASE }}
          style={isDesktopPointer ? { x: bottleShiftX, y: bottleShiftY } : undefined}
          onMouseEnter={() => setIsShowcaseHovered(true)}
          onMouseLeave={() => setIsShowcaseHovered(false)}
          className="lg:col-span-5 flex flex-col items-center relative w-full"
        >
          <div
            ref={ref}
            style={style}
            {...bind}
            className={`relative w-full max-w-md bg-[#0a0a0a] border rounded-3xl p-0 flex flex-col justify-between shadow-2xl transition-colors duration-300 transform-gpu group overflow-hidden ${
              isHovered
                ? 'border-luxury-gold/75 shadow-2xl shadow-yellow-950/35'
                : 'border-luxury-gold/40 shadow-black/85'
            }`}
          >
            {/* Dynamic Specular Sheen Overlay */}
            <div
              className="absolute inset-0 pointer-events-none rounded-3xl z-30"
              style={glareStyle}
            />

            {/* Top Showcase Badge + Slide Controls */}
            <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between pointer-events-none">
              <span className="px-2.5 py-1 rounded-full bg-luxury-black/80 border border-luxury-border text-[10px] text-zinc-300 font-mono backdrop-blur-md">
                0{activeSlide + 1} / 0{HERO_SLIDES.length}
              </span>
              <span className="px-3 py-1 rounded-full bg-luxury-black/80 border border-luxury-gold/40 text-[10px] text-luxury-gold uppercase tracking-wider backdrop-blur-md">
                {currentSlide.badge}
              </span>
            </div>

            {/* Masked Product Photography Transition Stage */}
            <Link
              to={`/product/${currentSlide.slug}`}
              className="relative z-10 w-full aspect-[4/5] bg-[#0a0a0a] flex items-center justify-center overflow-hidden cursor-pointer"
              aria-label={`View ${currentSlide.title}`}
            >
              {/* Soft Candlelight Glow behind Bottle */}
              <div
                className="absolute inset-8 rounded-full pointer-events-none blur-2xl animate-amber-breathe"
                style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.28) 0%, transparent 70%)' }}
                aria-hidden="true"
              />

              <motion.picture
                key={currentSlide.id}
                initial={prefersReduced ? false : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="w-full h-full flex items-center justify-center relative z-10"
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
                  className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 block"
                />
              </motion.picture>
            </Link>

            {/* Bottom Glassmorphic Product Info Bar */}
            <Link
              to={`/product/${currentSlide.slug}`}
              className="w-full bg-[#0d0c0a] border-t border-luxury-gold/30 p-3.5 sm:p-4 flex items-center justify-between gap-2 z-20 flex-shrink-0 hover:bg-[#12100c] transition-colors"
            >
              <motion.div
                key={`caption-${currentSlide.id}`}
                initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: LUXURY_EASE }}
                className="w-full flex items-center justify-between gap-2"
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
              </motion.div>
            </Link>
          </div>

          {/* Discreet Atelier Carousel Dots & Prev/Next Controls */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous featured fragrance"
              className="p-1.5 text-zinc-500 hover:text-luxury-gold transition-colors rounded-full hover:bg-luxury-gold/10"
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
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeSlide === idx
                      ? 'w-7 bg-luxury-gold shadow-[0_0_8px_rgba(212,175,55,0.55)]'
                      : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next featured fragrance"
              className="p-1.5 text-zinc-500 hover:text-luxury-gold transition-colors rounded-full hover:bg-luxury-gold/10"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
