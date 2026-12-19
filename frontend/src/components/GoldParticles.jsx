import React, { useEffect, useRef } from 'react';

/**
 * Lightweight Canvas Champagne-Gold Atmospheric Mote Field
 * - Automatically pauses when tab is hidden or hero canvas scrolls out of viewport
 * - Disables completely under `prefers-reduced-motion: reduce`
 * - Reduces particle density and avoids expensive shadowBlur on mobile GPUs for 60fps
 */
export const GoldParticles = ({ count = 24, className = '' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let isInViewport = true;
    let isTabVisible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);

    let width = canvas.parentElement?.offsetWidth || window.innerWidth;
    let height = canvas.parentElement?.offsetHeight || 600;

    const syncCanvasSize = () => {
      if (!canvas.parentElement) return;
      width = canvas.parentElement.offsetWidth;
      height = canvas.parentElement.offsetHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    const particleCount = isMobile ? Math.min(count, 10) : count;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.6 + 0.5,
      speedX: (Math.random() - 0.5) * 0.24,
      speedY: -Math.random() * 0.34 - 0.1,
      opacity: Math.random() * 0.45 + 0.12,
      maxOpacity: Math.random() * 0.45 + 0.25,
      fadeSpeed: Math.random() * 0.005 + 0.0025,
      growing: Math.random() > 0.5
    }));

    let lastTime = performance.now();

    const render = (time) => {
      if (!isInViewport || !isTabVisible) {
        animationFrameId = null;
        return;
      }

      const dt = Math.min((time - lastTime) / 1000, 0.06);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.speedX * dt * 60;
        p.y += p.speedY * dt * 60;

        if (p.growing) {
          p.opacity += p.fadeSpeed;
          if (p.opacity >= p.maxOpacity) p.growing = false;
        } else {
          p.opacity -= p.fadeSpeed;
          if (p.opacity <= 0.08) p.growing = true;
        }

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(236, 200, 118, ${p.opacity.toFixed(3)})`;
        if (!isMobile) {
          ctx.shadowColor = 'rgba(212, 175, 55, 0.55)';
          ctx.shadowBlur = p.size * 2.5;
        }
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    const startIfReady = () => {
      if (isInViewport && isTabVisible && animationFrameId === null) {
        lastTime = performance.now();
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    const stop = () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          isInViewport = entries[0]?.isIntersecting ?? true;
          if (isInViewport) startIfReady();
          else stop();
        },
        { threshold: 0.01 }
      );
      observer.observe(canvas);
    }

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible) startIfReady();
      else stop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startIfReady();

    return () => {
      window.removeEventListener('resize', syncCanvasSize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (observer) observer.disconnect();
      stop();
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none z-0 ${className}`}
      aria-hidden="true"
    />
  );
};

export default GoldParticles;
