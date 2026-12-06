'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Code2, ExternalLink, Sparkles, X } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { PROJECTS } from '@/data/projects';
import { TRANSLATIONS } from '@/data/translations';
import type { ProjectCategory, ProjectItem } from '@/types/portfolio';

const CATEGORIES: ProjectCategory[] = ['all', 'web', 'creative', 'audio'];
const BELT_SPEED_PX_PER_SEC = 56;

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', callback);
    return () => mq.removeEventListener('change', callback);
  }
  mq.addListener(callback);
  return () => mq.removeListener(callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ProjectsSection() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    PROJECTS[0]?.id ?? ''
  );
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [isDesktopWidth, setIsDesktopWidth] = useState<boolean>(true);
  const [viewportWidth, setViewportWidth] = useState<number>(1024);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const offsetRef = useRef<number>(0);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartOffsetRef = useRef<number>(0);
  const isModalOpenRef = useRef<boolean>(false);

  useEffect(() => {
    isModalOpenRef.current = modalProject !== null;
  }, [modalProject]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const syncViewport = () => {
      if (typeof window.innerWidth === 'number' && window.innerWidth > 0) {
        setViewportWidth(window.innerWidth);
      }
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);

    if (typeof window.matchMedia !== 'function') {
      return () => window.removeEventListener('resize', syncViewport);
    }

    const mq = window.matchMedia('(min-width: 640px)');
    const syncBreakpoint = () => setIsDesktopWidth(mq.matches);
    syncBreakpoint();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncBreakpoint);
      return () => {
        window.removeEventListener('resize', syncViewport);
        mq.removeEventListener('change', syncBreakpoint);
      };
    }

    mq.addListener(syncBreakpoint);
    return () => {
      window.removeEventListener('resize', syncViewport);
      mq.removeListener(syncBreakpoint);
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return PROJECTS;
    return PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const useInfiniteBelt = filteredProjects.length >= 3;
  const isNarrowPhone = !isDesktopWidth && viewportWidth > 0 && viewportWidth < 400;
  const cardWidth = isDesktopWidth
    ? 420
    : isNarrowPhone
      ? Math.max(256, Math.floor(viewportWidth * 0.82))
      : 300;
  const gap = isDesktopWidth ? 28 : isNarrowPhone ? 16 : 20;
  const slotWidth = cardWidth + gap;
  const totalWidth = filteredProjects.length * slotWidth;

  const positionCards = useCallback(() => {
    if (!useInfiniteBelt || totalWidth <= 0) return;
    const scrollOffset = offsetRef.current;

    for (let i = 0; i < filteredProjects.length; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;

      const raw = (i * slotWidth - scrollOffset + slotWidth) % totalWidth;
      const wrappedX = ((raw + totalWidth) % totalWidth) - slotWidth;
      el.style.transform = `translate3d(${wrappedX.toFixed(2)}px, 0, 0)`;
    }
  }, [filteredProjects.length, slotWidth, totalWidth, useInfiniteBelt]);

  useEffect(() => {
    offsetRef.current = 0;
    positionCards();

    if (!useInfiniteBelt || prefersReducedMotion) {
      return;
    }

    let rafId = 0;
    let lastTimeMs: number | null = null;

    const tick = (timeMs: number) => {
      if (lastTimeMs !== null) {
        const deltaSec = Math.min(0.05, (timeMs - lastTimeMs) / 1000);
        if (
          !isHoveredRef.current &&
          !isDraggingRef.current &&
          !isModalOpenRef.current
        ) {
          offsetRef.current += BELT_SPEED_PX_PER_SEC * deltaSec;
          positionCards();
        }
      }
      lastTimeMs = timeMs;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [positionCards, prefersReducedMotion, useInfiniteBelt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!useInfiniteBelt || !Number.isFinite(e.clientX)) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) {
      return;
    }

    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic pointer events in tests without active pointerId
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !isDraggingRef.current ||
      !useInfiniteBelt ||
      !Number.isFinite(e.clientX)
    ) {
      return;
    }
    const deltaX = e.clientX - dragStartXRef.current;
    offsetRef.current = dragStartOffsetRef.current - deltaX;
    positionCards();
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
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

  const renderCardBody = (project: ProjectItem, isSelected: boolean) => (
    <div
      className={`glass-card group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-2 hover:border-pink-400/65 hover:shadow-[0_0_40px_-8px_rgba(236,72,153,0.55)] sm:p-8 ${
        isSelected
          ? 'border-pink-400/45 shadow-[0_0_36px_-10px_rgba(168,85,247,0.45)]'
          : 'border-purple-300/20'
      }`}
    >
      {/* Accent Gradient Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-30"
        style={{
          opacity: isSelected ? 0.24 : 0.16,
          background: `radial-gradient(circle at 85% 15%, ${project.accentTo}, ${project.accentFrom} 45%, transparent 75%)`,
        }}
      />

      {/* Top Meta */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold text-pink-300">
            {project.indexLabel}
          </span>
          <span className="rounded-full border border-purple-300/25 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-purple-100">
            {t(project.categoryLabel)}
          </span>
        </div>
        <span className="font-mono text-xs text-purple-200/75">
          {project.year}
        </span>
      </div>

      {/* Middle Content */}
      <div className="relative z-10 mt-5 flex flex-1 flex-col justify-end">
        <h3 className="editorial-heading text-3xl text-white sm:text-4xl">
          {project.title}
        </h3>
        <p className="mt-2 text-sm font-semibold text-pink-200/95">
          {t(project.tagline)}
        </p>

        <div className="mt-4 space-y-4">
          <p className="line-clamp-3 text-sm leading-relaxed text-purple-50/90 sm:text-base">
            {t(project.description)}
          </p>

          {/* Tech Stack Pills */}
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-purple-300/30 bg-purple-500/15 px-3 py-1 font-mono text-xs text-white"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Case Study Trigger */}
          <div className="pt-1">
            <button
              type="button"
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

  return (
    <section
      id="work"
      className="relative overflow-x-clip px-4 py-24 sm:px-6 sm:py-32 lg:px-10"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Section Header */}
        <ScrollReveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-medium tracking-[0.2em] text-pink-300 uppercase">
              {t(TRANSLATIONS.work.eyebrow)}
            </p>
            <h2 className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl">
              {t(TRANSLATIONS.work.heading)}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-purple-50/85 sm:text-lg">
              {t(TRANSLATIONS.work.subtitle)}
            </p>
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
                  onClick={() => setActiveCategory(category)}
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

        {/* Continuous Non-Overlapping Infinite Loop Belt (>= 3 items) or Clean Grid (< 3 items) */}
        {useInfiniteBelt ? (
          <div
            data-testid="projects-infinite-loop"
            aria-label="Selected projects continuous gallery"
            onMouseEnter={() => {
              isHoveredRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false;
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="marquee-edge-mask relative mt-12 h-[450px] w-full cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
          >
            {filteredProjects.map((project, index) => {
              const isSelected = project.id === selectedProjectId;
              return (
                <article
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  onClick={() => setSelectedProjectId(project.id)}
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: 0,
                    width: `${cardWidth}px`,
                    height: '416px',
                  }}
                  className="will-change-transform"
                >
                  {renderCardBody(project, isSelected)}
                </article>
              );
            })}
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
                  {renderCardBody(project, isSelected)}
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
