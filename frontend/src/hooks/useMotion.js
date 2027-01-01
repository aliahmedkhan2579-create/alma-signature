import { useState, useEffect } from 'react';

/**
 * Reactive hook that respects OS/browser `prefers-reduced-motion: reduce`.
 */
export function usePrefersReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReduced(e.matches);

    if (mql.addEventListener) {
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, []);

  return prefersReduced;
}

/**
 * Scroll threshold hook using passive listener + requestAnimationFrame
 * for sticky navbar elevation without main-thread scroll jank.
 */
export function useScrolled(offset = 18) {
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > offset : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let ticking = false;

    const update = () => {
      const next = window.scrollY > offset;
      setScrolled((prev) => (prev !== next ? next : prev));
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);

  return scrolled;
}
