'use client';

import React, { useEffect, useRef } from 'react';

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  thickness: number;
  ageMs: number;
  lifeMs: number;
}

export interface ShootingStarsLayerProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

export function ShootingStarsLayer({ containerRef }: ShootingStarsLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    let width = canvas.clientWidth || 1000;
    let height = canvas.clientHeight || 800;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || 1000;
      height = canvas.clientHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const meteors: Meteor[] = [];
    let isVisible = false;
    let rafId = 0;
    let spawnTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let lastFrameMs = 0;

    const spawnMeteor = () => {
      // Streak predominantly left-to-right downward across the upper/mid Entertainment sky
      const fromLeft = Math.random() > 0.25;
      const startX = fromLeft
        ? width * (0.04 + Math.random() * 0.62)
        : width * (0.38 + Math.random() * 0.56);
      const startY = height * (0.03 + Math.random() * 0.36);

      const angleRad = fromLeft
        ? (22 + Math.random() * 14) * (Math.PI / 180)
        : (146 + Math.random() * 14) * (Math.PI / 180);

      const speedPxPerSec = 520 + Math.random() * 260;

      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angleRad) * speedPxPerSec,
        vy: Math.sin(angleRad) * speedPxPerSec,
        length: 110 + Math.random() * 95,
        thickness: 1.4 + Math.random() * 1.1,
        ageMs: 0,
        lifeMs: 950 + Math.random() * 450,
      });
    };

    const scheduleNextSpawn = () => {
      if (!isVisible) return;
      const delayMs = 1700 + Math.random() * 1200;
      spawnTimeoutId = setTimeout(() => {
        if (!isVisible) return;
        spawnMeteor();
        scheduleNextSpawn();
      }, delayMs);
    };

    const stopSpawnLoop = () => {
      if (spawnTimeoutId !== null) {
        clearTimeout(spawnTimeoutId);
        spawnTimeoutId = null;
      }
    };

    const drawFrame = (nowMs: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dtMs = lastFrameMs > 0 ? Math.min(50, nowMs - lastFrameMs) : 16;
      lastFrameMs = nowMs;
      const dtSec = dtMs * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = meteors.length - 1; i >= 0; i -= 1) {
        const m = meteors[i];
        m.ageMs += dtMs;

        if (m.ageMs >= m.lifeMs) {
          meteors.splice(i, 1);
          continue;
        }

        m.x += m.vx * dtSec;
        m.y += m.vy * dtSec;

        const lifeRatio = m.ageMs / m.lifeMs;
        // Quick smooth fade-in then graceful fade-out
        const alpha =
          lifeRatio < 0.16
            ? lifeRatio / 0.16
            : Math.max(0, 1 - (lifeRatio - 0.16) / 0.84);

        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speedMag) * m.length;
        const tailY = m.y - (m.vy / speedMag) * m.length;

        const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
        grad.addColorStop(0, 'rgba(168, 85, 247, 0)');
        grad.addColorStop(0.45, `rgba(168, 85, 247, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(0.82, `rgba(244, 114, 182, ${(alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = m.thickness;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();

        // Bright radial meteor tip spark
        const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 8);
        headGlow.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
        headGlow.addColorStop(0.45, `rgba(244, 114, 182, ${(alpha * 0.65).toFixed(3)})`);
        headGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startSky = () => {
      if (isVisible) return;
      isVisible = true;
      lastFrameMs = 0;

      // Immediate welcome diagonal meteor(s) every time the user enters Entertainment
      spawnMeteor();
      const welcomeDelay = setTimeout(() => {
        if (isVisible) spawnMeteor();
      }, 380);
      spawnTimeoutId = welcomeDelay;

      // Schedule ongoing infinite stream after initial pair
      const initStream = setTimeout(() => {
        if (isVisible) scheduleNextSpawn();
      }, 900);
      // Track only latest timer via cleanup wrapper
      const cleanupExtra = () => {
        clearTimeout(welcomeDelay);
        clearTimeout(initStream);
      };
      extraCleanupRef = cleanupExtra;

      if (!rafId) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    let extraCleanupRef: (() => void) | null = null;

    const pauseSky = () => {
      isVisible = false;
      stopSpawnLoop();
      if (extraCleanupRef) {
        extraCleanupRef();
        extraCleanupRef = null;
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ctx.clearRect(0, 0, width, height);
    };

    let observer: IntersectionObserver | null = null;
    const targetEl = containerRef.current;

    if (typeof IntersectionObserver !== 'undefined' && targetEl) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              startSky();
            } else {
              pauseSky();
            }
          }
        },
        { threshold: 0.12 }
      );
      observer.observe(targetEl);
    } else {
      startSky();
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    }

    window.addEventListener('resize', resize);

    return () => {
      pauseSky();
      if (observer) {
        observer.disconnect();
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', resize);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="shooting-stars-layer"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
