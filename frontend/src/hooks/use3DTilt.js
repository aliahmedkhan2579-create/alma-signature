import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Custom React hook for high-performance 3D perspective tilt & specular lighting
 * - Uses requestAnimationFrame to prevent layout thrashing
 * - Automatically detects and disables on touch devices and reduced-motion preferences
 * - Calculates rotateX, rotateY, translateZ and dynamic specular sheen position
 */
export function use3DTilt({
  maxTilt = 8,
  perspective = 1000,
  scale = 1.02,
  speed = 400,
  glare = true
} = {}) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});
  const [glareStyle, setGlareStyle] = useState({ opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const rafId = useRef(null);

  // Check if device is touch-only or user prefers reduced motion
  const isTouchDevice = typeof window !== 'undefined' && (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const handleMouseMove = useCallback((e) => {
    if (isTouchDevice || !ref.current) return;

    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
    }

    rafId.current = requestAnimationFrame(() => {
      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const percentX = (x - centerX) / centerX;
      const percentY = (y - centerY) / centerY;

      // Invert Y for standard natural 3D tilt
      const rotateX = (-percentY * maxTilt).toFixed(2);
      const rotateY = (percentX * maxTilt).toFixed(2);

      setStyle({
        transform: `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`,
        transition: 'transform 0.1s ease-out'
      });

      if (glare) {
        const glareX = ((x / rect.width) * 100).toFixed(1);
        const glareY = ((y / rect.height) * 100).toFixed(1);
        setGlareStyle({
          opacity: 0.18,
          background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(243, 229, 171, 0.45) 0%, rgba(212, 175, 55, 0.15) 35%, transparent 70%)`,
          transition: 'opacity 0.2s ease-out'
        });
      }
    });
  }, [isTouchDevice, maxTilt, perspective, scale, glare]);

  const handleMouseEnter = useCallback(() => {
    if (isTouchDevice) return;
    setIsHovered(true);
  }, [isTouchDevice]);

  const handleMouseLeave = useCallback(() => {
    if (isTouchDevice) return;
    setIsHovered(false);
    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
    }
    setStyle({
      transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
      transition: `transform ${speed}ms cubic-bezier(0.23, 1, 0.32, 1)`
    });
    setGlareStyle({
      opacity: 0,
      transition: `opacity ${speed}ms ease-out`
    });
  }, [isTouchDevice, perspective, speed]);

  useEffect(() => {
    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  return {
    ref,
    style: isTouchDevice ? {} : style,
    glareStyle: isTouchDevice ? { display: 'none' } : glareStyle,
    isHovered,
    bind: {
      onMouseMove: handleMouseMove,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave
    }
  };
}

export default use3DTilt;
