'use client';

import React, { useCallback, useMemo, useRef } from 'react';
import { FlaskConical, Gauge, Sparkles } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';
import {
  BlurSlideText,
  EditorialHeading,
  ScrambleEyebrow,
} from '@/components/ui/TextRevealPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { LAB_EXPERIMENTS } from '@/data/showcase';
import { TRANSLATIONS } from '@/data/translations';
import {
  useContinuous3DStream,
  useDesktopWidth,
  usePrefersReducedMotion,
  wrapOffset,
} from '@/hooks/useContinuous3DStream';
import type { LabExperimentItem } from '@/types/portfolio';

const INITIAL_INDEX = 2;

function formatNum(value: number): string {
  const rounded = Math.abs(value) < 0.005 ? 0 : Number(value.toFixed(2));
  return String(rounded);
}

function formatScale(value: number): string {
  return String(Number(value.toFixed(3)));
}

function computeLabCardStyle(
  index: number,
  phase: number,
  total: number,
  isDesktopWidth: boolean,
  prefersReducedMotion: boolean,
  hoveredCardIdx: number | null
) {
  const u = wrapOffset(index, phase, total);
  const absU = Math.abs(u);
  const fanSpreadX = isDesktopWidth ? 112 : 52;

  const tx = u * fanSpreadX;
  const tyBase =
    absU < 0.5
      ? -18 * (1 - absU * 2) + absU * absU * 14
      : absU * absU * 14;
  const tzBase =
    (2 - Math.min(2.4, absU)) * 24 +
    (absU < 0.6 ? (1 - absU / 0.6) * 56 : 0);
  const rotZ = prefersReducedMotion ? 0 : u * 8.5;
  const rotY = prefersReducedMotion ? 0 : u * -10;
  const scaleBase = absU < 0.6 ? 0.94 + (1 - absU / 0.6) * 0.12 : 0.94;

  const isHoveredCard = hoveredCardIdx === index;
  const ty = isHoveredCard ? tyBase - 6 : tyBase;
  const tz = isHoveredCard ? tzBase + 32 : tzBase;
  const scale = isHoveredCard ? scaleBase * 1.04 : scaleBase;

  const opacity =
    absU <= 2
      ? 1 - 0.11 * absU
      : Math.max(0, 0.78 * (1 - (absU - 2) / 0.42));

  const zIndex = isHoveredCard ? 45 : Math.max(1, Math.round(40 - absU * 8));

  const transform = `translate3d(${formatNum(tx)}px, ${formatNum(ty)}px, ${formatNum(tz)}px) rotateZ(${formatNum(rotZ)}deg) rotateY(${formatNum(rotY)}deg) scale(${formatScale(scale)})`;

  return {
    transform,
    opacity: Number(opacity.toFixed(3)),
    zIndex,
    pointerEvents: opacity <= 0.05 ? ('none' as const) : ('auto' as const),
  };
}

