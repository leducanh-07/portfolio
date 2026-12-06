'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Disc3, Pause, Play, SkipForward } from 'lucide-react';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { TRANSLATIONS } from '@/data/translations';
import type { FloatingMiniPlayerProps } from '@/types/portfolio';

export function FloatingMiniPlayer({
  isMusicStageVisible,
}: FloatingMiniPlayerProps) {
  const {
    tracks,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    activeLyricText,
    togglePlay,
    nextTrack,
  } = useAudio();
  const { t } = useLanguage();

  const [observedStageVisible, setObservedStageVisible] = useState<boolean>(true);

  useEffect(() => {
    if (isMusicStageVisible !== undefined) return;
    if (typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const stageEl = document.getElementById('music-stage');
    if (!stageEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setObservedStageVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(stageEl);
    return () => observer.disconnect();
  }, [isMusicStageVisible]);

  const effectiveVisible = isMusicStageVisible ?? observedStageVisible;
  const shouldRender = isPlaying && !effectiveVisible;

  const safeDuration = duration > 0 ? duration : 1;
  const progressPct = Math.max(
    0,
    Math.min(100, (Math.min(currentTime, safeDuration) / safeDuration) * 100)
  );

  const handleJumpToStage = () => {
    if (typeof document === 'undefined') return;
    const stageEl = document.getElementById('music-stage');
    if (stageEl && typeof stageEl.scrollIntoView === 'function') {
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <AnimatePresence>
      {shouldRender && (
        <motion.aside
          key="floating-mini-player"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          aria-label={t(TRANSLATIONS.entertainment.nowPlaying)}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 right-4 z-40 sm:bottom-5 sm:left-auto sm:right-5 sm:w-80"
        >
          <div className="glass-card mystical-glow relative overflow-hidden rounded-2xl border border-purple-400/25 p-3">
            <div className="flex items-center gap-3">
              {/* Mini Spinning Cover Art */}
              <div
                className={`animate-vinyl-spin-fast relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${currentTrack.coverGradient} shadow-lg ring-1 ring-white/20`}
                style={{
                  animationPlayState: isPlaying ? 'running' : 'paused',
                }}
              >
                <Disc3 className="h-5 w-5 text-white/85" />
                <div className="absolute h-2 w-2 rounded-full bg-[#06050b]" />
              </div>

              {/* Track Title & Real-Time Synced Lyric */}
              <div className="min-w-0 flex-1">
                <div className="truncate font-sans text-sm font-bold text-white">
                  {currentTrack.title}
                </div>
                <div className="truncate text-xs font-medium text-pink-100/95">
                  {activeLyricText || currentTrack.artist}
                </div>
              </div>

              {/* Quick Controls */}
              <div className="flex flex-shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={
                    isPlaying
                      ? t(TRANSLATIONS.entertainment.pause)
                      : t(TRANSLATIONS.entertainment.play)
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  )}
                </button>

                {tracks.length > 1 && (
                  <button
                    type="button"
                    onClick={nextTrack}
                    aria-label={t(TRANSLATIONS.entertainment.next)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-purple-100 transition hover:border-purple-400/40 hover:bg-purple-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleJumpToStage}
                  aria-label={t(TRANSLATIONS.entertainment.jumpToStage)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-purple-200 transition hover:border-pink-400/40 hover:bg-pink-500/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Progress Hairline */}
            <div
              aria-hidden="true"
              className="mt-2.5 h-0.5 w-full overflow-hidden rounded-full bg-white/10"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 transition-[width] duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
