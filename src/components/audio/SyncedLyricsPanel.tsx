'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { TRANSLATIONS } from '@/data/translations';

interface TimedWord {
  word: string;
  progress: number; // 0..1 continuous sweep
}

function getBlurScaleClass(distance: number): string {
  if (distance <= 1) {
    return 'text-white/42 blur-[0.6px] scale-[0.97]';
  }
  if (distance === 2) {
    return 'text-white/26 blur-[1.35px] scale-[0.95]';
  }
  return 'text-white/16 blur-[2.1px] scale-[0.93]';
}

export function SyncedLyricsPanel() {
  const {
    lrcLines,
    activeLrcIndex,
    currentTime,
    duration,
    isPlaying,
    currentTrack,
    seekAndPlay,
  } = useAudio();
  const { t } = useLanguage();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Smoothly position the active line in Apple Music's upper-third focal point (~36% from top)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof container.scrollTo !== 'function') return;

    if (activeLrcIndex < 0) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const activeEl = lineRefs.current[activeLrcIndex];
    if (!activeEl) return;

    const targetTop =
      activeEl.offsetTop -
      container.clientHeight * 0.36 +
      activeEl.clientHeight / 2;

    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [activeLrcIndex]);

  // Continuous character-weighted Apple Music karaoke sweep for the active line
  const activeTimedWords = useMemo<TimedWord[]>(() => {
    if (activeLrcIndex < 0 || !lrcLines[activeLrcIndex]) {
      return [];
    }

    const text = lrcLines[activeLrcIndex].text;
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];

    if (!isPlaying) {
      return words.map((word) => ({ word, progress: 1 }));
    }

    const lineStart = lrcLines[activeLrcIndex].time;
    const nextTime = lrcLines[activeLrcIndex + 1]?.time ?? duration;
    const lineDuration = Math.max(0.7, Math.min(7.5, nextTime - lineStart));
    const vocalSpan = Math.max(0.5, lineDuration * 0.84);
    const elapsed = Math.max(0, currentTime - lineStart);

    const weights = words.map((w) => Math.max(2, w.length));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);

    let cursor = 0;
    return words.map((word, idx) => {
      const weightRatio = weights[idx] / totalWeight;
      const startSec = (cursor / totalWeight) * vocalSpan;
      cursor += weights[idx];
      const windowSec = Math.max(0.12, weightRatio * vocalSpan);
      const rawProgress = (elapsed - startSec) / windowSec;
      const progress = Math.max(0, Math.min(1, rawProgress));
      return { word, progress };
    });
  }, [activeLrcIndex, currentTime, duration, isPlaying, lrcLines]);

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      aria-label={`${currentTrack.title} ${t(TRANSLATIONS.entertainment.syncedLyrics)}`}
      className="apple-lyrics-mask apple-scrollbar-hidden relative h-full w-full overflow-y-auto px-5 py-12 sm:px-7 sm:py-16"
    >
      {activeLrcIndex === -1 && (
        <div
          data-testid="lyrics-idle-hint"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-lyric text-xs font-medium tracking-wide text-purple-100/80"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              isPlaying ? 'animate-pulse bg-pink-400' : 'bg-purple-300/60'
            }`}
          />
          <span>
            {isPlaying ? '· · ·' : t(TRANSLATIONS.entertainment.pressPlayLyrics)}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-3.5 sm:gap-4">
        {lrcLines.map((line, idx) => {
          const isActive = idx === activeLrcIndex;
          const isInterlude = line.text.trim() === '· · ·';
          const distance =
            activeLrcIndex >= 0 ? Math.abs(idx - activeLrcIndex) : idx + 1;

          if (isActive) {
            return (
              <button
                key={`${currentTrack.id}-lyric-${idx}`}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => void seekAndPlay(line.time)}
                data-testid="live-lyric-line"
                data-active="true"
                aria-current="true"
                className="w-full origin-left cursor-pointer text-left font-lyric text-2xl font-bold leading-[1.28] tracking-tight text-white transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70 sm:text-[1.72rem] lg:text-[1.85rem]"
              >
                {isInterlude ? (
                  <span className="inline-flex items-center gap-2.5 py-1">
                    <span
                      aria-hidden="true"
                      className="animate-apple-dot h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.85)]"
                      style={{
                        animationDelay: '0s',
                        animationPlayState: isPlaying ? 'running' : 'paused',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="animate-apple-dot h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_rgba(244,114,182,0.8)]"
                      style={{
                        animationDelay: '0.22s',
                        animationPlayState: isPlaying ? 'running' : 'paused',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="animate-apple-dot h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_rgba(192,132,252,0.8)]"
                      style={{
                        animationDelay: '0.44s',
                        animationPlayState: isPlaying ? 'running' : 'paused',
                      }}
                    />
                    <span className="sr-only">· · ·</span>
                  </span>
                ) : (
                  activeTimedWords.map(({ word, progress }, wordIdx) => {
                    const isRevealed = progress >= 0.05;
                    const isSweeping = isPlaying && progress > 0 && progress < 1;
                    const pct = Math.round(progress * 100);

                    const wordStyle: React.CSSProperties | undefined =
                      progress >= 0.99
                        ? {
                            textShadow:
                              '0 0 18px rgba(255,255,255,0.45), 0 0 32px rgba(216,180,254,0.28)',
                          }
                        : progress > 0
                          ? {
                              backgroundImage: `linear-gradient(90deg, #ffffff 0%, #ffffff ${pct}%, rgba(255,255,255,0.28) ${Math.min(100, pct + 18)}%, rgba(255,255,255,0.28) 100%)`,
                              WebkitBackgroundClip: 'text',
                              backgroundClip: 'text',
                              color: 'transparent',
                              filter:
                                'drop-shadow(0 0 12px rgba(255,255,255,0.65)) drop-shadow(0 0 22px rgba(236,72,153,0.4))',
                            }
                          : undefined;

                    return (
                      <React.Fragment
                        key={`${currentTrack.id}-lyric-${idx}-w-${wordIdx}`}
                      >
                        <span
                          data-word-revealed={isRevealed ? 'true' : 'false'}
                          data-word-active={isSweeping ? 'true' : 'false'}
                          className={`inline-block transition-transform duration-150 ${
                            progress >= 0.99
                              ? 'text-white'
                              : progress > 0
                                ? '-translate-y-[1.5px]'
                                : 'text-white/28'
                          }`}
                          style={wordStyle}
                        >
                          {word}
                        </span>
                        {wordIdx < activeTimedWords.length - 1 ? ' ' : ''}
                      </React.Fragment>
                    );
                  })
                )}
              </button>
            );
          }

          return (
            <button
              key={`${currentTrack.id}-lyric-${idx}`}
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => void seekAndPlay(line.time)}
              data-active="false"
              data-distance={distance}
              className={`w-full origin-left cursor-pointer text-left font-lyric text-lg font-semibold leading-snug tracking-tight transition-all duration-300 hover:scale-[0.99] hover:text-white/90 hover:blur-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60 sm:text-xl ${getBlurScaleClass(
                distance
              )}`}
            >
              {line.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
