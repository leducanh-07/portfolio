'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsapClient';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  maxPull?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.28,
  maxPull = 18,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof window === 'undefined') return;

    reducedMotionRef.current =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotionRef.current) return;

    xToRef.current = gsap.quickTo(el, 'x', {
      duration: 0.45,
      ease: 'elastic.out(1, 0.4)',
    });
    yToRef.current = gsap.quickTo(el, 'y', {
      duration: 0.45,
      ease: 'elastic.out(1, 0.4)',
    });

    return () => {
      xToRef.current = null;
      yToRef.current = null;
      gsap.killTweensOf(el);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current) return;
    const el = wrapperRef.current;
    if (!el || !xToRef.current || !yToRef.current) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const rawX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const rawY = (e.clientY - (rect.top + rect.height / 2)) * strength;

    const clampedX = Math.max(-maxPull, Math.min(maxPull, rawX));
    const clampedY = Math.max(-maxPull, Math.min(maxPull, rawY));

    xToRef.current(clampedX);
    yToRef.current(clampedY);
  };

  const handlePointerLeave = () => {
    xToRef.current?.(0);
    yToRef.current?.(0);
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-flex will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
