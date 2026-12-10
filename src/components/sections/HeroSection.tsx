'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  GripHorizontal,
  Headphones,
  MapPin,
  Printer,
  Sparkles,
} from 'lucide-react';
import { DevReceiptModal } from '@/components/ui/DevReceiptModal';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { BlurSlideText } from '@/components/ui/TextRevealPrimitives';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import { IMPACT_METRICS } from '@/data/showcase';
import { TRANSLATIONS } from '@/data/translations';
import { gsap, useGSAP } from '@/lib/gsapClient';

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

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function subscribeFinePointer(callback: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(pointer: fine)');
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', callback);
    return () => mq.removeEventListener('change', callback);
  }
  mq.addListener(callback);
  return () => mq.removeListener(callback);
}

function getFinePointerSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  const mq = window.matchMedia('(pointer: fine)');
  return typeof mq.matches === 'boolean' ? mq.matches : true;
}

function formatHoChiMinhTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date());
  } catch {
    return '';
  }
}

export function HeroSection() {
  const { language, t } = useLanguage();
  const { isPlaying, play } = useAudio();
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [hcmTime, setHcmTime] = useState('');
  const [displayCounts, setDisplayCounts] = useState<number[]>(() =>
    IMPACT_METRICS.map((item) => item.value)
  );
  const isFinePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => true
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  useEffect(() => {
    const syncTimer = setTimeout(() => {
      setHcmTime(formatHoChiMinhTime());
    }, 0);
    const interval = setInterval(() => {
      setHcmTime(formatHoChiMinhTime());
    }, 30000);

    return () => {
      clearTimeout(syncTimer);
      clearInterval(interval);
    };
  }, []);

  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLSpanElement | null>(null);
  const editorialColRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const impactStripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stripEl = impactStripRef.current;
    if (
      !stripEl ||
      prefersReducedMotion ||
      typeof IntersectionObserver !== 'function'
    ) {
      return;
    }

    let rafId = 0;
    let hasExitedOnce = false;

    const cancelCountRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const runCountUp = () => {
      cancelCountRaf();
      const durationMs = 850;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);

        setDisplayCounts(
          IMPACT_METRICS.map((item) => Math.round(item.value * eased))
        );

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = 0;
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting) {
          hasExitedOnce = true;
          cancelCountRaf();
          setDisplayCounts(IMPACT_METRICS.map(() => 0));
          return;
        }

        if (hasExitedOnce || entry.intersectionRatio >= 0.2) {
          runCountUp();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(stripEl);

    return () => {
      cancelCountRaf();
      observer.disconnect();
    };
  }, [prefersReducedMotion]);

  // Draggable lanyard physics values
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const springCordX = useSpring(dragX, { stiffness: 260, damping: 16 });
  const springCordY = useSpring(dragY, { stiffness: 260, damping: 16 });
  const pendulumRotate = useTransform(springCordX, [-120, 120], [16, -16]);

  // Dynamic quadratic Bezier SVG strap path from top anchor (180, 0) to clasp (180 + x, 72 + y)
  const cordPath = useMotionTemplate`M 180 0 Q ${useTransform(
    springCordX,
    (v) => 180 + v * 0.35
  )} ${useTransform(springCordY, (v) => 36 + v * 0.45)} ${useTransform(
    springCordX,
    (v) => 180 + v
  )} ${useTransform(springCordY, (v) => 74 + Math.max(-24, v))}`;

  // Specular pointer sheen on the badge
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(35);
  const sheenBackground = useMotionTemplate`radial-gradient(380px circle at ${glareX}% ${glareY}%, rgba(236, 72, 153, 0.24), rgba(168, 85, 247, 0.14) 44%, transparent 74%)`;

  const prefixWords = useMemo(
    () => t(PROFILE.heroHeadlinePrefix).split(/\s+/).filter(Boolean),
    [t]
  );
  const highlightWords = useMemo(
    () => t(PROFILE.heroHeadlineHighlight).split(/\s+/).filter(Boolean),
    [t]
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      const watermark = watermarkRef.current;
      const editorialCol = editorialColRef.current;
      if (!section || !editorialCol) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 3D Split-Word Kinetic Entrance
        const words = section.querySelectorAll('.hero-word');
        if (words.length > 0) {
          gsap.fromTo(
            words,
            {
              opacity: 0,
              y: 38,
              rotateX: -55,
              transformOrigin: '50% 100%',
            },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              duration: 0.75,
              stagger: 0.048,
              ease: 'expo.out',
              clearProps: 'transform',
            }
          );
        }

        // GPU-only Scroll-Scrubbed Bidirectional Depth Exit
        if (watermark) {
          gsap.fromTo(
            watermark,
            {
              scale: 1,
              y: 0,
              opacity: 1,
            },
            {
              scale: 1.18,
              y: 110,
              opacity: 0.35,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }

        gsap.fromTo(
          editorialCol,
          { y: 0, scale: 1 },
          {
            y: -45,
            scale: 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [language] }
  );

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleCardPointerLeave = () => {
    glareX.set(50);
    glareY.set(35);
  };

  const handleListenWithMe = () => {
    const stage = document.getElementById('entertainment');
    stage?.scrollIntoView({ behavior: 'smooth' });
    if (!isPlaying) {
      void play();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-screen flex-col justify-center overflow-x-clip px-4 pb-24 pt-28 sm:px-6 lg:px-10"
    >
      {/* Massive PORTFOLIO Editorial Watermark with Scroll-Scrubbed Tracking */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 -translate-y-1/2 select-none overflow-hidden text-center"
      >
        <span
          ref={watermarkRef}
          className="editorial-heading inline-block text-[21vw] tracking-[0.04em] text-purple-200/[0.065] will-change-transform sm:text-[18vw] lg:text-[16rem]"
        >
          PORTFOLIO
        </span>
      </div>

      {/* Desktop Bottom-Left Vertical Social Rail */}
      <div className="absolute bottom-10 left-6 z-10 hidden flex-col items-center gap-4 lg:flex">
        <div className="h-14 w-px bg-gradient-to-b from-transparent via-purple-400/50 to-pink-400/70" />
        {PROFILE.socials.map((social) => (
          <a
            key={social.id}
            href={social.href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`${social.label} (${social.handle})`}
            className="font-mono text-[11px] font-medium tracking-widest text-purple-200/75 uppercase transition hover:text-pink-300"
            style={{ writingMode: 'vertical-rl' }}
          >
            {social.label}
          </a>
        ))}
      </div>

      {/* Main Two-Column Grid + Impact Proof Strip Container */}
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Column */}
        <div ref={editorialColRef} className="perspective-stage lg:col-span-7">
          {/* Availability Pill + Live HCM Clock Telemetry */}
          <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-purple-400/35 bg-[#0d0a18]/85 px-4 py-1.5 backdrop-blur-md">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-pink-400" />
            </span>
            <span className="font-mono text-xs tracking-wide text-purple-100">
              {t(PROFILE.availability)}
            </span>
            {hcmTime && (
              <span className="border-l border-purple-300/25 pl-2.5 font-mono text-[11px] text-pink-200/90">
                {hcmTime} ICT
              </span>
            )}
          </div>

          {/* 3D Split-Word Editorial Headline */}
          <h1 className="editorial-heading preserve-3d text-5xl text-white sm:text-6xl lg:text-[5.25rem]">
            {prefixWords.map((word, idx) => (
              <span
                key={`pre-${idx}-${word}`}
                className="hero-word mr-[0.22em] inline-block"
              >
                {word}
              </span>
            ))}
            <span className="block sm:inline">
              {highlightWords.map((word, idx) => (
                <span
                  key={`hi-${idx}-${word}`}
                  className="hero-word mr-[0.22em] inline-block bg-gradient-to-r from-purple-300 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(236,72,153,0.4)]"
                >
                  {word}
                </span>
              ))}
            </span>
          </h1>

          {/* High-Contrast Subtitle */}
          <BlurSlideText
            text={t(PROFILE.heroSubtitle)}
            className="mt-6 max-w-xl text-base leading-relaxed text-purple-50/90 sm:text-lg sm:leading-relaxed"
          />

          {/* Primary CTAs with Elastic Magnetic Pull */}
          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
            <MagneticButton>
              <a
                href="#work"
                className="btn-shimmer group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_-4px_rgba(236,72,153,0.7)] transition hover:scale-[1.03] hover:shadow-[0_0_44px_-2px_rgba(168,85,247,0.88)] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <span>{t(TRANSLATIONS.hero.exploreWork)}</span>
                <ArrowDownRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </MagneticButton>

            <MagneticButton strength={0.22}>
              <button
                type="button"
                onClick={handleListenWithMe}
                className="inline-flex items-center gap-2.5 rounded-full border border-purple-300/40 bg-[#0d0a18]/85 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:scale-[1.02] hover:border-pink-400/70 hover:bg-purple-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <Headphones className="h-4 w-4 text-pink-400" aria-hidden="true" />
                <span>{t(TRANSLATIONS.hero.listenWithMe)}</span>
              </button>
            </MagneticButton>

            <MagneticButton strength={0.2}>
              <button
                type="button"
                onClick={() => setIsReceiptOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-pink-400/35 bg-[#120b22]/85 px-5 py-3.5 font-mono text-xs font-semibold tracking-wider text-pink-200 uppercase backdrop-blur-md transition hover:scale-[1.02] hover:border-pink-400/75 hover:bg-pink-500/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <Printer className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
                <span>{t(TRANSLATIONS.hero.printReceipt)}</span>
              </button>
            </MagneticButton>
          </div>

          {/* Mobile / Tablet Social Links */}
          <div className="mt-8 flex flex-wrap items-center gap-4 lg:hidden">
            {PROFILE.socials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-mono text-xs text-purple-200/80 transition hover:text-pink-300"
              >
                <span>{social.label}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Right Column: Draggable Spring-Physics Lanyard ID Badge */}
        <div className="relative flex flex-col items-center lg:col-span-5">
          {/* Flexible SVG Lanyard Cord */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative -mb-3 h-[74px] w-[360px] max-w-full"
          >
            {/* Top Anchor Pin */}
            <div className="absolute left-1/2 top-0 h-3.5 w-8 -translate-x-1/2 rounded-b-lg border border-purple-300/40 bg-[#141026] shadow-[0_0_14px_rgba(168,85,247,0.45)]" />
            <svg
              viewBox="0 0 360 80"
              className="h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient
                  id="lanyard-grad"
                  gradientUnits="userSpaceOnUse"
                  x1="180"
                  y1="0"
                  x2="180"
                  y2="80"
                >
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="50%" stopColor="#d946ef" />
                  <stop offset="100%" stopColor="#f472b6" />
                </linearGradient>
              </defs>
              <motion.path
                d={cordPath}
                fill="none"
                stroke="url(#lanyard-grad)"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.88"
              />
              <motion.path
                d={cordPath}
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Draggable Lanyard Card (drag restricted to fine pointer so touch scrolling stays smooth) */}
          <motion.div
            ref={cardRef}
            data-testid="lanyard-card"
            drag={isFinePointer}
            dragConstraints={{ top: -36, bottom: 84, left: -96, right: 96 }}
            dragElastic={0.45}
            dragSnapToOrigin
            dragTransition={{ bounceStiffness: 240, bounceDamping: 13 }}
            whileDrag={{ scale: 1.03, cursor: 'grabbing' }}
            style={{
              x: dragX,
              y: dragY,
              rotate: pendulumRotate,
            }}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={`glass-card mystical-glow relative mx-auto w-full max-w-md select-none overflow-hidden rounded-3xl p-6 sm:p-8 ${
              isFinePointer
                ? 'cursor-grab touch-none active:cursor-grabbing'
                : 'touch-auto'
            }`}
          >
            {/* Lanyard Metal Clasp Slot */}
            <div
              aria-hidden="true"
              className="mx-auto mb-4 flex w-16 flex-col items-center"
            >
              <div className="h-2 w-12 rounded-full border border-purple-300/40 bg-[#06050b]/90 shadow-inner" />
            </div>

            {/* Specular Pointer Sheen */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ background: sheenBackground }}
            />

            {/* Card Top Row */}
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-300/35 bg-gradient-to-br from-purple-600/85 via-fuchsia-600/75 to-pink-600/85 font-serif text-2xl font-bold italic text-white shadow-[0_0_24px_rgba(168,85,247,0.5)]">
                  {PROFILE.monogram}
                </div>
                <div>
                  <h2 className="font-sans text-xl font-bold tracking-tight text-white">
                    {PROFILE.name}
                  </h2>
                  <p className="text-sm font-medium text-purple-200">
                    {t(PROFILE.role)}
                  </p>
                </div>
              </div>
              <Sparkles className="h-5 w-5 text-pink-400" aria-hidden="true" />
            </div>

            {/* Editorial Metadata */}
            <div className="relative z-10 mt-6 space-y-4 border-t border-white/15 pt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tracking-wider text-purple-200/75 uppercase">
                  {t(TRANSLATIONS.hero.basedInLabel)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <MapPin className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
                  {t(PROFILE.location)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tracking-wider text-purple-200/75 uppercase">
                  {t(TRANSLATIONS.hero.focusLabel)}
                </span>
                <span className="font-medium text-pink-200">
                  {t(TRANSLATIONS.hero.focusValue)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tracking-wider text-purple-200/75 uppercase">
                  {t(TRANSLATIONS.hero.statusLabel)}
                </span>
                <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-200">
                  Online · 2026
                </span>
              </div>
            </div>

            {/* Stack Chips & Drag Hint */}
            <div className="relative z-10 mt-6 border-t border-white/15 pt-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono text-[11px] tracking-wider text-purple-200/75 uppercase">
                  {t(TRANSLATIONS.hero.stackLabel)}
                </p>
                {isFinePointer && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-pink-400/30 bg-pink-500/10 px-2 py-0.5 font-mono text-[10px] tracking-widest text-pink-200 uppercase">
                    <GripHorizontal className="h-3 w-3" aria-hidden="true" />
                    Drag me
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {PROFILE.skills.slice(0, 5).map((skill) => (
                  <span
                    key={skill.name}
                    className="rounded-full border border-purple-300/30 bg-white/[0.07] px-3 py-1 font-mono text-xs text-white"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>

              {/* Animated SVG Handwritten Signature */}
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-mono text-[10px] tracking-[0.2em] text-purple-200/55 uppercase">
                  VERIFIED SIGNATURE
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 140 34"
                  className="h-7 w-28 overflow-visible"
                >
                  <motion.path
                    d="M 6 24 C 14 6, 28 4, 24 22 C 21 30, 38 14, 48 16 C 56 18, 52 26, 62 22 C 74 17, 78 6, 86 19 C 92 28, 102 12, 114 17 C 122 20, 128 14, 134 15"
                    fill="none"
                    stroke="#f472b6"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.2 }}
                    animate={{
                      pathLength: [0, 1, 1, 0],
                      opacity: [0.2, 0.95, 0.95, 0.2],
                    }}
                    transition={{
                      duration: 6.5,
                      times: [0, 0.28, 0.84, 1],
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>
        </div>

        {/* 4-Item Bidirectional Count-Up Impact Proof Strip */}
        <div
          ref={impactStripRef}
          data-testid="hero-impact-strip"
          className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          {IMPACT_METRICS.map((item, idx) => {
            const shownValue = prefersReducedMotion
              ? item.value
              : (displayCounts[idx] ?? item.value);

            return (
              <div
                key={item.id}
                className="glass-card group relative overflow-hidden rounded-2xl border border-purple-300/20 px-4 py-4 transition-colors duration-300 hover:border-pink-400/50 sm:px-5 sm:py-5"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(circle at 85% 15%, rgba(236,72,153,0.18), rgba(168,85,247,0.08) 55%, transparent 80%)',
                  }}
                />
                <div className="relative z-10 flex items-baseline gap-0.5">
                  {item.prefix && (
                    <span className="font-mono text-lg font-bold text-pink-300 sm:text-xl">
                      {item.prefix}
                    </span>
                  )}
                  <span className="bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text font-sans text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
                    {shownValue}
                    {item.suffix}
                  </span>
                </div>
                <p className="relative z-10 mt-1 text-xs font-semibold text-purple-100 sm:text-sm">
                  {t(item.label)}
                </p>
                <p className="relative z-10 mt-0.5 font-mono text-[11px] leading-snug text-purple-200/70">
                  {t(item.detail)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle Scroll Hint */}
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-xs tracking-widest text-purple-200/80 uppercase sm:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-pink-400 shadow-[0_0_8px_#f472b6]" />
        <span>{t(TRANSLATIONS.hero.scrollHint)}</span>
      </motion.div>

      <DevReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </section>
  );
}
