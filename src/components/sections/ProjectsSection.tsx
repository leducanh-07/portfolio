'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';
import {
  BlurSlideText,
  EditorialHeading,
  ScrambleEyebrow,
} from '@/components/ui/TextRevealPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { PROJECTS } from '@/data/projects';
import { TRANSLATIONS } from '@/data/translations';
import {
  useContinuous3DStream,
  useDesktopWidth,
  usePrefersReducedMotion,
  wrapOffset,
} from '@/hooks/useContinuous3DStream';
import type { ProjectCategory, ProjectItem } from '@/types/portfolio';

const CATEGORIES: ProjectCategory[] = ['all', 'web', 'creative', 'audio'];

function formatNum(value: number, decimals = 2): number {
  const rounded = Number(value.toFixed(decimals));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function computeProjectCardLayout(
  u: number,
  spreadX: number,
  prefersReducedMotion: boolean
) {
  const absU = Math.abs(u);
  let tx = 0;
  let ty = 0;
  let tz = 60;
  let rotY = 0;
  let scale = 1;
  let blur = 0;

  if (prefersReducedMotion) {
    tx = u * spreadX;
    ty = absU > 0.5 ? 8 : 0;
    tz = absU < 0.5 ? 60 : -110;
    rotY = 0;
    scale = absU < 0.5 ? 1 : 0.84;
    blur = 0;
  } else {
    const clampedU = Math.max(-2, Math.min(2, u));
    tx = Math.sin(clampedU * (Math.PI / 4)) * spreadX * 1.42;
    ty = Math.min(18, absU * 9);
    tz = 60 - Math.min(2, absU) * 155;
    rotY = Math.max(-48, Math.min(48, -u * 30));
    scale = Math.max(0.68, 1 - absU * 0.16);
    blur = Math.min(2.6, Math.max(0, (absU - 0.15) * 1.3));
  }

  const opacity =
    absU <= 1
      ? 1 - 0.28 * absU
      : Math.max(0, 0.72 * (1 - (absU - 1) / 0.85));
  const zIndex = Math.max(1, Math.round(30 - absU * 10));

  return {
    transform: `translate3d(${formatNum(tx, 1)}px, ${formatNum(ty, 1)}px, ${formatNum(tz, 1)}px) rotateY(${formatNum(rotY, 2)}deg) scale(${formatNum(scale, 3)})`,
    opacity: formatNum(opacity, 3),
    filter: `blur(${formatNum(blur, 2)}px)`,
    zIndex,
  };
}

export function ProjectsSection() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    PROJECTS[0]?.id ?? ''
  );
  const [flippedProjectId, setFlippedProjectId] = useState<string | null>(null);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopWidth = useDesktopWidth();

  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const dragStartXRef = useRef<number | null>(null);
  const dragClearedFlipRef = useRef<boolean>(false);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return PROJECTS;
    return PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const totalProjects = filteredProjects.length;
  const useCoverflow = totalProjects >= 3;
  const spreadX = isDesktopWidth ? 320 : 170;

  const applyCardTransforms = useCallback(
    (phase: number) => {
      const count = filteredProjects.length;
      if (!useCoverflow || count < 3) return;
      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const u = wrapOffset(i, phase, count);
        const layout = computeProjectCardLayout(
          u,
          spreadX,
          prefersReducedMotion
        );
        el.style.transform = layout.transform;
        el.style.opacity = String(layout.opacity);
        el.style.filter = layout.filter;
        el.style.zIndex = String(layout.zIndex);
        el.dataset.coverflowOffset = String(Math.round(u));
      }
    },
    [filteredProjects, prefersReducedMotion, spreadX, useCoverflow]
  );

  const {
    activeIndex,
    focusTo,
    resetPhase,
    didDragRecently,
    clearDragFlag,
    stageHandlers,
  } = useContinuous3DStream({
    itemCount: totalProjects,
    initialIndex: 0,
    speed: 0.22,
    paused: !useCoverflow || modalProject !== null || flippedProjectId !== null,
    reducedMotion: prefersReducedMotion,
    dragSensitivity: 220,
    onFrame: applyCardTransforms,
  });

  const safeActiveIndex =
    totalProjects > 0
      ? ((activeIndex % totalProjects) + totalProjects) % totalProjects
      : 0;
  const activeProject =
    filteredProjects[safeActiveIndex] ?? filteredProjects[0] ?? PROJECTS[0];

  const handleCategoryChange = (category: ProjectCategory) => {
    const nextList =
      category === 'all'
        ? PROJECTS
        : PROJECTS.filter((project) => project.category === category);
    cardRefs.current.length = nextList.length;
    setActiveCategory(category);
    setFlippedProjectId(null);
    setSelectedProjectId(nextList[0]?.id ?? '');
    resetPhase(0);
  };

  useEffect(() => {
    if (!modalProject) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalProject(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalProject]);

  const wrappedStageHandlers = useMemo(
    () => ({
      onMouseEnter: stageHandlers.onMouseEnter,
      onMouseLeave: stageHandlers.onMouseLeave,
      onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
        dragStartXRef.current = Number.isFinite(e.clientX) ? e.clientX : null;
        dragClearedFlipRef.current = false;
        stageHandlers.onPointerDown(e);
      },
      onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
        if (
          dragStartXRef.current !== null &&
          !dragClearedFlipRef.current &&
          Number.isFinite(e.clientX) &&
          Math.abs(e.clientX - dragStartXRef.current) > 8
        ) {
          dragClearedFlipRef.current = true;
          setFlippedProjectId(null);
        }
        stageHandlers.onPointerMove(e);
      },
      onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
        if (
          dragStartXRef.current !== null &&
          !dragClearedFlipRef.current &&
          Number.isFinite(e.clientX) &&
          Math.abs(e.clientX - dragStartXRef.current) >= 40
        ) {
          dragClearedFlipRef.current = true;
          setFlippedProjectId(null);
        }
        dragStartXRef.current = null;
        stageHandlers.onPointerUp(e);
      },
      onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => {
        dragStartXRef.current = null;
        dragClearedFlipRef.current = false;
        stageHandlers.onPointerCancel(e);
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (!useCoverflow || modalProject) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          setFlippedProjectId(null);
        }
        stageHandlers.onKeyDown(e);
      },
    }),
    [modalProject, stageHandlers, useCoverflow]
  );

  const cardInitialStyles = useMemo(() => {
    if (!useCoverflow || totalProjects < 3) return [];
    return filteredProjects.map((_, index) => {
      const u = wrapOffset(index, 0, totalProjects);
      const layout = computeProjectCardLayout(
        u,
        spreadX,
        prefersReducedMotion
      );
      return {
        position: 'absolute' as const,
        top: '18px',
        left: '50%',
        height: '420px',
        transform: layout.transform,
        opacity: layout.opacity,
        filter: layout.filter,
        zIndex: layout.zIndex,
        transition: prefersReducedMotion
          ? 'none'
          : 'border-color 0.3s ease, box-shadow 0.3s ease',
      };
    });
  }, [
    filteredProjects,
    prefersReducedMotion,
    spreadX,
    totalProjects,
    useCoverflow,
  ]);

  const initialOffsets = useMemo(
    () =>
      filteredProjects.map((_, index) =>
        Math.round(wrapOffset(index, 0, totalProjects))
      ),
    [filteredProjects, totalProjects]
  );

  const renderFrontFace = (
    project: ProjectItem,
    options: {
      index?: number;
      isSelected: boolean;
      isCenter: boolean;
      isFlipped: boolean;
      showFlipControl: boolean;
    }
  ) => {
    const { index, isSelected, isCenter, isFlipped, showFlipControl } = options;

    return (
      <div
        aria-hidden={isFlipped ? 'true' : undefined}
        style={{ transition: prefersReducedMotion ? 'none' : undefined }}
        className={`card-3d-face glass-card group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl p-6 transition-[border-color,box-shadow] duration-300 sm:p-7 ${
          isFlipped ? 'pointer-events-none' : ''
        } ${
          isCenter || isSelected
            ? 'border-pink-400/55 shadow-[0_0_40px_-8px_rgba(236,72,153,0.45)]'
            : 'border-purple-300/20 hover:border-pink-400/50'
        }`}
      >
        {/* Accent Gradient Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-30"
          style={{
            opacity: isCenter || isSelected ? 0.26 : 0.16,
            background: `radial-gradient(circle at 85% 15%, ${project.accentTo}, ${project.accentFrom} 45%, transparent 75%)`,
          }}
        />

        {/* Top Meta */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-bold text-pink-300">
              {project.indexLabel}
            </span>
            <span className="rounded-full border border-purple-300/25 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-purple-100">
              {t(project.categoryLabel)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {showFlipControl && isCenter && (
              <button
                type="button"
                data-testid="flip-3d-button"
                aria-pressed={isFlipped}
                tabIndex={isFlipped ? -1 : undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedProjectId(project.id);
                  const nextFlipped =
                    flippedProjectId === project.id ? null : project.id;
                  setFlippedProjectId(nextFlipped);
                  if (nextFlipped !== null && typeof index === 'number') {
                    focusTo(index);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/40 bg-pink-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-pink-100 transition hover:border-pink-400/75 hover:bg-pink-500/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                <span>{t(TRANSLATIONS.work.flip3d)}</span>
              </button>
            )}
            <span className="font-mono text-xs text-purple-200/75">
              {project.year}
            </span>
          </div>
        </div>

        {/* Middle Content */}
        <div className="relative z-10 mt-4 flex flex-1 flex-col justify-end">
          <h3 className="editorial-heading text-3xl text-white sm:text-4xl">
            {project.title}
          </h3>
          <p className="mt-2 text-sm font-semibold text-pink-200/95">
            {t(project.tagline)}
          </p>

          <div className="mt-3.5 space-y-3.5">
            <p className="line-clamp-3 text-sm leading-relaxed text-purple-50/90">
              {t(project.description)}
            </p>

            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-purple-300/30 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[11px] text-white"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Case Study Trigger */}
            <div className="pt-1">
              <button
                type="button"
                tabIndex={isFlipped ? -1 : undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedProjectId(project.id);
                  setModalProject(project);
                }}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_0_26px_-4px_rgba(236,72,153,0.65)] transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <span>{t(TRANSLATIONS.work.viewCaseStudy)}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBackFace = (project: ProjectItem, isFlipped: boolean) => (
    <div
      aria-hidden={!isFlipped ? 'true' : undefined}
      className={`card-3d-back apple-liquid-glass absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-pink-400/50 p-6 sm:p-7 ${
        !isFlipped ? 'pointer-events-none' : ''
      }`}
    >
      {/* Back Accent Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background: `radial-gradient(circle at 15% 15%, ${project.accentFrom}, ${project.accentTo} 50%, transparent 78%)`,
        }}
      />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-wider text-pink-300 uppercase">
            {project.indexLabel} · {project.title}
          </span>
        </div>
        <button
          type="button"
          tabIndex={!isFlipped ? -1 : undefined}
          onClick={(e) => {
            e.stopPropagation();
            setFlippedProjectId(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/35 bg-white/10 px-3 py-1 font-mono text-[11px] font-medium text-purple-100 transition hover:border-pink-400/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <RotateCw className="h-3 w-3" aria-hidden="true" />
          <span>{t(TRANSLATIONS.work.flipFront)}</span>
        </button>
      </div>

      {/* Challenge & Key Outcomes */}
      <div className="relative z-10 my-auto space-y-4 py-2">
        <div className="rounded-2xl border border-purple-300/20 bg-white/[0.04] p-3.5">
          <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-purple-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t(TRANSLATIONS.work.modalChallenge)}
          </h4>
          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-purple-50/90 sm:text-sm">
            {t(project.challenge)}
          </p>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-purple-200/75 uppercase">
            {t(TRANSLATIONS.work.modalMetrics)}
          </h4>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {project.metrics.map((metric) => (
              <div
                key={metric.value}
                className="rounded-xl border border-purple-300/20 bg-[#06050b]/80 px-2 py-2.5 text-center"
              >
                <div className="bg-gradient-to-r from-purple-300 to-pink-400 bg-clip-text font-sans text-sm font-bold text-transparent sm:text-base">
                  {metric.value}
                </div>
                <div className="mt-0.5 font-mono text-[10px] leading-tight text-purple-200/80">
                  {t(metric.label)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Case Study Trigger */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-3">
        <span className="font-mono text-[11px] text-purple-200/70">
          {project.year}
        </span>
        <button
          type="button"
          tabIndex={!isFlipped ? -1 : undefined}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedProjectId(project.id);
            setModalProject(project);
          }}
          className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_0_26px_-4px_rgba(236,72,153,0.65)] transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <span>{t(TRANSLATIONS.work.viewCaseStudy)}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <section
      id="work"
      className="relative overflow-x-clip px-4 py-24 sm:px-6 sm:py-32 lg:px-10"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Section Header */}
        <ScrollReveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <ScrambleEyebrow
              text={t(TRANSLATIONS.work.eyebrow)}
              className="font-mono text-xs font-medium tracking-[0.2em] text-pink-300 uppercase"
            />
            <EditorialHeading
              text={t(TRANSLATIONS.work.heading)}
              className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl"
            />
            <BlurSlideText
              text={t(TRANSLATIONS.work.subtitle)}
              className="mt-4 max-w-xl text-base leading-relaxed text-purple-50/85 sm:text-lg"
            />
          </div>

          {/* Category Pill Filter */}
          <div
            role="tablist"
            aria-label="Project categories"
            className="inline-flex flex-wrap items-center gap-1.5 self-start rounded-full border border-purple-300/25 bg-[#0d0a18]/85 p-1.5 backdrop-blur-md"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategoryChange(category)}
                  className={`relative rounded-full px-4 py-1.5 font-mono text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                    isSelected
                      ? 'text-white'
                      : 'text-purple-200/75 hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="work-filter-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600/90 to-pink-600/90 shadow-[0_0_20px_rgba(168,85,247,0.5)]"
                    />
                  )}
                  <span className="relative z-10">
                    {t(TRANSLATIONS.work.filters[category])}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* 3D Camera-Lens Coverflow Carousel (>= 3 items) or Clean Grid (< 3 items) */}
        {useCoverflow ? (
          <div className="relative mt-10">
            {/* Dynamic Ambient Radial Glow Synced to Active Project */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[380px] w-[min(94vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl transition-all duration-700"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${activeProject.accentFrom}66 0%, ${activeProject.accentTo}3a 45%, transparent 74%)`,
              }}
            />

            {/* 3D Stage */}
            <div
              key={activeCategory}
              data-testid="projects-coverflow-stage"
              tabIndex={0}
              aria-label={t(TRANSLATIONS.work.coverflowAria)}
              onMouseEnter={wrappedStageHandlers.onMouseEnter}
              onMouseLeave={wrappedStageHandlers.onMouseLeave}
              onPointerDown={wrappedStageHandlers.onPointerDown}
              onPointerMove={wrappedStageHandlers.onPointerMove}
              onPointerUp={wrappedStageHandlers.onPointerUp}
              onPointerCancel={wrappedStageHandlers.onPointerCancel}
              onKeyDown={wrappedStageHandlers.onKeyDown}
              className="stage-3d-deep relative h-[460px] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70 active:cursor-grabbing"
            >
              {/* Subtle Camera Corner Viewfinder Marks framing center focal slot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-3 z-40 h-[432px] w-[296px] -translate-x-1/2 sm:w-[436px]"
              >
                <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-pink-400/70" />
                <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-purple-300/70" />
                <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-purple-300/70" />
                <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-pink-400/70" />
              </div>

              {filteredProjects.map((project, index) => {
                const isCenter = index === safeActiveIndex;
                const isSelected = project.id === selectedProjectId;
                const isFlipped = isCenter && flippedProjectId === project.id;

                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    data-coverflow-offset={initialOffsets[index]}
                    onClick={() => {
                      if (didDragRecently()) {
                        clearDragFlag();
                        return;
                      }
                      if (!isCenter) {
                        setFlippedProjectId(null);
                        setSelectedProjectId(project.id);
                        focusTo(index);
                      } else {
                        setSelectedProjectId(project.id);
                      }
                    }}
                    style={cardInitialStyles[index]}
                    className={`preserve-3d -ml-[140px] w-[280px] will-change-transform sm:-ml-[210px] sm:w-[420px] ${
                      isCenter ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div
                      className="preserve-3d relative h-full w-full"
                      style={{
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        transition: prefersReducedMotion
                          ? 'none'
                          : 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      {renderFrontFace(project, {
                        index,
                        isSelected,
                        isCenter,
                        isFlipped,
                        showFlipControl: true,
                      })}
                      {renderBackFace(project, isFlipped)}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <div
            className={`mt-12 grid gap-6 ${
              filteredProjects.length === 1
                ? 'mx-auto max-w-lg grid-cols-1'
                : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {filteredProjects.map((project) => {
              const isSelected = project.id === selectedProjectId;
              return (
                <article
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className="min-h-[400px]"
                >
                  {renderFrontFace(project, {
                    isSelected,
                    isCenter: false,
                    isFlipped: false,
                    showFlipControl: false,
                  })}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Case Study Modal */}
      <AnimatePresence>
        {modalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-modal-title"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card mystical-glow relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <div className="flex items-center gap-3 font-mono text-xs text-pink-300">
                    <span>{modalProject.indexLabel}</span>
                    <span>·</span>
                    <span>{t(modalProject.categoryLabel)}</span>
                    <span>·</span>
                    <span className="text-purple-200/75">{modalProject.year}</span>
                  </div>
                  <h3
                    id="case-study-modal-title"
                    className="editorial-heading mt-2 text-3xl text-white sm:text-4xl"
                  >
                    {modalProject.title}
                  </h3>
                  <p className="mt-1 text-sm text-purple-200">
                    {t(modalProject.tagline)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalProject(null)}
                  aria-label={t(TRANSLATIONS.work.closeModal)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-purple-100 transition hover:border-pink-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Description */}
              <p className="mt-5 text-sm leading-relaxed text-purple-50/90 sm:text-base">
                {t(modalProject.description)}
              </p>

              {/* Challenge & Solution */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-purple-300/20 bg-white/[0.04] p-4">
                  <h4 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-purple-300 uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(TRANSLATIONS.work.modalChallenge)}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-purple-50/85">
                    {t(modalProject.challenge)}
                  </p>
                </div>

                <div className="rounded-2xl border border-pink-300/20 bg-white/[0.04] p-4">
                  <h4 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-pink-300 uppercase">
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(TRANSLATIONS.work.modalSolution)}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-purple-50/85">
                    {t(modalProject.solution)}
                  </p>
                </div>
              </div>

              {/* Key Outcomes */}
              <div className="mt-6">
                <h4 className="font-mono text-xs font-semibold tracking-wider text-purple-200/75 uppercase">
                  {t(TRANSLATIONS.work.modalMetrics)}
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {modalProject.metrics.map((metric) => (
                    <div
                      key={metric.value}
                      className="rounded-2xl border border-purple-300/20 bg-[#06050b]/75 p-4 text-center"
                    >
                      <div className="bg-gradient-to-r from-purple-300 to-pink-400 bg-clip-text font-sans text-2xl font-bold text-transparent">
                        {metric.value}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-purple-200/80">
                        {t(metric.label)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack */}
              <div className="mt-6">
                <h4 className="font-mono text-xs font-semibold tracking-wider text-purple-200/75 uppercase">
                  {t(TRANSLATIONS.work.modalTech)}
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {modalProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-purple-300/25 bg-purple-500/15 px-3 py-1 font-mono text-xs text-white"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Links */}
              {(modalProject.liveUrl || modalProject.repoUrl) && (
                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                  {modalProject.liveUrl && (
                    <a
                      href={modalProject.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
                    >
                      <span>{t(TRANSLATIONS.work.livePreview)}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {modalProject.repoUrl && (
                    <a
                      href={modalProject.repoUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-full border border-purple-300/30 bg-white/5 px-5 py-2.5 text-xs font-medium text-purple-100 transition hover:border-pink-400/50 hover:text-white"
                    >
                      <span>{t(TRANSLATIONS.work.sourceCode)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
