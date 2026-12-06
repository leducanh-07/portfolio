'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  tint: string;
  isPulseStar: boolean;
}

const STAR_TINTS = [
  'rgba(245, 243, 255,',
  'rgba(192, 132, 252,',
  'rgba(244, 114, 182,',
];

export function MysticalBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll();
  const blobOneY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const blobTwoY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const blobThreeY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;

    const createStars = (w: number, h: number): Star[] => {
      const count = Math.min(75, Math.max(36, Math.floor((w * h) / 24000)));
      const stars: Star[] = [];
      for (let i = 0; i < count; i += 1) {
        const isPulseStar = i % 7 < 2; // ~28% periodic glowing hero stars
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: isPulseStar ? 1.1 + Math.random() * 1.1 : 0.6 + Math.random() * 1.1,
          baseAlpha: isPulseStar ? 0.35 + Math.random() * 0.35 : 0.2 + Math.random() * 0.4,
          speed: isPulseStar ? 0.95 + Math.random() * 1.15 : 0.7 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          tint: STAR_TINTS[i % STAR_TINTS.length],
          isPulseStar,
        });
      }
      return stars;
    };

    let stars: Star[] = createStars(width, height);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height);
    };

    resizeCanvas();

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const seconds = timeMs * 0.001;

      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i];
        const pulse = prefersReducedMotion
          ? 0.45
          : (Math.sin(seconds * star.speed + star.phase) + 1) * 0.5;
        const glowFactor = Math.pow(pulse, 2.2);

        if (star.isPulseStar) {
          // Soft radial glow halo swelling periodically
          const haloRadius = star.radius * (3.2 + glowFactor * 3.5);
          const haloAlpha = 0.14 + glowFactor * 0.42;
          const haloGrad = ctx.createRadialGradient(
            star.x,
            star.y,
            0,
            star.x,
            star.y,
            haloRadius
          );
          haloGrad.addColorStop(0, `${star.tint} ${haloAlpha.toFixed(3)})`);
          haloGrad.addColorStop(
            0.45,
            `${star.tint} ${(haloAlpha * 0.35).toFixed(3)})`
          );
          haloGrad.addColorStop(1, `${star.tint} 0)`);

          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(star.x, star.y, haloRadius, 0, Math.PI * 2);
          ctx.fill();

          // Crisp 4-point sparkle cross glint near peak glow
          if (glowFactor > 0.55) {
            const glintAlpha = ((glowFactor - 0.55) / 0.45) * 0.85;
            const glintLen = star.radius * (2.6 + glowFactor * 2.8);
            ctx.strokeStyle = `rgba(255, 255, 255, ${glintAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(star.x - glintLen, star.y);
            ctx.lineTo(star.x + glintLen, star.y);
            ctx.moveTo(star.x, star.y - glintLen);
            ctx.lineTo(star.x, star.y + glintLen);
            ctx.stroke();
          }

          // Bright core
          const coreAlpha = Math.min(1, 0.45 + glowFactor * 0.55);
          ctx.beginPath();
          ctx.arc(
            star.x,
            star.y,
            star.radius * (1 + glowFactor * 0.35),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = `${star.tint} ${coreAlpha.toFixed(3)})`;
          ctx.fill();
        } else {
          const alpha = Math.max(0.15, Math.min(0.85, 0.15 + glowFactor * 0.7));
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fillStyle = `${star.tint} ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      let lastDrawMs = 0;
      const tick = (timeMs: number) => {
        if (timeMs - lastDrawMs >= 33) {
          lastDrawMs = timeMs;
          drawFrame(timeMs);
        }
        animationFrameId = window.requestAnimationFrame(tick);
      };
      animationFrameId = window.requestAnimationFrame(tick);
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion || !spotlightRef.current) return;
      spotlightRef.current.style.setProperty('--spot-x', `${event.clientX}px`);
      spotlightRef.current.style.setProperty('--spot-y', `${event.clientY}px`);
      spotlightRef.current.style.opacity = '1';
    };

    const handlePointerLeave = () => {
      if (!spotlightRef.current) return;
      spotlightRef.current.style.opacity = '0.45';
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050408]"
    >
      {/* Subtle corner Aurora whispers with GPU-only scroll parallax */}
      <motion.div
        style={{
          y: blobOneY,
          background:
            'radial-gradient(circle at center, rgba(168, 85, 247, 0.45), rgba(126, 34, 206, 0.14) 55%, transparent 75%)',
        }}
        className="animate-aurora-drift will-change-transform absolute -left-36 -top-32 h-[32rem] w-[32rem] rounded-full opacity-28 blur-[96px]"
      />
      <motion.div
        style={{
          y: blobTwoY,
          animationDelay: '-6s',
          background:
            'radial-gradient(circle at center, rgba(236, 72, 153, 0.42), rgba(192, 132, 252, 0.14) 55%, transparent 75%)',
        }}
        className="animate-aurora-drift will-change-transform absolute -right-28 top-1/4 h-[28rem] w-[28rem] rounded-full opacity-24 blur-[96px]"
      />
      <motion.div
        style={{
          y: blobThreeY,
          animationDelay: '-11s',
          background:
            'radial-gradient(circle at center, rgba(147, 51, 234, 0.38), rgba(244, 114, 182, 0.15) 55%, transparent 75%)',
        }}
        className="animate-aurora-drift will-change-transform absolute -bottom-40 left-1/3 h-[30rem] w-[30rem] rounded-full opacity-20 blur-[96px]"
      />

      {/* Periodically glowing starfield canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Pointer radial spotlight */}
      <div
        ref={spotlightRef}
        className="absolute inset-0 transition-opacity duration-500"
        style={
          {
            opacity: 0.42,
            '--spot-x': '50%',
            '--spot-y': '35%',
            background:
              'radial-gradient(540px circle at var(--spot-x) var(--spot-y), rgba(168, 85, 247, 0.12), rgba(236, 72, 153, 0.05) 40%, transparent 72%)',
          } as React.CSSProperties
        }
      />

      {/* Subtle editorial grid & edge framing */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(192,132,252,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(192,132,252,0.5) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 55%, rgba(5, 4, 8, 0.5) 100%)',
        }}
      />
    </div>
  );
}
