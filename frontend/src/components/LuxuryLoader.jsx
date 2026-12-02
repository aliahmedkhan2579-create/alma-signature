import React, { useState, useEffect } from 'react';
import masterLogo from '../assets/alma-master-logo-tight.webp';

/**
 * Cinematic Luxury Brand Entry Loader
 * - Displays for 5 seconds on initial storefront load
 * - Uses an isolated 3D stage above the orbital rings so mobile GPUs never slice/clip half the rotating logo
 * - Double-sided emblem keeps the Alma Signature crest upright and legible throughout the full 360° Y-axis spin
 */
export const LuxuryLoader = () => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Hold full luxury intro for 4.5s, fade out over 500ms -> 5.0s total
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 4500);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 5000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      data-testid="luxury-loader"
      role="status"
      aria-label="Loading Alma Signature Boutique"
      className={`fixed inset-0 w-full h-[100dvh] z-[150] bg-[#060606] flex flex-col items-center justify-center px-6 overflow-hidden transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Layered Cinematic Ambient Radial Gold Glow */}
      <div
        className="absolute w-72 h-72 sm:w-[420px] sm:h-[420px] bg-luxury-gold/12 rounded-full blur-[110px] animate-pulse pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute w-44 h-44 bg-yellow-500/10 rounded-full blur-[65px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center space-y-6 sm:space-y-7 w-full max-w-xs">
        {/* Orbital Gold Rings + Isolated 3D Rotating Alma Signature Logo */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
          {/* Background Orbital Layer (isolated behind 3D stage so z=0 never intersects rotating logo) */}
          <div className="absolute inset-0 z-0 pointer-events-none" style={{ isolation: 'isolate' }} aria-hidden="true">
            {/* Outer Clockwise Precision Ring */}
            <div className="absolute inset-0 rounded-full border border-luxury-gold/20 border-t-luxury-gold border-r-luxury-gold/60 animate-loader-ring-cw" />

            {/* Middle Counter-Clockwise Thin Dashed Ring */}
            <div className="absolute inset-3 rounded-full border border-dashed border-luxury-gold/35 border-b-luxury-gold animate-loader-ring-ccw" />

            {/* Soft Inner Medallion Glow (no backdrop-blur to prevent mobile GPU Z-clipping) */}
            <div className="absolute inset-6 rounded-full bg-gradient-to-b from-luxury-gold/10 via-transparent to-luxury-gold/5 border border-luxury-gold/25" />
          </div>

          {/* Isolated Foreground 3D Perspective Stage */}
          <div
            className="relative z-20 w-32 h-40 sm:w-36 sm:h-44 flex items-center justify-center"
            style={{ perspective: '950px', isolation: 'isolate', transform: 'translateZ(0)' }}
          >
            <div className="relative w-full h-full flex items-center justify-center animate-loader-spin-3d">
              {/* Front Emblem Face */}
              <img
                src={masterLogo}
                alt="Alma Signature — Luxury Perfumes & Extrait de Parfum"
                className="w-full h-full object-contain filter drop-shadow-[0_6px_22px_rgba(212,175,55,0.55)]"
                style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
              />
              {/* Back Emblem Face (upright, never mirrored backwards on mobile or desktop) */}
              <img
                src={masterLogo}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain filter drop-shadow-[0_6px_22px_rgba(212,175,55,0.55)]"
                style={{
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden'
                }}
              />
            </div>
          </div>
        </div>

        {/* Brand Typography & Smooth 4.5s Progress Bar */}
        <div className="text-center space-y-3 w-full max-w-[270px] sm:max-w-[290px]">
          <div className="space-y-1">
            <span className="font-serif text-base sm:text-xl tracking-[0.22em] sm:tracking-[0.28em] text-white font-medium uppercase block whitespace-nowrap">
              Alma Signature
            </span>
            <span className="text-[9.5px] sm:text-[10px] tracking-[0.24em] sm:tracking-[0.3em] text-luxury-gold uppercase font-semibold block">
              Haute Parfumerie · Extrait de Parfum
            </span>
          </div>

          {/* Sleek Gold Progress Indicator */}
          <div className="w-full h-[2px] bg-zinc-800/90 rounded-full overflow-hidden">
            <div className="w-full h-full bg-gradient-to-r from-luxury-gold-dark via-luxury-gold-light to-luxury-gold animate-loader-progress" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LuxuryLoader;
