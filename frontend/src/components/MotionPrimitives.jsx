import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useScrollReveal, usePrefersReducedMotion } from '../hooks/useMotion';

/**
 * Reusable scroll-triggered reveal container.
 * Variants: 'fade-up' | 'fade' | 'scale-up' | 'mask-up' | 'editorial-mask'
 */
export const Reveal = ({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 520,
  threshold = 0.01,
  once = true,
  className = '',
  as: Component = 'div'
}) => {
  const { ref, isVisible, prefersReduced } = useScrollReveal({ threshold, once });

  if (prefersReduced) {
    return <Component className={className}>{children}</Component>;
  }

  let hiddenTransform = 'translate3d(0, 18px, 0)';
  let clipPath = undefined;
  let transitionProp = 'opacity, transform';

  if (variant === 'fade') {
    hiddenTransform = 'translate3d(0, 0, 0)';
  } else if (variant === 'scale-up') {
    hiddenTransform = 'translate3d(0, 12px, 0) scale(0.975)';
  } else if (variant === 'mask-up') {
    hiddenTransform = 'translate3d(0, 24px, 0)';
  } else if (variant === 'editorial-mask') {
    hiddenTransform = 'translate3d(0, 14px, 0) scale(1.02)';
    clipPath = isVisible ? 'inset(0% 0% 0% 0%)' : 'inset(8% 0% 8% 0%)';
    transitionProp = 'opacity, transform, clip-path';
  }

  const style = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
    ...(clipPath !== undefined ? { clipPath } : {}),
    transitionProperty: transitionProp,
    transitionDuration: `${duration}ms`,
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    transitionDelay: `${isVisible ? delay : 0}ms`,
    willChange: isVisible ? 'auto' : transitionProp
  };

  return (
    <Component ref={ref} style={style} className={className}>
      {children}
    </Component>
  );
};

/**
 * Champagne-gold editorial hairline rule that draws itself outward on viewport entry.
 */
export const HairlineRule = ({ className = '', origin = 'center', delay = 0.08 }) => {
  const { ref, isVisible, prefersReduced } = useScrollReveal({ threshold: 0.01, once: true });

  if (prefersReduced) {
    return (
      <div
        className={`h-px bg-gradient-to-r from-transparent via-luxury-gold/45 to-transparent ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`} aria-hidden="true">
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={isVisible ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: origin }}
        className="h-px w-full bg-gradient-to-r from-transparent via-luxury-gold/55 to-transparent"
      />
    </div>
  );
};

/**
 * Restrained scroll-linked parallax stage for selected showcase frames.
 * Moves purely via GPU transform (`translateY`) and disables on mobile/reduced-motion.
 */
export const ParallaxShowcase = ({ children, distance = 26, className = '' }) => {
  const containerRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const isTouchOrNarrow =
    typeof window !== 'undefined' &&
    (window.innerWidth < 1024 || window.matchMedia?.('(pointer: coarse)').matches);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start']
  });

  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  if (prefersReduced || isTouchOrNarrow) {
    return <div ref={containerRef} className={className}>{children}</div>;
  }

  return (
    <div ref={containerRef} className={className}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Smooth Image component with subtle opacity + micro-settle reveal on load.
 * Handles already-cached images (`img.complete`) instantly with zero flash.
 */
export const SmoothImage = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  onError,
  onClick,
  style
}) => {
  const imgRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const [loaded, setLoaded] = useState(prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setLoaded(true);
      return;
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, prefersReduced]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onClick={onClick}
      onLoad={() => setLoaded(true)}
      onError={(e) => {
        setLoaded(true);
        if (onError) onError(e);
      }}
      style={style}
      className={`${className} transition-opacity duration-500 ease-out ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
};

/**
 * Luxury dark-gold shimmer skeleton matching ProductCard aspect-[4/5] geometry.
 */
export const ProductCardSkeleton = ({ count = 4, gridClassName = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6' }) => {
  return (
    <div className={gridClassName} aria-busy="true" aria-label="Loading fragrances">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[#0e0e0e] border border-luxury-border/70 rounded-2xl overflow-hidden flex flex-col"
        >
          <div className="aspect-[4/5] w-full luxury-shimmer bg-[#151515]" />
          <div className="p-4 sm:p-5 space-y-3 border-t border-luxury-border/50">
            <div className="h-4 w-3/4 rounded bg-zinc-800/80 luxury-shimmer" />
            <div className="h-3 w-full rounded bg-zinc-900 luxury-shimmer" />
            <div className="pt-2 flex items-center justify-between border-t border-luxury-border/40">
              <div className="h-5 w-24 rounded bg-zinc-800/80 luxury-shimmer" />
              <div className="h-3 w-16 rounded bg-zinc-900 luxury-shimmer" />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="h-9 rounded-xl bg-zinc-900 luxury-shimmer" />
              <div className="h-9 rounded-xl bg-yellow-950/40 border border-luxury-gold/20 luxury-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Luxury ProductDetail skeleton preserving full showcase + details geometry.
 */
export const ProductDetailSkeleton = () => (
  <div className="py-12 px-4 max-w-7xl mx-auto" aria-busy="true" aria-label="Loading fragrance profile">
    <div className="h-3 w-48 rounded bg-zinc-900 luxury-shimmer mb-8" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div className="lg:col-span-6 aspect-[4/5] rounded-3xl border border-luxury-border/60 bg-[#121212] luxury-shimmer" />
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-3">
          <div className="h-3 w-44 rounded bg-zinc-800 luxury-shimmer" />
          <div className="h-9 w-3/4 rounded bg-zinc-800/90 luxury-shimmer" />
          <div className="h-3 w-56 rounded bg-zinc-900 luxury-shimmer" />
        </div>
        <div className="h-20 w-full rounded-xl bg-[#141414] border border-luxury-border/60 luxury-shimmer" />
        <div className="space-y-2.5">
          <div className="h-3.5 w-full rounded bg-zinc-900 luxury-shimmer" />
          <div className="h-3.5 w-5/6 rounded bg-zinc-900 luxury-shimmer" />
          <div className="h-3.5 w-2/3 rounded bg-zinc-900 luxury-shimmer" />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-4">
          <div className="h-12 rounded-lg bg-zinc-900 luxury-shimmer" />
          <div className="h-12 rounded-lg bg-yellow-950/40 luxury-shimmer" />
        </div>
      </div>
    </div>
  </div>
);
