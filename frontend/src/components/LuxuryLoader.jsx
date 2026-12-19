import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import masterLogo from '../assets/alma-master-logo-tight.webp';

/**
 * Silky Luxury Brand Curtain
 * - Displays briefly (~1.15s) only on the initial storefront session visit
 * - Never delays access to shopping: users can click anywhere, press Escape, or click "Enter Atelier" to dismiss instantly
 * - Respects prefers-reduced-motion: reduce (auto-skips immediately)
 * - Uses isolated perspective stage for the double-sided Alma Signature emblem
 */
export const LuxuryLoader = () => {
  const prefersReduced = usePrefersReducedMotion();

  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
      if (sessionStorage.getItem('alma_atelier_intro_seen') === '1') return false;
      return true;
    } catch {
      return false;
    }
  });

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem('alma_atelier_intro_seen', '1');
    } catch {}
    setVisible(false);
  }, []);

  useEffect(() => {
    if (prefersReduced) {
      dismiss();
      return;
    }
    if (!visible) return;

    const timer = setTimeout(() => {
      dismiss();
    }, 1150);

    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, prefersReduced, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="luxury-curtain"
          data-testid="luxury-loader"
          role="status"
          aria-label="Opening Alma Signature Boutique"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          className="fixed inset-0 w-full h-[100dvh] z-[150] bg-[#060606] flex flex-col items-center justify-center px-6 overflow-hidden cursor-pointer select-none"
        >
          {/* Ambient Champagne Radial Halo */}
          <div
            className="absolute w-72 h-72 sm:w-[420px] sm:h-[420px] bg-luxury-gold/10 rounded-full blur-[110px] pointer-events-none"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center space-y-6 w-full max-w-xs"
          >
            {/* Orbital Precision Halo + Double-Sided Emblem */}
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
              <div className="absolute inset-0 z-0 pointer-events-none" style={{ isolation: 'isolate' }} aria-hidden="true">
                <div className="absolute inset-0 rounded-full border border-luxury-gold/20 border-t-luxury-gold border-r-luxury-gold/60 animate-loader-ring-cw" />
                <div className="absolute inset-3 rounded-full border border-dashed border-luxury-gold/30 border-b-luxury-gold/80 animate-loader-ring-ccw" />
                <div className="absolute inset-6 rounded-full bg-gradient-to-b from-luxury-gold/10 via-transparent to-luxury-gold/5 border border-luxury-gold/20" />
              </div>

              <div
                className="relative z-20 w-28 h-36 sm:w-32 sm:h-40 flex items-center justify-center"
                style={{ perspective: '950px', isolation: 'isolate', transform: 'translateZ(0)' }}
              >
                <div className="relative w-full h-full flex items-center justify-center animate-loader-spin-3d">
                  <img
                    src={masterLogo}
                    alt="Alma Signature — Luxury Perfumes & Extrait de Parfum"
                    className="w-full h-full object-contain filter drop-shadow-[0_6px_22px_rgba(212,175,55,0.55)]"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  />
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

            {/* Brand Typography & Silky Progress Bar */}
            <div className="text-center space-y-3 w-full max-w-[260px]">
              <div className="space-y-1">
                <span className="font-serif text-base sm:text-xl tracking-[0.26em] text-white font-medium uppercase block whitespace-nowrap">
                  Alma Signature
                </span>
                <span className="text-[9.5px] sm:text-[10px] tracking-[0.26em] text-luxury-gold uppercase font-semibold block">
                  Haute Parfumerie · Extrait de Parfum
                </span>
              </div>

              <div className="w-full h-[2px] bg-zinc-800/90 rounded-full overflow-hidden">
                <div className="w-full h-full bg-gradient-to-r from-luxury-gold-dark via-luxury-gold-light to-luxury-gold animate-loader-progress" />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dismiss();
                }}
                className="text-[10px] uppercase tracking-[0.25em] text-zinc-400 hover:text-luxury-gold transition-colors pt-1"
              >
                Enter Atelier →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LuxuryLoader;
