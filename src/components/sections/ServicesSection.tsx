'use client';

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Layers } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';
import {
  BlurSlideText,
  EditorialHeading,
  ScrambleEyebrow,
} from '@/components/ui/TextRevealPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { SERVICE_PILLARS } from '@/data/showcase';
import { TRANSLATIONS } from '@/data/translations';
import {
  useContinuous3DStream,
  useFinePointer,
  usePrefersReducedMotion,
  wrapOffset,
} from '@/hooks/useContinuous3DStream';
import type { ServicePillarItem, ServiceWireframeVariant } from '@/types/portfolio';

function formatNum(value: number, decimals = 2): number {
  const rounded = Number(value.toFixed(decimals));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function computeServiceCardLayout(
  u: number,
  prefersReducedMotion: boolean
) {
  const absU = Math.abs(u);

  if (prefersReducedMotion) {
    const isCenter = absU < 0.5;
    return {
      transform: isCenter
        ? 'translate3d(0px, 0px, 36px) rotateY(0deg) scale(1)'
        : 'translate3d(0px, 0px, -40px) scale(0.95)',
      opacity: isCenter ? 1 : 0,
      zIndex: isCenter ? 30 : 10,
    };
  }

  const tx = Math.sin(u * (Math.PI / 2)) * 96;
  const ty = Math.min(18, absU * 10);
  const tz = 36 - Math.min(2, absU) * 120;
  const rotY = u * 44;
  const scale = Math.max(0.76, 1 - absU * 0.12);
  const opacity =
    absU <= 1
      ? 1 - 0.62 * absU
      : Math.max(0, 0.38 * (1 - (absU - 1) / 0.85));
  const zIndex = Math.max(1, Math.round(30 - absU * 8));

  return {
    transform: `translate3d(${formatNum(tx, 1)}px, ${formatNum(ty, 1)}px, ${formatNum(tz, 1)}px) rotateY(${formatNum(rotY, 2)}deg) scale(${formatNum(scale, 3)})`,
    opacity: formatNum(opacity, 3),
    zIndex,
  };
}

function ServiceWireframeSvg({
  variant,
  accentFrom,
  accentTo,
}: {
  variant: ServiceWireframeVariant;
  accentFrom: string;
  accentTo: string;
}) {
  const gradId = `svc-wire-${variant}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 120"
      className="h-24 w-full max-w-[220px] overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accentFrom} />
          <stop offset="100%" stopColor={accentTo} />
        </linearGradient>
      </defs>

      {variant === 'architecture' && (
        <g fill="none" stroke={`url(#${gradId})`} strokeWidth="1.35">
          {/* Isometric stacked SSR / App Router planes */}
          <polygon points="110,12 184,36 110,60 36,36" opacity="0.9" />
          <polygon points="110,34 184,58 110,82 36,58" opacity="0.6" />
          <polygon points="110,56 184,80 110,104 36,80" opacity="0.38" />
          <line x1="110" y1="12" x2="110" y2="104" strokeDasharray="3 3" opacity="0.7" />
          <line x1="36" y1="36" x2="36" y2="80" opacity="0.55" />
          <line x1="184" y1="36" x2="184" y2="80" opacity="0.55" />
          <circle cx="110" cy="36" r="3.5" fill={accentTo} stroke="none" />
          <circle cx="184" cy="36" r="2.5" fill={accentFrom} stroke="none" />
          <circle cx="36" cy="36" r="2.5" fill={accentFrom} stroke="none" />
        </g>
      )}

      {variant === 'motion' && (
        <g fill="none" stroke={`url(#${gradId})`} strokeWidth="1.35">
          {/* Orbital 3D kinetic rings & spring Bezier trajectory */}
          <ellipse cx="110" cy="60" rx="74" ry="26" transform="rotate(-14 110 60)" opacity="0.85" />
          <ellipse cx="110" cy="60" rx="54" ry="18" transform="rotate(18 110 60)" opacity="0.55" />
          <path d="M 32 84 C 70 16, 150 104, 188 32" strokeDasharray="4 3" opacity="0.9" />
          <circle cx="110" cy="60" r="6" fill={accentFrom} opacity="0.85" stroke="none" />
          <circle cx="58" cy="48" r="3" fill={accentTo} stroke="none" />
          <circle cx="164" cy="68" r="3" fill={accentTo} stroke="none" />
          <circle cx="188" cy="32" r="2.5" fill="#ffffff" stroke="none" />
        </g>
      )}

      {variant === 'audio' && (
        <g fill="none" stroke={`url(#${gradId})`} strokeWidth="1.4">
          {/* Circular FFT resonance + harmonic bar matrix */}
          <circle cx="64" cy="60" r="34" opacity="0.4" />
          <circle cx="64" cy="60" r="22" strokeDasharray="3 3" opacity="0.85" />
          <circle cx="64" cy="60" r="7" fill={accentTo} stroke="none" opacity="0.9" />
          <line x1="116" y1="86" x2="116" y2="42" strokeLinecap="round" strokeWidth="3" />
          <line x1="130" y1="86" x2="130" y2="24" strokeLinecap="round" strokeWidth="3" />
          <line x1="144" y1="86" x2="144" y2="50" strokeLinecap="round" strokeWidth="3" />
          <line x1="158" y1="86" x2="158" y2="18" strokeLinecap="round" strokeWidth="3" />
          <line x1="172" y1="86" x2="172" y2="38" strokeLinecap="round" strokeWidth="3" />
          <line x1="186" y1="86" x2="186" y2="56" strokeLinecap="round" strokeWidth="3" />
          <path d="M 22 60 Q 43 32, 64 60 T 106 60" opacity="0.7" />
        </g>
      )}

      {variant === 'system' && (
        <g fill="none" stroke={`url(#${gradId})`} strokeWidth="1.35">
          {/* 3-layer design token matrix & component bus */}
          <rect x="26" y="20" width="42" height="22" rx="5" opacity="0.85" />
          <rect x="26" y="49" width="42" height="22" rx="5" opacity="0.65" />
          <rect x="26" y="78" width="42" height="22" rx="5" opacity="0.45" />
          <rect x="148" y="34" width="46" height="52" rx="8" opacity="0.9" />
          <line x1="158" y1="50" x2="184" y2="50" opacity="0.7" />
          <line x1="158" y1="60" x2="178" y2="60" opacity="0.5" />
          <line x1="158" y1="70" x2="182" y2="70" opacity="0.5" />
          <path d="M 68 31 C 108 31, 108 48, 148 48" opacity="0.85" />
          <path d="M 68 60 L 148 60" opacity="0.85" />
          <path d="M 68 89 C 108 89, 108 72, 148 72" opacity="0.85" />
          <circle cx="108" cy="60" r="4" fill={accentTo} stroke="none" />
        </g>
      )}
    </svg>
  );
}

