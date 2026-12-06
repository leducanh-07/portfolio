'use client';

import React, { useCallback, useEffect, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { TRANSLATIONS } from '@/data/translations';
import type { SwarmIntroProps } from '@/types/portfolio';

const INTRO_STORAGE_KEY = 'ducanh_portfolio_intro_seen';
const INTRO_STORAGE_EVENT = 'ducanh-intro-storage';

interface SwarmCursorConfig {
  id: string;
  label: string;
  accentClass: string;
  glowColor: string;
  xPath: string[];
  yPath: string[];
  delay: number;
}

const SWARM_CURSORS: SwarmCursorConfig[] = [
  {
    id: 'layout',
    label: 'Layout',
    accentClass: 'bg-purple-500 text-white border-purple-300/60',
    glowColor: 'rgba(168, 85, 247, 0.65)',
    xPath: ['14%', '36%', '22%', '48%'],
    yPath: ['24%', '18%', '46%', '28%'],
    delay: 0,
  },
  {
    id: 'glow',
    label: 'Glow',
    accentClass: 'bg-pink-500 text-white border-pink-300/60',
    glowColor: 'rgba(236, 72, 153, 0.65)',
    xPath: ['76%', '58%', '72%', '62%'],
    yPath: ['22%', '36%', '58%', '40%'],
    delay: 0.1,
  },
  {
    id: 'audio',
    label: 'Audio',
    accentClass: 'bg-fuchsia-500 text-white border-fuchsia-300/60',
    glowColor: 'rgba(217, 70, 239, 0.65)',
    xPath: ['24%', '46%', '34%', '54%'],
    yPath: ['74%', '64%', '78%', '68%'],
    delay: 0.2,
  },
  {
    id: 'motion',
    label: 'Motion',
    accentClass: 'bg-violet-500 text-white border-violet-300/60',
    glowColor: 'rgba(139, 92, 246, 0.65)',
    xPath: ['78%', '44%', '66%', '36%'],
    yPath: ['72%', '52%', '30%', '58%'],
    delay: 0.15,
  },
];

function subscribeIntroVisibility(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(INTRO_STORAGE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(INTRO_STORAGE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

function getClientIntroSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== 'true';
  } catch {
    return false;
  }
}

function getServerIntroSnapshot(): boolean {
  return false;
}

export function SwarmIntro({ replayKey = 0 }: SwarmIntroProps) {
  const { t } = useLanguage();
  const isVisible = useSyncExternalStore(
    subscribeIntroVisibility,
    getClientIntroSnapshot,
    getServerIntroSnapshot
  );

  const dismissIntro = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures in restricted contexts
    }
    window.dispatchEvent(new Event(INTRO_STORAGE_EVENT));
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const timer = window.setTimeout(() => {
      dismissIntro();
    }, 2500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isVisible, replayKey, dismissIntro]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={`swarm-intro-${replayKey}`}
          data-testid="swarm-intro-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={t(TRANSLATIONS.intro.building)}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#06050b]/95 px-4 backdrop-blur-xl"
        >
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.22), rgba(236, 72, 153, 0.12) 40%, transparent 72%)',
            }}
          />

          {/* Top Skip button */}
          <div className="absolute right-4 top-4 z-20 sm:right-8 sm:top-6">
            <button
              type="button"
              onClick={dismissIntro}
              aria-label={t(TRANSLATIONS.intro.skipAria)}
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/30 bg-[#0d0a18]/85 px-4 py-2 font-mono text-xs font-medium tracking-wider text-purple-100 uppercase transition hover:border-pink-400/60 hover:bg-purple-500/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <span>{t(TRANSLATIONS.intro.skip)}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Wireframe Editorial Stage */}
          <div className="relative h-[24rem] w-full max-w-3xl rounded-3xl border border-purple-400/20 bg-[#0d0a18]/70 p-5 shadow-[0_0_80px_-20px_rgba(168,85,247,0.45)] sm:h-[28rem] sm:p-8">
            {/* Wireframe Navbar Outline */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="mx-auto flex h-10 w-3/4 origin-left items-center justify-between rounded-full border border-dashed border-purple-400/40 bg-purple-500/5 px-4"
            >
              <span className="h-2 w-16 rounded-full bg-purple-300/40" />
              <div className="flex gap-2">
                <span className="h-2 w-8 rounded-full bg-white/15" />
                <span className="h-2 w-8 rounded-full bg-white/15" />
                <span className="h-2 w-8 rounded-full bg-pink-400/35" />
              </div>
            </motion.div>

            {/* Wireframe Hero Grid */}
            <div className="mt-8 grid h-[calc(100%-5.5rem)] grid-cols-1 gap-6 sm:grid-cols-12">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="flex flex-col justify-center space-y-4 rounded-2xl border border-dashed border-purple-300/25 p-4 sm:col-span-7"
              >
                <div className="h-3 w-28 rounded-full bg-purple-400/30" />
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.35 }}
                  className="h-6 w-4/5 origin-left rounded-lg bg-gradient-to-r from-purple-400/35 to-pink-400/35"
                />
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.45 }}
                  className="h-6 w-3/5 origin-left rounded-lg bg-pink-400/25"
                />
                <div className="flex gap-3 pt-2">
                  <span className="h-8 w-24 rounded-full border border-purple-400/40 bg-purple-500/15" />
                  <span className="h-8 w-24 rounded-full border border-pink-400/40 bg-pink-500/10" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.3 }}
                className="hidden flex-col justify-between rounded-2xl border border-dashed border-pink-400/35 bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-5 sm:col-span-5 sm:flex"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-2xl italic text-purple-200/75">
                    DA
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-pink-400 shadow-[0_0_12px_#ec4899]" />
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-2/3 rounded-full bg-white/20" />
                  <div className="h-2 w-1/2 rounded-full bg-purple-300/25" />
                </div>
              </motion.div>
            </div>

            {/* 4 Animated Swarm Cursors */}
            {SWARM_CURSORS.map((cursor) => (
              <motion.div
                key={cursor.id}
                initial={{ left: cursor.xPath[0], top: cursor.yPath[0], opacity: 0 }}
                animate={{
                  left: cursor.xPath,
                  top: cursor.yPath,
                  opacity: [0, 1, 1, 1],
                }}
                transition={{
                  duration: 2.2,
                  delay: cursor.delay,
                  ease: 'easeInOut',
                  times: [0, 0.2, 0.65, 1],
                }}
                className="pointer-events-none absolute z-10 flex items-start gap-1"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  style={{ filter: `drop-shadow(0 0 8px ${cursor.glowColor})` }}
                >
                  <path
                    d="M4 3L20 11L12.5 13.5L9.5 21L4 3Z"
                    fill="#f5f3ff"
                    stroke="#a855f7"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  className={`mt-3 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide shadow-lg ${cursor.accentClass}`}
                >
                  {cursor.label}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Status & Progress Bar */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-purple-200/80 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
              <span>{t(TRANSLATIONS.intro.building)}</span>
            </div>
            <div className="h-1 w-48 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.4, ease: 'easeInOut' }}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
