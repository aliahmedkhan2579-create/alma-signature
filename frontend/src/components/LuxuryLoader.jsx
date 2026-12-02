import React, { useState, useEffect } from 'react';
import masterLogo from '../assets/alma-master-logo-tight.png';

/**
 * Cinematic Luxury Brand Entry Loader
 * - Displays for ~3.6 seconds on initial storefront load
 * - Features a 3D rotating Alma Signature gold emblem inside dual counter-rotating orbital rings
 * - Smoothly fades out without blocking interaction once complete
 */
export const LuxuryLoader = () => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Hold full luxury intro for 3.1s, fade out over 500ms -> ~3.6s total
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 3100);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3650);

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
      className={`fixed inset-0 z-[150] bg-[#060606] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Layered Cinematic Ambient Radial Gold Glow */}
      <div
        className="absolute w-80 h-80 sm:w-[420px] sm:h-[420px] bg-luxury-gold/12 rounded-full blur-[120px] animate-pulse pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute w-48 h-48 bg-yellow-500/10 rounded-full blur-[70px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center space-y-7">
        {/* Dual Orbital Gold Rings + 3D Rotating Alma Signature Logo */}
        <div className="relative w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center">
          {/* Outer Clockwise Precision Ring */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-luxury-gold/20 border-t-luxury-gold border-r-luxury-gold/60 animate-loader-ring-cw"
          />

          {/* Middle Counter-Clockwise Thin Dashed Ring */}
          <div
            aria-hidden="true"
            className="absolute inset-3 rounded-full border border-dashed border-luxury-gold/35 border-b-luxury-gold animate-loader-ring-ccw"
          />

          {/* Soft Inner Medallion Glow */}
          <div
            aria-hidden="true"
            className="absolute inset-7 rounded-full bg-gradient-to-b from-luxury-gold/10 via-transparent to-luxury-gold/5 border border-luxury-gold/25 backdrop-blur-sm"
          />

          {/* 3D Rotating Master Brand Logo */}
          <img
            src={masterLogo}
            alt="Alma Signature — Luxury Perfumes & Extrait de Parfum"
            className="relative z-10 w-28 sm:w-32 h-auto object-contain filter drop-shadow-[0_6px_22px_rgba(212,175,55,0.55)] animate-loader-spin-3d"
          />
        </div>

        {/* Brand Typography & Smooth 3.2s Progress Bar */}
        <div className="text-center space-y-3 w-56 sm:w-64">
          <div className="space-y-1">
            <span className="font-serif text-lg sm:text-xl tracking-[0.28em] text-white font-medium uppercase block">
              Alma Signature
            </span>
            <span className="text-[10px] tracking-[0.32em] text-luxury-gold uppercase font-semibold block">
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
