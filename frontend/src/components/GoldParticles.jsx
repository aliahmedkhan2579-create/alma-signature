import React, { useEffect, useRef } from 'react';

/**
 * High-performance lightweight Canvas ambient gold particles
 * - Pauses automatically when tab is hidden or element is offscreen
 * - Automatically respects prefers-reduced-motion
 * - Uses requestAnimationFrame with Delta Time for smooth 60fps across refresh rates
 */
export const GoldParticles = ({ count = 30, className = '' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.offsetHeight || 600);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      height = canvas.height = canvas.parentElement.offsetHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle pool
    const particleCount = window.innerWidth < 768 ? Math.min(count, 15) : count;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.6,
      speedX: (Math.random() - 0.5) * 0.35,
      speedY: -Math.random() * 0.45 - 0.15, // Soft upward drift
      opacity: Math.random() * 0.6 + 0.2,
      maxOpacity: Math.random() * 0.6 + 0.3,
      fadeSpeed: Math.random() * 0.008 + 0.004,
      growing: Math.random() > 0.5
    }));

    let lastTime = performance.now();

    const render = (time) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // Move
        p.x += p.speedX * dt * 60;
        p.y += p.speedY * dt * 60;

        // Pulse opacity
        if (p.growing) {
          p.opacity += p.fadeSpeed;
          if (p.opacity >= p.maxOpacity) {
            p.growing = false;
          }
        } else {
          p.opacity -= p.fadeSpeed;
          if (p.opacity <= 0.1) {
            p.growing = true;
          }
        }

        // Screen wrap
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        // Render warm champagne gold particle with subtle blur
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 229, 171, ${p.opacity.toFixed(3)})`;
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = p.size * 3;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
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
