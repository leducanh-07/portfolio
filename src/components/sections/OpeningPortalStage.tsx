'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { ScrambleEyebrow } from '@/components/ui/TextRevealPrimitives';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { TRANSLATIONS } from '@/data/translations';
import {
  useFinePointer,
  usePrefersReducedMotion,
} from '@/hooks/useContinuous3DStream';
import { gsap, useGSAP } from '@/lib/gsapClient';
import type { OpeningPortalStageProps } from '@/types/portfolio';

export function OpeningPortalStage({
  className = '',
}: OpeningPortalStageProps) {
  const { t } = useLanguage();
  const { isPlaying, togglePlay } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();

  const sectionRef = useRef<HTMLElement | null>(null);
  const portalRigRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const ringOuterARef = useRef<HTMLDivElement | null>(null);
  const ringOuterBRef = useRef<HTMLDivElement | null>(null);
  const ringOuterCRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const portalRig = portalRigRef.current;
      const ringA = ringOuterARef.current;
      const ringB = ringOuterBRef.current;
      const ringC = ringOuterCRef.current;
      if (!section || !portalRig) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const scrollTriggerConfig = {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.65,
        };

        gsap.fromTo(
          portalRig,
          { scale: 1, opacity: 1, y: 0 },
          {
            scale: 1.45,
            opacity: 0.12,
            y: -60,
            ease: 'none',
            scrollTrigger: scrollTriggerConfig,
          }
        );

        if (ringA) {
          gsap.fromTo(
            ringA,
            { scale: 1, opacity: 1 },
            {
              scale: 1.38,
              opacity: 0.18,
              ease: 'none',
              scrollTrigger: scrollTriggerConfig,
            }
          );
        }

        if (ringB) {
          gsap.fromTo(
            ringB,
            { scale: 1, opacity: 1 },
            {
              scale: 1.56,
              opacity: 0.14,
              ease: 'none',
              scrollTrigger: scrollTriggerConfig,
            }
          );
        }

        if (ringC) {
          gsap.fromTo(
            ringC,
            { scale: 1, opacity: 1 },
            {
              scale: 1.72,
              opacity: 0.1,
              ease: 'none',
              scrollTrigger: scrollTriggerConfig,
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isFinePointer || prefersReducedMotion) return;
    const section = sectionRef.current;
    const parallaxEl = parallaxRef.current;
    if (!section || !parallaxEl) return;

    const rect = section.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-ny * 10).toFixed(2);
    const ry = (nx * 14).toFixed(2);
    parallaxEl.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handlePointerLeave = () => {
    const parallaxEl = parallaxRef.current;
    if (!parallaxEl) return;
    parallaxEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
  };

  const monolithLabel = t(TRANSLATIONS.portal.monolithName);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={t(TRANSLATIONS.portal.stageAria)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative flex min-h-[94svh] sm:min-h-[100svh] flex-col items-center justify-center overflow-x-clip overflow-y-hidden px-4 pb-10 pt-24 ${className}`}
    >
      {/* Nocturnal Aurora Horizon Arc + 3D Perspective Depth Grid Floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[56vh] max-h-[520px] overflow-hidden"
      >
        <div className="portal-horizon-arc absolute inset-x-0 bottom-10 h-[340px] w-full opacity-90" />
        <div className="absolute inset-x-[-12%] bottom-[-8%] flex h-[320px] justify-center">
          <div className="portal-perspective-grid h-full w-full max-w-6xl opacity-85" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050408] via-[#050408]/65 to-transparent" />
      </div>

      {/* Scroll-Scrubbed 3D Portal Rig */}
      <div
        ref={portalRigRef}
        data-testid="portal-rig"
        className="stage-3d-deep relative z-10 flex w-full max-w-5xl flex-1 flex-col items-center justify-center will-change-transform"
      >
        <div
          ref={parallaxRef}
          className="preserve-3d relative flex w-full items-center justify-center py-12"
          style={{
            transform: 'rotateX(0deg) rotateY(0deg)',
            transition: prefersReducedMotion
              ? 'none'
              : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Depth Echo Monolith Behind Orbital Rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex select-none items-center justify-center"
            style={{ transform: 'translate3d(0, 0, -120px) scale(1.06)' }}
          >
            <p className="editorial-heading whitespace-nowrap bg-gradient-to-b from-purple-300/20 via-fuchsia-400/12 to-transparent bg-clip-text text-[18vw] tracking-[0.06em] text-transparent sm:text-[13vw] lg:text-[10.5rem]">
              {monolithLabel}
            </p>
          </div>

          {/* 3D Interlocking Orbital Gyroscope */}
          <div
            aria-hidden="true"
            className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {/* Ring A */}
            <div
              ref={ringOuterARef}
              className="preserve-3d absolute flex h-[260px] w-[260px] items-center justify-center will-change-transform sm:h-[360px] sm:w-[360px] lg:h-[440px] lg:w-[440px]"
            >
              <div className="portal-ring-a h-full w-full" />
            </div>

            {/* Ring B */}
            <div
              ref={ringOuterBRef}
              className="preserve-3d absolute flex h-[310px] w-[310px] items-center justify-center will-change-transform sm:h-[420px] sm:w-[420px] lg:h-[500px] lg:w-[500px]"
            >
              <div className="portal-ring-b h-full w-full" />
            </div>

            {/* Ring C */}
            <div
              ref={ringOuterCRef}
              className="preserve-3d absolute flex h-[350px] w-[350px] items-center justify-center will-change-transform sm:h-[460px] sm:w-[460px] lg:h-[540px] lg:w-[540px]"
            >
              <div className="portal-ring-c h-full w-full" />
            </div>
          </div>

          {/* Foreground Depth-Layered Monolith */}
          <div
            className="relative z-20 flex flex-col items-center text-center"
            style={{ transform: 'translate3d(0, 0, 64px)' }}
          >
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-300/30 bg-[#0b0716]/75 px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.22em] text-purple-100 uppercase backdrop-blur-md sm:text-xs">
              <span
                className="h-1.5 w-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_8px_#e879f9]"
                aria-hidden="true"
              />
              <ScrambleEyebrow as="span" text={t(TRANSLATIONS.portal.eyebrow)} />
            </p>

            <p className="editorial-heading text-[15vw] tracking-[0.04em] drop-shadow-[0_0_38px_rgba(168,85,247,0.38)] sm:text-[11.5vw] lg:text-[9.25rem]">
              <span className="sr-only">{monolithLabel}</span>
              <span
                aria-hidden="true"
                className="inline-flex items-baseline justify-center whitespace-nowrap"
                style={{ perspective: '1000px' }}
              >
                {Array.from(monolithLabel).map((char, idx) =>
                  char === ' ' ? (
                    <span
                      key={`${monolithLabel}-space-${idx}`}
                      className="inline-block w-[0.28em]"
                    >
                      &nbsp;
                    </span>
                  ) : (
                    <span
                      key={`${monolithLabel}-${idx}`}
                      className="inline-block overflow-hidden align-bottom pt-[0.16em] -mt-[0.16em] pb-[0.12em] -mb-[0.12em]"
                    >
                      {prefersReducedMotion ? (
                        <span className="text-monolith-sheen inline-block">
                          {char}
                        </span>
                      ) : (
                        <motion.span
                          initial={{
                            opacity: 0,
                            y: '105%',
                            rotateX: -36,
                            filter: 'blur(8px)',
                          }}
                          animate={{
                            opacity: 1,
                            y: '0%',
                            rotateX: 0,
                            filter: 'blur(0px)',
                          }}
                          transition={{
                            duration: 0.72,
                            delay: 0.08 + idx * 0.045,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="text-monolith-sheen inline-block will-change-transform"
                        >
                          {char}
                        </motion.span>
                      )}
                    </span>
                  )
                )}
              </span>
            </p>

            <p className="mt-4 max-w-lg px-2 font-mono text-xs tracking-wider text-purple-100/85 sm:text-sm">
              {t(TRANSLATIONS.portal.subtitle)}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Entrance Cue & Compact Soundtrack Pill */}
      <div className="relative z-20 mt-4 flex flex-col items-center gap-3.5">
        <button
          type="button"
          data-testid="portal-audio-trigger"
          aria-pressed={isPlaying}
          onClick={togglePlay}
          className="inline-flex items-center gap-2 rounded-full border border-purple-300/35 bg-[#0e0a1a]/75 px-4 py-2 font-mono text-[11px] font-medium tracking-wider text-purple-100 backdrop-blur-md transition hover:border-pink-400/70 hover:bg-purple-500/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
          )}
          <span>
            {isPlaying
              ? t(TRANSLATIONS.portal.audioPause)
              : t(TRANSLATIONS.portal.audioPlay)}
          </span>
        </button>

        <a
          href="#hero"
          data-testid="portal-scroll-cue"
          aria-label={t(TRANSLATIONS.portal.scrollToEnterAria)}
          className="portal-pulse-cue group inline-flex flex-col items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs tracking-[0.2em] text-purple-200/85 uppercase transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <span>{t(TRANSLATIONS.portal.scrollToEnter)}</span>
          <ArrowDown
            className="h-4 w-4 text-pink-400 transition-transform group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </section>
  );
}
