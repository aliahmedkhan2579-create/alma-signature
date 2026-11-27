import React, { useState, useEffect } from 'react';
import masterLogo from '../assets/alma-master-logo-tight.png';

/**
 * Cinematic Luxury Brand Entry Loader
 * - Appears on initial application load with a smooth, opulent fade
 * - Disappears seamlessly once assets/DOM are ready
 * - Never blocks navigation or traps the user
 */
export const LuxuryLoader = () => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Only show for 700ms on initial boot
    const timer1 = setTimeout(() => {
      setFading(true);
    }, 600);

    const timer2 = setTimeout(() => {
      setVisible(false);
    }, 950);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#070707] flex flex-col items-center justify-center pointer-events-none transition-opacity duration-500 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* Ambient Radial Lighting */}
      <div className="absolute w-80 h-80 bg-luxury-gold/15 rounded-full blur-[100px] animate-pulse" />

      <div className="relative z-10 flex flex-col items-center space-y-4">
        {/* Pulsing Authentic Gold Emblem */}
        <div className="relative">
          <div className="absolute inset-0 bg-luxury-gold/30 rounded-full blur-xl animate-ping" style={{ animationDuration: '2s' }} />
          <img
            src={masterLogo}
            alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
            className="w-[130px] max-w-[140px] h-auto object-contain filter drop-shadow-[0_4px_20px_rgba(212,175,55,0.5)] animate-pulse"
          />
        </div>

        <div className="text-center space-y-1">
          <span className="font-serif text-lg tracking-[0.25em] text-white font-medium uppercase block">
            Alma Signature
          </span>
          <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-semibold block">
            Haute Parfumerie
          </span>
        </div>
      </div>
    </div>
  );
};

export default LuxuryLoader;
