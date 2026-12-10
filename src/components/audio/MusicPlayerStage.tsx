'use client';

import React from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { TRANSLATIONS } from '@/data/translations';
import { formatTime } from '@/lib/lrcParser';

export function MusicPlayerStage() {
  const {
    tracks,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    seek,
    nextTrack,
    prevTrack,
    setVolume,
    toggleMute,
  } = useAudio();

  const { t } = useLanguage();

  const safeDuration = duration > 0 ? duration : 1;
  const clampedTime = Math.min(currentTime, safeDuration);
  const progressPct = Math.max(0, Math.min(100, (clampedTime / safeDuration) * 100));
  const effectiveVolume = isMuted ? 0 : volume;
  const categoryTrackCount = tracks.filter(
    (track) => track.category === currentTrack.category
  ).length;
  const hasMultipleTracks = categoryTrackCount > 1;

  return (
    <div className="flex w-full flex-col justify-between gap-5">
      {/* Apple Music Square Artwork + Peeking Vinyl Sleeve */}
      <div className="relative mx-auto flex items-center justify-center py-2">
        <div className="relative -translate-x-3 sm:-translate-x-5">
          {/* Peeking Spinning Vinyl Disc behind Right Edge of Sleeve */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 right-0 z-0 -translate-y-1/2 transition-all duration-500 ease-out ${
              isPlaying
                ? 'translate-x-9 opacity-100 sm:translate-x-14'
                : 'translate-x-5 opacity-85 sm:translate-x-8'
            }`}
          >
            <div
              data-testid="vinyl-disc"
              data-spinning={isPlaying ? 'true' : 'false'}
              className="animate-vinyl-spin relative flex h-32 w-32 items-center justify-center rounded-full border border-white/15 bg-[#08060f] shadow-[0_12px_36px_rgba(0,0,0,0.9)] sm:h-[164px] sm:w-[164px]"
              style={{
                animationPlayState: isPlaying ? 'running' : 'paused',
                backgroundImage:
                  'conic-gradient(from 0deg, rgba(255,255,255,0.16) 0deg, transparent 36deg, transparent 145deg, rgba(236,72,153,0.18) 180deg, transparent 216deg, transparent 325deg, rgba(168,85,247,0.18) 360deg)',
              }}
            >
              {/* Concentric Vinyl Grooves */}
              <div className="absolute inset-2.5 rounded-full border border-white/[0.1]" />
              <div className="absolute inset-5 rounded-full border border-white/[0.08]" />
              <div className="absolute inset-7 rounded-full border border-white/[0.06]" />
              <div className="absolute inset-9 rounded-full border border-purple-300/[0.14]" />

              {/* Specular Marker so Spin Rotation is Unmistakable */}
              <div className="absolute top-2.5 h-1.5 w-9 rounded-full bg-gradient-to-r from-transparent via-pink-300/75 to-transparent blur-[0.4px]" />

              {/* Center Label */}
              <div
                className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${currentTrack.coverGradient} shadow-inner ring-2 ring-white/25 sm:h-[72px] sm:w-[72px]`}
              >
                <span className="absolute top-2 h-1.5 w-1.5 rounded-full bg-white/90 shadow-[0_0_6px_white]" />
                <span className="absolute bottom-2 font-mono text-[6px] font-bold tracking-widest text-white/85 uppercase">
                  SIDE A
                </span>
                <div className="h-3.5 w-3.5 rounded-full border-2 border-white/55 bg-[#06050b] shadow-inner" />
              </div>
            </div>
          </div>

          {/* Main Square Rounded Apple Music Artwork (scales up smoothly when playing) */}
          <div
            data-testid="apple-album-artwork"
            data-playing={isPlaying ? 'true' : 'false'}
            className={`relative z-10 h-36 w-36 overflow-hidden rounded-[1.35rem] border border-white/20 transition-all duration-500 ease-out sm:h-48 sm:w-48 ${
              isPlaying
                ? 'scale-[1.03] shadow-[0_24px_56px_-10px_rgba(236,72,153,0.48),0_12px_32px_rgba(0,0,0,0.88)]'
                : 'scale-[0.94] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.85)]'
            }`}
            style={{
              background:
                'radial-gradient(circle at 24% 22%, rgba(236, 72, 153, 0.72), transparent 56%), radial-gradient(circle at 82% 78%, rgba(168, 85, 247, 0.85), transparent 62%), linear-gradient(145deg, #1b0d30 0%, #0d0716 55%, #2a0c2e 100%)',
            }}
          >
            {/* Artistic Minimalist Cover Geometry */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.03) 38%, transparent 65%)',
              }}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-2xl border border-white/10"
            />

            {/* Interlocking Subtle Metallic-Pink Ring Motif ("Earrings") */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="relative h-20 w-20 sm:h-24 sm:w-24">
                <div className="absolute left-2 top-1.5 h-14 w-14 rounded-full border-2 border-pink-200/65 shadow-[0_0_24px_rgba(244,114,182,0.45)] sm:h-16 sm:w-16" />
                <div className="absolute right-2 bottom-1.5 h-14 w-14 rounded-full border-2 border-purple-200/60 shadow-[0_0_24px_rgba(192,132,252,0.4)] sm:h-16 sm:w-16" />
              </div>
            </div>

            {/* Subtle Corner Cover Metadata */}
            <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-black/35 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-widest text-white/85 uppercase backdrop-blur-md">
                  {currentTrack.album}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    isPlaying
                      ? 'animate-pulse bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.95)]'
                      : 'bg-white/35'
                  }`}
                />
              </div>

              <div className="flex items-end justify-between">
                <span className="truncate font-mono text-[9px] font-medium tracking-[0.18em] text-purple-100/75 uppercase">
                  {currentTrack.artist.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apple Music Metadata Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-sans text-xl font-bold tracking-tight text-white sm:text-2xl">
            {currentTrack.title}
          </h3>
          <p className="mt-0.5 truncate text-sm text-purple-200/85">
            <span>{currentTrack.artist}</span>
            <span className="mx-1.5 text-purple-300/45">·</span>
            <span className="text-white/55">{currentTrack.album}</span>
          </p>
        </div>

        <span className="mt-1 shrink-0 rounded-full border border-purple-300/20 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-purple-100/90">
          {t(currentTrack.moodTag)}
        </span>
      </div>

      {/* Apple Music Scrubber */}
      <div className="space-y-1.5">
        <div className="group relative flex h-5 items-center">
          {/* Base Track (full width inside flex container) */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-white/15 transition-all duration-200 group-hover:h-2"
          >
            <div
              data-testid="seek-fill-bar"
              className="h-full rounded-full bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 shadow-[0_0_14px_rgba(236,72,153,0.6)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Glowing Scrub Thumb */}
          <div
            aria-hidden="true"
            data-testid="seek-thumb"
            className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_rgba(244,114,182,0.95)] ring-2 ring-pink-400/80 transition-transform duration-150 group-hover:scale-110"
            style={{ left: `${progressPct}%` }}
          />

          {/* Accessible Interactive Seek Range spanning exact 100% width */}
          <input
            type="range"
            min={0}
            max={safeDuration}
            step={0.1}
            value={clampedTime}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek audio position"
            className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 focus:outline-none focus-visible:opacity-100"
          />
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-white/55">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Apple Music Centered Transport Controls */}
      <div className="flex items-center justify-center gap-6">
        {hasMultipleTracks ? (
          <button
            type="button"
            onClick={prevTrack}
            aria-label={t(TRANSLATIONS.entertainment.previous)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/[0.08] hover:text-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <SkipBack className="h-5 w-5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => seek(Math.max(0, currentTime - 10))}
            aria-label="Rewind 10 seconds"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/[0.08] hover:text-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        )}

        <button
          type="button"
          onClick={togglePlay}
          aria-label={
            isPlaying
              ? t(TRANSLATIONS.entertainment.pause)
              : t(TRANSLATIONS.entertainment.play)
          }
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500 text-white shadow-[0_0_28px_rgba(236,72,153,0.48),inset_0_1px_0_rgba(255,255,255,0.35)] transition hover:scale-105 hover:shadow-[0_0_36px_rgba(168,85,247,0.72)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
        >
          {isPlaying ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          )}
        </button>

        {hasMultipleTracks ? (
          <button
            type="button"
            onClick={nextTrack}
            aria-label={t(TRANSLATIONS.entertainment.next)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/[0.08] hover:text-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <SkipForward className="h-5 w-5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => seek(Math.min(safeDuration, currentTime + 10))}
            aria-label="Forward 10 seconds"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/[0.08] hover:text-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <RotateCw className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Apple Music Full-Width Volume Row */}
      <div className="flex items-center gap-3 px-1">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={
            isMuted
              ? t(TRANSLATIONS.entertainment.unmute)
              : t(TRANSLATIONS.entertainment.mute)
          }
          className="text-white/65 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-4 w-4 text-pink-400" />
          ) : (
            <Volume1 className="h-4 w-4" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={effectiveVolume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-purple-300 focus:outline-none"
          style={{
            background: `linear-gradient(to right, rgba(255,255,255,0.88) 0%, rgba(244,114,182,0.9) ${
              effectiveVolume * 100
            }%, rgba(255,255,255,0.16) ${
              effectiveVolume * 100
            }%, rgba(255,255,255,0.16) 100%)`,
          }}
        />

        <Volume2 aria-hidden="true" className="h-4 w-4 text-white/55" />
      </div>
    </div>
  );
}
