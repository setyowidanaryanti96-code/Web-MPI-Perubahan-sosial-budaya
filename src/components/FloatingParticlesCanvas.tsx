import React, { useEffect, useRef } from 'react';

interface FloatingParticlesCanvasProps {
  variant?: 'login' | 'era1' | 'era2' | 'era3';
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  alphaDir: number;
  color: string;
}

const PALETTES: Record<NonNullable<FloatingParticlesCanvasProps['variant']>, string[]> = {
  login: ['#22d3ee', '#38bdf8', '#fbbf24', '#a5f3fc'],
  era1: ['#fde047', '#fbbf24', '#67e8f9', '#fef08a'],
  era2: ['#22d3ee', '#38bdf8', '#fbbf24', '#7dd3fc'],
  era3: ['#22d3ee', '#34d399', '#fbbf24', '#67e8f9'],
};

export const FloatingParticlesCanvas: React.FC<FloatingParticlesCanvasProps> = ({
  variant = 'era1',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let lastTime = performance.now();

    const palette = PALETTES[variant];
    const particleCount = 34;
    const particles: Particle[] = [];

    const initParticles = () => {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * Math.max(width, 300),
          y: Math.random() * Math.max(height, 200),
          vx: (Math.random() - 0.5) * 18,
          vy: -8 - Math.random() * 18,
          radius: 1.4 + Math.random() * 2.6,
          alpha: 0.2 + Math.random() * 0.6,
          alphaDir: Math.random() > 0.5 ? 1 : -1,
          color: palette[i % palette.length],
        });
      }
    };

    const updateSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        initParticles();
      }
    };

    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const renderFrame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.alpha += p.alphaDir * 0.32 * dt;

          if (p.alpha >= 0.85) {
            p.alpha = 0.85;
            p.alphaDir = -1;
          } else if (p.alpha <= 0.18) {
            p.alpha = 0.18;
            p.alphaDir = 1;
          }

          if (p.y < -12) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 10;
          if (p.x > width + 12) p.x = -10;
        }

        // Glow halo
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.35;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Bright core
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(renderFrame);
      }
    };

    animationId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
