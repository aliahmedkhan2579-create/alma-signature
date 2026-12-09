import { useState, useEffect, useRef } from 'react';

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
 * Lightweight IntersectionObserver scroll-reveal hook.
 * Never leaves elements hidden when IntersectionObserver is unavailable
 * or when reduced motion is enabled.
 */
export function useScrollReveal({
  threshold = 0.01,
  rootMargin = '120px 0px 240px 0px',
  once = true
} = {}) {
  const ref = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (!('IntersectionObserver' in window)) return true;
    return false;
  });

  useEffect(() => {
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    // Immediate visibility check if already in, above, or near the initial viewport
    const checkInitial = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight + 220 && rect.bottom > -120) {
        setIsVisible(true);
        return true;
      }
      return false;
    };

    if (checkInitial() && once) return;

    const rafId = window.requestAnimationFrame(checkInitial);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [prefersReduced, threshold, rootMargin, once]);

  return { ref, isVisible: prefersReduced || isVisible, prefersReduced };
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
