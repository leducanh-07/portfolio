'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AudioLines,
  Coffee,
  Film,
  Gamepad2,
  Headphones,
  ListMusic,
  Moon,
  Music2,
  Zap,
} from 'lucide-react';
import { AudioVisualizerCanvas } from '@/components/audio/AudioVisualizerCanvas';
import { MusicPlayerStage } from '@/components/audio/MusicPlayerStage';
import { ShootingStarsLayer } from '@/components/audio/ShootingStarsLayer';
import { SyncedLyricsPanel } from '@/components/audio/SyncedLyricsPanel';
import { ScrollReveal, SpotlightCard } from '@/components/ui/MotionPrimitives';
import {
  BlurSlideText,
  EditorialHeading,
  ScrambleEyebrow,
} from '@/components/ui/TextRevealPrimitives';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { ENTERTAINMENT_BENTO } from '@/data/entertainment';
import { TRANSLATIONS } from '@/data/translations';
import { formatTime } from '@/lib/lrcParser';
import type { EntertainmentBentoItem, TrackCategory } from '@/types/portfolio';

function renderBentoIcon(kind: EntertainmentBentoItem['kind']) {
  switch (kind) {
    case 'anime':
      return <Film className="h-4 w-4 text-pink-400" />;
    case 'game':
      return <Gamepad2 className="h-4 w-4 text-purple-300" />;
    case 'vibe':
      return <Coffee className="h-4 w-4 text-fuchsia-300" />;
  }
}