export function LabSection() {
  const { t } = useLanguage();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopWidth = useDesktopWidth();
  const total = LAB_EXPERIMENTS.length;

  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoveredCardIdxRef = useRef<number | null>(null);

  const applyFrame = useCallback(
    (phase: number) => {
      cardRefs.current.length = total;
      const hoveredIdx = hoveredCardIdxRef.current;
      for (let i = 0; i < total; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const computed = computeLabCardStyle(
          i,
          phase,
          total,
          isDesktopWidth,
          prefersReducedMotion,
          hoveredIdx
        );
        el.style.transform = computed.transform;
        el.style.opacity = String(computed.opacity);
        el.style.zIndex = String(computed.zIndex);
        el.style.pointerEvents = computed.pointerEvents;
      }
    },
    [total, isDesktopWidth, prefersReducedMotion]
  );

  const {
    activeIndex,
    phaseRef,
    focusTo,
    didDragRecently,
    clearDragFlag,
    stageHandlers,
  } = useContinuous3DStream({
    itemCount: total,
    initialIndex: INITIAL_INDEX,
    speed: 0.22,
    reducedMotion: prefersReducedMotion,
    onFrame: applyFrame,
  });

  const initialCardStyles = useMemo(() => {
    return LAB_EXPERIMENTS.map((_, idx) => {
      const computed = computeLabCardStyle(
        idx,
        INITIAL_INDEX,
        total,
        isDesktopWidth,
        prefersReducedMotion,
        null
      );
      return {
        transform: computed.transform,
        opacity: computed.opacity,
        zIndex: computed.zIndex,
        pointerEvents: computed.pointerEvents,
        transition: prefersReducedMotion
          ? 'none'
          : 'border-color 0.25s ease, box-shadow 0.25s ease',
      };
    });
  }, [total, isDesktopWidth, prefersReducedMotion]);

  const activeExperiment: LabExperimentItem =
    LAB_EXPERIMENTS[activeIndex] ?? LAB_EXPERIMENTS[0];

  return (
    <section
      id="lab"
      className="relative overflow-x-clip px-4 py-24 sm:px-6 sm:py-32 lg:px-10"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header */}
        <ScrollReveal className="max-w-3xl">
          <ScrambleEyebrow
            text={t(TRANSLATIONS.lab.eyebrow)}
            className="font-mono text-xs font-medium tracking-[0.2em] text-pink-300 uppercase"
          />
          <EditorialHeading
            text={t(TRANSLATIONS.lab.heading)}
            className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl"
          />
          <BlurSlideText
            text={t(TRANSLATIONS.lab.subtitle)}
            className="mt-4 max-w-2xl text-base leading-relaxed text-purple-50/85 sm:text-lg"
          />
        </ScrollReveal>

        {/* Continuous 3D Fanned Poker-Hand 5-Card Arc Deck */}
        <div
          data-testid="lab-poker-deck"
          tabIndex={0}
          aria-label={t(TRANSLATIONS.lab.deckAria)}
          onKeyDown={stageHandlers.onKeyDown}
          onMouseEnter={stageHandlers.onMouseEnter}
          onMouseLeave={() => {
            hoveredCardIdxRef.current = null;
            applyFrame(phaseRef.current);
            stageHandlers.onMouseLeave();
          }}
          onPointerDown={stageHandlers.onPointerDown}
          onPointerMove={stageHandlers.onPointerMove}
          onPointerUp={stageHandlers.onPointerUp}
          onPointerCancel={stageHandlers.onPointerCancel}
          className="stage-3d-deep relative mt-12 flex h-[360px] w-full cursor-grab touch-pan-y select-none items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 active:cursor-grabbing sm:h-[410px]"
        >
          {/* Ambient radial glow matching active experiment */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-6 bottom-6 rounded-full opacity-25 blur-3xl transition-all duration-700"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${activeExperiment.accentFrom}, ${activeExperiment.accentTo} 55%, transparent 78%)`,
            }}
          />

          <div className="preserve-3d relative flex h-full w-full items-center justify-center">
            {LAB_EXPERIMENTS.map((experiment, idx) => {
              const isActive = idx === activeIndex;

              return (
                <button
                  key={experiment.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  data-lab-card="true"
                  data-testid={`lab-card-${experiment.id}`}
                  aria-pressed={isActive}
                  onMouseEnter={() => {
                    hoveredCardIdxRef.current = idx;
                    stageHandlers.onMouseEnter();
                    applyFrame(phaseRef.current);
                  }}
                  onMouseLeave={() => {
                    if (hoveredCardIdxRef.current === idx) {
                      hoveredCardIdxRef.current = null;
                      applyFrame(phaseRef.current);
                    }
                  }}
                  onClick={() => {
                    if (didDragRecently()) {
                      clearDragFlag();
                      return;
                    }
                    focusTo(idx);
                  }}
                  style={initialCardStyles[idx]}
                  className={`preserve-3d absolute flex h-[270px] w-[200px] flex-col justify-between rounded-3xl border p-5 text-left will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 sm:h-[320px] sm:w-[244px] sm:p-6 ${
                    isActive
                      ? 'apple-liquid-glass border-pink-400/70 shadow-[0_24px_64px_-12px_rgba(236,72,153,0.65),0_0_40px_-8px_rgba(168,85,247,0.55)]'
                      : 'glass-card border-purple-300/25 hover:border-purple-300/55'
                  }`}
                >
                  {/* Card Top Suit / Index */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isActive ? 'text-pink-300' : 'text-purple-200/80'
                      }`}
                    >
                      {experiment.indexLabel}
                    </span>
                    <span
                      className={`pop-z-sm rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                        isActive
                          ? 'border-pink-400/45 bg-pink-500/20 text-pink-100'
                          : 'border-purple-300/25 bg-white/[0.06] text-purple-100/80'
                      }`}
                    >
                      {experiment.metricValue}
                    </span>
                  </div>

                  {/* Card Center Title & Step */}
                  <div className="my-auto py-2">
                    <p className="font-mono text-[10px] tracking-wider text-purple-200/75 uppercase">
                      {t(experiment.stepLabel)}
                    </p>
                    <h3 className="editorial-heading mt-1.5 text-xl text-white sm:text-2xl">
                      {t(experiment.title)}
                    </h3>
                  </div>

                  {/* Popped HUD Tech Chips */}
                  <div className="pop-z-md flex flex-wrap gap-1.5">
                    {experiment.techChips.map((chip) => (
                      <span
                        key={chip}
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? 'border-purple-300/40 bg-purple-500/25 text-white'
                            : 'border-purple-300/20 bg-white/[0.05] text-purple-100/80'
                        }`}
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Synced Detail Readout Console */}
        <div
          data-testid="lab-readout-console"
          aria-live="polite"
          className="apple-liquid-glass mt-8 rounded-3xl p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left Meta + Title + Description */}
            <div className="space-y-3 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/35 bg-pink-500/15 px-3 py-1 font-mono text-xs font-semibold text-pink-200">
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeExperiment.indexLabel}</span>
                </span>
                <span className="font-mono text-xs tracking-wider text-purple-200/80 uppercase">
                  {t(activeExperiment.stepLabel)}
                </span>
              </div>

              <h3 className="editorial-heading text-3xl text-white sm:text-4xl">
                {t(activeExperiment.title)}
              </h3>
              <p className="text-sm leading-relaxed text-purple-50/85 sm:text-base">
                {t(activeExperiment.description)}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {activeExperiment.techChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-purple-300/30 bg-purple-500/15 px-3 py-1 font-mono text-xs text-white"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Middle: Engineering Thesis */}
            <div className="rounded-2xl border border-purple-300/20 bg-[#06050b]/70 p-5 lg:col-span-4">
              <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-purple-300 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
                <span>{t(TRANSLATIONS.lab.hypothesisLabel)}</span>
              </p>
              <p className="mt-2.5 font-serif text-lg leading-relaxed italic text-purple-50/95">
                {t(activeExperiment.hypothesis)}
              </p>
            </div>

            {/* Right: Measured Result */}
            <div className="flex flex-col justify-center rounded-2xl border border-pink-400/30 bg-gradient-to-br from-purple-950/60 via-[#0d0a18]/80 to-pink-950/50 p-5 text-center lg:col-span-3">
              <p className="flex items-center justify-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-pink-200 uppercase">
                <Gauge className="h-3.5 w-3.5 text-pink-300" aria-hidden="true" />
                <span>{t(TRANSLATIONS.lab.benchmarkLabel)}</span>
              </p>
              <div className="mt-2 bg-gradient-to-r from-purple-200 via-fuchsia-300 to-pink-300 bg-clip-text font-sans text-3xl font-extrabold text-transparent">
                {activeExperiment.metricValue}
              </div>
              <p className="mt-1 font-mono text-xs text-purple-200/80">
                {t(activeExperiment.metricLabel)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