export function ServicesSection() {
  const { t } = useLanguage();
  const [isRailHovered, setIsRailHovered] = useState(false);

  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();

  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const tiltWrapperRef = useRef<HTMLDivElement | null>(null);
  const total = SERVICE_PILLARS.length;

  const applyCardTransforms = useCallback(
    (phase: number) => {
      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const u = wrapOffset(i, phase, total);
        const layout = computeServiceCardLayout(u, prefersReducedMotion);
        el.style.transform = layout.transform;
        el.style.opacity = String(layout.opacity);
        el.style.zIndex = String(layout.zIndex);
      }
    },
    [prefersReducedMotion, total]
  );

  const { activeIndex, focusTo, stepBy, stageHandlers } = useContinuous3DStream({
    itemCount: total,
    initialIndex: 0,
    speed: 0.22,
    paused: isRailHovered,
    reducedMotion: prefersReducedMotion,
    dragSensitivity: 200,
    onFrame: applyCardTransforms,
  });

  const wrappedStageHandlers = useMemo(
    () => ({
      onMouseEnter: stageHandlers.onMouseEnter,
      onMouseLeave: () => {
        stageHandlers.onMouseLeave();
        if (tiltWrapperRef.current) {
          tiltWrapperRef.current.style.transform =
            'rotateX(0deg) rotateY(0deg)';
        }
      },
      onPointerDown: stageHandlers.onPointerDown,
      onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
        stageHandlers.onPointerMove(e);
        if (isFinePointer && !prefersReducedMotion && tiltWrapperRef.current) {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const normX = (e.clientX - rect.left) / rect.width - 0.5;
            const normY = (e.clientY - rect.top) / rect.height - 0.5;
            const rx = formatNum(-normY * 14, 2);
            const ry = formatNum(normX * 14, 2);
            tiltWrapperRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
          }
        }
      },
      onPointerUp: stageHandlers.onPointerUp,
      onPointerCancel: stageHandlers.onPointerCancel,
      onKeyDown: stageHandlers.onKeyDown,
    }),
    [isFinePointer, prefersReducedMotion, stageHandlers]
  );

  const handleRailKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepBy(-1);
    }
  };

  const tiltInitialStyle = useMemo(
    () => ({ transform: 'rotateX(0deg) rotateY(0deg)' }),
    []
  );

  const cardInitialStyles = useMemo(
    () =>
      SERVICE_PILLARS.map((_, idx) => {
        const u = wrapOffset(idx, 0, total);
        const layout = computeServiceCardLayout(u, prefersReducedMotion);
        return {
          transform: layout.transform,
          opacity: layout.opacity,
          zIndex: layout.zIndex,
          transition: prefersReducedMotion
            ? 'none'
            : 'border-color 0.3s ease, box-shadow 0.3s ease',
        };
      }),
    [prefersReducedMotion, total]
  );

  const activePillar: ServicePillarItem =
    SERVICE_PILLARS[activeIndex] ?? SERVICE_PILLARS[0];

  return (
    <section
      id="services"
      className="relative overflow-x-clip px-4 py-24 sm:px-6 sm:py-32 lg:px-10"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header */}
        <ScrollReveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <ScrambleEyebrow
              text={t(TRANSLATIONS.services.eyebrow)}
              className="font-mono text-xs font-medium tracking-[0.2em] text-pink-300 uppercase"
            />
            <EditorialHeading
              text={t(TRANSLATIONS.services.heading)}
              className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl"
            />
            <BlurSlideText
              text={t(TRANSLATIONS.services.subtitle)}
              className="mt-4 max-w-2xl text-base leading-relaxed text-purple-50/85 sm:text-lg"
            />
          </div>
        </ScrollReveal>

        {/* 2-Column Split: 3D Orbital Prism Stage (Left) + Synced Capability Pillars Rail (Right) */}
        <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: 3D Orbital Perspective Prism Showcase Stage */}
          <div className="lg:col-span-6">
            <div
              data-testid="services-prism-stage"
              tabIndex={0}
              aria-label={t(TRANSLATIONS.services.stageAria)}
              onKeyDown={wrappedStageHandlers.onKeyDown}
              onMouseEnter={wrappedStageHandlers.onMouseEnter}
              onMouseLeave={wrappedStageHandlers.onMouseLeave}
              onPointerDown={wrappedStageHandlers.onPointerDown}
              onPointerMove={wrappedStageHandlers.onPointerMove}
              onPointerUp={wrappedStageHandlers.onPointerUp}
              onPointerCancel={wrappedStageHandlers.onPointerCancel}
              className="stage-3d-deep relative flex h-[430px] w-full cursor-grab touch-pan-y select-none items-center justify-center rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 active:cursor-grabbing sm:h-[460px]"
            >
              {/* Dynamic Ambient Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full opacity-30 blur-3xl transition-all duration-700"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${activePillar.accentFrom}, ${activePillar.accentTo} 55%, transparent 78%)`,
                }}
              />

              {/* Subtle Pointer Tilt Wrapper */}
              <div
                ref={tiltWrapperRef}
                className={`preserve-3d relative h-[380px] w-full max-w-[460px] sm:h-[410px] ${
                  prefersReducedMotion
                    ? ''
                    : 'transition-transform duration-300 ease-out'
                }`}
                style={tiltInitialStyle}
              >
                {SERVICE_PILLARS.map((pillar, idx) => {
                  const isActive = idx === activeIndex;

                  return (
                    <article
                      key={pillar.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      aria-hidden={!isActive}
                      style={cardInitialStyles[idx]}
                      className={`apple-liquid-glass preserve-3d absolute inset-0 flex flex-col justify-between rounded-3xl p-6 sm:p-7 ${
                        isActive
                          ? 'border-pink-400/50 shadow-[0_0_52px_-12px_rgba(236,72,153,0.52)]'
                          : 'pointer-events-none border-purple-300/20'
                      }`}
                    >
                      {/* Top Bar: Index + SLA Tag */}
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-pink-300">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{pillar.indexLabel}</span>
                        </span>
                        <span className="rounded-full border border-purple-300/30 bg-purple-500/15 px-3 py-1 font-mono text-[11px] font-medium text-purple-100">
                          {t(pillar.slaTag)}
                        </span>
                      </div>

                      {/* Custom Architectural SVG Wireframe */}
                      <div className="pop-z-sm my-3 flex items-center justify-center rounded-2xl border border-white/10 bg-[#06050b]/70 px-4 py-3">
                        <ServiceWireframeSvg
                          variant={pillar.wireframeVariant}
                          accentFrom={pillar.accentFrom}
                          accentTo={pillar.accentTo}
                        />
                      </div>

                      {/* Title & Deliverables */}
                      <div>
                        <h3 className="editorial-heading text-2xl text-white sm:text-3xl">
                          {t(pillar.title)}
                        </h3>
                        <p className="mt-1.5 text-sm text-purple-200/90">
                          {t(pillar.subtitle)}
                        </p>

                        <div className="mt-4">
                          <p className="mb-2 font-mono text-[10px] tracking-widest text-purple-200/65 uppercase">
                            {t(TRANSLATIONS.services.deliverablesLabel)}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {pillar.deliverables.map((item) => (
                              <span
                                key={item.en}
                                className="rounded-full border border-purple-300/25 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-purple-50"
                              >
                                {t(item)}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Synced Vertical Capability Pillars Rail */}
          <div
            data-testid="services-pillars-rail"
            onMouseEnter={() => setIsRailHovered(true)}
            onMouseLeave={() => setIsRailHovered(false)}
            onKeyDown={handleRailKeyDown}
            className="space-y-3.5 lg:col-span-6"
          >
            {SERVICE_PILLARS.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => focusTo(idx)}
                  onClick={() => focusTo(idx)}
                  aria-pressed={isActive}
                  className={`relative w-full overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    isActive
                      ? 'apple-liquid-glass border-pink-400/60 shadow-[0_0_36px_-10px_rgba(236,72,153,0.5)]'
                      : 'glass-card border-purple-300/20 opacity-80 hover:border-purple-300/45 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                          isActive
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-[0_0_16px_rgba(236,72,153,0.6)]'
                            : 'border border-purple-300/25 bg-white/5 text-purple-200'
                        }`}
                      >
                        {pillar.indexLabel}
                      </span>

                      <div>
                        <h3 className="font-sans text-base font-bold tracking-tight text-white sm:text-lg">
                          {t(pillar.title)}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-purple-50/80">
                          {t(pillar.description)}
                        </p>
                      </div>
                    </div>

                    <span className="hidden shrink-0 rounded-full border border-purple-300/25 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-pink-200 sm:inline-flex">
                      {t(pillar.slaTag)}
                    </span>
                  </div>

                  {/* Static Active Accent Bar Synced to Live Stream */}
                  <div
                    aria-hidden="true"
                    className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-white/10"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 transition-[width,opacity] duration-300 ease-out"
                      style={{
                        width: isActive ? '100%' : '0%',
                        opacity: isActive ? 1 : 0,
                        transition: prefersReducedMotion ? 'none' : undefined,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