export function EntertainmentSection() {
  const { tracks, isPlaying, activeLyricText, currentTrack, selectTrack } =
    useAudio();
  const { t } = useLanguage();
  const [rightMode, setRightMode] = useState<'lyrics' | 'spectrum'>('lyrics');
  const [remixView, setRemixView] = useState<'visualizer' | 'playlist'>(
    'visualizer'
  );
  const sectionRef = useRef<HTMLElement | null>(null);

  const chillTrack = useMemo(
    () => tracks.find((track) => track.category === 'chill') ?? tracks[0],
    [tracks]
  );
  const remixTracks = useMemo(
    () => tracks.filter((track) => track.category === 'remix'),
    [tracks]
  );
  const lastRemixIdRef = useRef<string>(remixTracks[0]?.id ?? '');

  useEffect(() => {
    if (currentTrack.category === 'remix') {
      lastRemixIdRef.current = currentTrack.id;
    }
  }, [currentTrack]);

  const activeMood: TrackCategory = currentTrack.category;
  const isRemixMood = activeMood === 'remix';
  const activeRemixPos = isRemixMood
    ? Math.max(
        0,
        remixTracks.findIndex((track) => track.id === currentTrack.id)
      )
    : 0;

  const handleMoodSwitch = (nextMood: TrackCategory) => {
    if (nextMood === activeMood) return;
    if (nextMood === 'chill') {
      if (chillTrack) {
        selectTrack(chillTrack.id, isPlaying);
      }
      return;
    }

    const targetId = lastRemixIdRef.current || remixTracks[0]?.id;
    if (targetId) {
      setRemixView('visualizer');
      selectTrack(targetId, isPlaying);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="entertainment"
      className="relative w-full overflow-x-clip py-24 sm:py-32"
    >
      {/* Infinite Shooting Stars when scrolling into 06 / Entertainment */}
      <ShootingStarsLayer containerRef={sectionRef} />

      {/* Full-bleed soft circular radial halo with zero rectangular clipping */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-24 bottom-24 transition-opacity duration-700 ${
          isPlaying ? 'opacity-90' : 'opacity-45'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 44%, rgba(168, 85, 247, 0.22), rgba(236, 72, 153, 0.14) 48%, transparent 74%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.2em] text-purple-200">
            <Headphones className="h-3.5 w-3.5 text-pink-400" />
            <ScrambleEyebrow
              as="span"
              text={t(TRANSLATIONS.entertainment.eyebrow)}
            />
          </div>

          <EditorialHeading
            text={t(TRANSLATIONS.entertainment.heading)}
            className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl"
          />

          <BlurSlideText
            text={t(TRANSLATIONS.entertainment.subtitle)}
            className="mt-4 text-base leading-relaxed text-purple-50/85 sm:text-lg"
          />
        </ScrollReveal>

        {/* Compact Apple Music iPadOS / Liquid Glass Player + Lyrics / Beat LED Window */}
        <ScrollReveal id="music-stage" delay={0.08} className="relative mt-10 sm:mt-12">
          <div
            data-testid="apple-music-window"
            data-mood={activeMood}
            className="apple-liquid-glass relative mx-auto max-w-5xl overflow-hidden rounded-[2rem]"
          >
            {/* Dynamic Ambient Album Mesh (GPU transform/opacity only, zero hue-rotate) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full blur-3xl transition-all duration-700 ${
                isPlaying ? 'scale-110 opacity-45' : 'scale-95 opacity-25'
              }`}
              style={{
                background: `radial-gradient(circle, ${currentTrack.accentColor} 0%, rgba(168, 85, 247, 0.28) 48%, transparent 72%)`,
              }}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 rounded-full blur-3xl transition-all duration-700 ${
                isPlaying ? 'scale-110 opacity-40' : 'scale-95 opacity-20'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(236, 72, 153, 0.55) 0%, rgba(217, 70, 239, 0.22) 50%, transparent 74%)',
              }}
            />

            {/* Two-Column Apple Music Compact Split */}
            <div className="relative z-10 grid grid-cols-1 lg:h-[510px] lg:grid-cols-12">
              {/* Left Pane: Artwork + Vinyl Sleeve + Controls */}
              <div className="flex flex-col justify-center border-b border-white/[0.08] p-6 sm:p-7 lg:col-span-5 lg:border-r lg:border-b-0">
                <MusicPlayerStage />
              </div>

              {/* Right Pane: Mood Switcher + Synced Lyrics (Chill) / Beat-Reactive LED & Up Next (Remix) */}
              <div className="flex h-[420px] flex-col overflow-hidden lg:col-span-7 lg:h-full">
                {/* Compact Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
                  {/* Mood Switcher: Chill <-> Remix */}
                  <div
                    data-testid="music-mood-switcher"
                    className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5"
                  >
                    <button
                      type="button"
                      aria-pressed={!isRemixMood}
                      onClick={() => handleMoodSwitch('chill')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                        !isRemixMood
                          ? 'bg-white/15 text-white shadow-[0_2px_10px_rgba(168,85,247,0.3)]'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      <Moon className="h-3 w-3 text-purple-300" aria-hidden="true" />
                      <span>{t(TRANSLATIONS.entertainment.chillMode)}</span>
                    </button>

                    {remixTracks.length > 0 && (
                      <button
                        type="button"
                        aria-pressed={isRemixMood}
                        onClick={() => handleMoodSwitch('remix')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                          isRemixMood
                            ? 'bg-gradient-to-r from-fuchsia-500/85 to-pink-500/85 text-white shadow-[0_2px_12px_rgba(236,72,153,0.4)]'
                            : 'text-white/55 hover:text-white'
                        }`}
                      >
                        <Zap className="h-3 w-3 text-pink-300" aria-hidden="true" />
                        <span>{t(TRANSLATIONS.entertainment.remixMode)}</span>
                      </button>
                    )}
                  </div>

                  {/* Right Control: [Lyrics | Spectrum] in Chill OR [Beat LED | Up Next] in Remix */}
                  {!isRemixMood ? (
                    <div
                      role="tablist"
                      aria-label="Entertainment view mode"
                      className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/[0.05] p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={rightMode === 'lyrics'}
                        onClick={() => setRightMode('lyrics')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                          rightMode === 'lyrics'
                            ? 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white shadow-[0_2px_12px_rgba(236,72,153,0.35)]'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t(TRANSLATIONS.entertainment.lyricsTab)}</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={rightMode === 'spectrum'}
                        onClick={() => setRightMode('spectrum')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                          rightMode === 'spectrum'
                            ? 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white shadow-[0_2px_12px_rgba(236,72,153,0.35)]'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t(TRANSLATIONS.entertainment.spectrumTab)}</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      role="tablist"
                      aria-label="Remix view mode"
                      className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/[0.05] p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={remixView === 'visualizer'}
                        onClick={() => setRemixView('visualizer')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                          remixView === 'visualizer'
                            ? 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white shadow-[0_2px_12px_rgba(236,72,153,0.35)]'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t(TRANSLATIONS.entertainment.beatLedTab)}</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={remixView === 'playlist'}
                        onClick={() => setRemixView('playlist')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                          remixView === 'playlist'
                            ? 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white shadow-[0_2px_12px_rgba(236,72,153,0.35)]'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {t(TRANSLATIONS.entertainment.upNextTab)} ({remixTracks.length})
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Pane Viewport */}
                <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
                  {isRemixMood ? (
                    remixView === 'visualizer' ? (
                      <>
                        {/* Full Beat-Reactive Electronic LED Matrix Stage */}
                        <div className="relative min-h-0 flex-1 px-4 pt-3 pb-1">
                          <AudioVisualizerCanvas variant="full" />
                        </div>

                        {/* Single-Row Active Remix Footer + Quick Up Next Trigger */}
                        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.07] bg-black/25 px-4 py-3 sm:px-6">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                isPlaying
                                  ? 'animate-pulse bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.9)]'
                                  : 'bg-purple-300/45'
                              }`}
                            />
                            <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-pink-200 tabular-nums">
                              {String(activeRemixPos + 1).padStart(2, '0')} /{' '}
                              {remixTracks.length}
                            </span>
                            <span className="truncate text-xs font-semibold text-white sm:text-sm">
                              {currentTrack.title}
                            </span>
                          </div>

                          <button
                            type="button"
                            data-testid="open-remix-queue-btn"
                            onClick={() => setRemixView('playlist')}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-purple-300/25 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-medium text-purple-100 transition hover:border-pink-400/55 hover:bg-purple-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
                          >
                            <ListMusic className="h-3.5 w-3.5 text-pink-300" aria-hidden="true" />
                            <span>
                              {t(TRANSLATIONS.entertainment.upNextTab)} ·{' '}
                              {remixTracks.length}
                            </span>
                          </button>
                        </div>
                      </>
                    ) : (
                      /* Apple Music Vertical Up Next Playlist */
                      <div
                        data-testid="remix-track-list"
                        aria-label={t(TRANSLATIONS.entertainment.remixPlaylistLabel)}
                        className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-5"
                      >
                        <div className="flex flex-col gap-1.5">
                          {remixTracks.map((track, idx) => {
                            const isSelected = track.id === currentTrack.id;
                            return (
                              <button
                                key={track.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => {
                                  selectTrack(track.id, true);
                                  setRemixView('visualizer');
                                }}
                                className={`group flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                                  isSelected
                                    ? 'border-pink-400/50 bg-gradient-to-r from-purple-500/22 to-pink-500/18 text-white shadow-[0_6px_22px_-8px_rgba(236,72,153,0.45)]'
                                    : 'border-white/[0.06] bg-white/[0.025] text-purple-50/90 hover:border-purple-300/30 hover:bg-white/[0.07] hover:text-white'
                                }`}
                              >
                                <div
                                  aria-hidden="true"
                                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${track.coverGradient} shadow-inner ring-1 ring-white/20`}
                                >
                                  {isSelected && isPlaying ? (
                                    <AudioLines className="h-4 w-4 animate-pulse text-white" />
                                  ) : (
                                    <span className="font-mono text-xs font-bold text-white/95">
                                      {String(idx + 1).padStart(2, '0')}
                                    </span>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="truncate font-sans text-sm font-semibold text-white">
                                    {track.title}
                                  </div>
                                  <div className="truncate text-xs text-purple-200/70">
                                    {track.artist} · {track.album}
                                  </div>
                                </div>

                                <span className="shrink-0 font-mono text-xs tabular-nums text-white/55">
                                  {formatTime(track.duration)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                  ) : rightMode === 'lyrics' ? (
                    <>
                      <div className="min-h-0 flex-1 overflow-hidden">
                        <SyncedLyricsPanel />
                      </div>
                      <div className="h-[58px] shrink-0 border-t border-white/[0.07] bg-black/20 px-3 pt-1">
                        <AudioVisualizerCanvas variant="strip" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="relative min-h-0 flex-1 px-4 pt-4 pb-2">
                        <AudioVisualizerCanvas variant="full" />
                      </div>
                      <div className="shrink-0 border-t border-white/[0.06] bg-black/20 px-6 py-3.5 text-center">
                        <p
                          data-testid="spectrum-lyric-caption"
                          className="truncate font-lyric text-sm font-semibold text-purple-100/90 sm:text-base"
                        >
                          {activeLyricText ||
                            (isPlaying
                              ? '· · ·'
                              : t(TRANSLATIONS.entertainment.pressPlayLyrics))}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Entertainment Bento Grid */}
        <div className="mt-14 sm:mt-16">
          <ScrollReveal className="mb-5 flex items-center justify-between">
            <h3 className="font-condensed text-2xl font-bold uppercase tracking-wider text-white sm:text-3xl">
              {t(TRANSLATIONS.entertainment.bentoTitle)}
            </h3>
            <span className="ml-4 h-px flex-1 bg-gradient-to-r from-purple-400/40 via-pink-400/30 to-transparent" />
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {ENTERTAINMENT_BENTO.map((item, idx) => (
              <SpotlightCard
                key={item.id}
                delay={idx * 0.08}
                className="group flex flex-col justify-between rounded-2xl p-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 opacity-55 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-100">
                      {renderBentoIcon(item.kind)}
                      <span>{t(item.tag)}</span>
                    </div>
                    <span className="rounded-full border border-purple-300/30 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider text-pink-200">
                      {item.badge}
                    </span>
                  </div>

                  <h4 className="mt-4 font-sans text-lg font-bold tracking-tight text-white">
                    {t(item.title)}
                  </h4>

                  <p className="mt-1.5 font-serif text-lg italic text-pink-200/95">
                    {t(item.subtitle)}
                  </p>

                  <p className="mt-3 text-base leading-relaxed text-purple-50/85">
                    {t(item.description)}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
