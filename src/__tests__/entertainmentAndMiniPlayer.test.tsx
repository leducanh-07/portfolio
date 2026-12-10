import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { FloatingMiniPlayer } from '@/components/audio/FloatingMiniPlayer';
import { EntertainmentSection } from '@/components/sections/EntertainmentSection';
import { OpeningPortalStage } from '@/components/sections/OpeningPortalStage';
import { AudioProvider } from '@/context/AudioContext';
import { LanguageProvider } from '@/context/LanguageContext';

function renderEntertainmentWithMiniPlayer(isMusicStageVisible: boolean) {
  return render(
    <LanguageProvider>
      <AudioProvider>
        <EntertainmentSection />
        <FloatingMiniPlayer isMusicStageVisible={isMusicStageVisible} />
      </AudioProvider>
    </LanguageProvider>
  );
}

describe('EntertainmentSection + FloatingMiniPlayer', () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new Error('NotAllowedError in jsdom')
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it(
    'renders unified Apple Music Liquid Glass window with artwork + vinyl sleeve, synced multi-line lyrics, click-to-seek, and Lyrics/Spectrum tabs',
    async () => {
      renderEntertainmentWithMiniPlayer(true);

      expect(screen.getByText('06 / Entertainment')).toBeInTheDocument();
      const musicWindow = screen.getByTestId('apple-music-window');
      expect(musicWindow).toHaveClass('apple-liquid-glass');
      expect(screen.getByText('Earrings')).toBeInTheDocument();
      expect(screen.getByText('Malcolm Todd')).toBeInTheDocument();

      // Removed extra demo tracks and 320kbps badge
      expect(screen.queryByText('Midnight Violet')).not.toBeInTheDocument();
      expect(screen.queryByText('Neon Reverie')).not.toBeInTheDocument();
      expect(screen.queryByText(/320kbps/i)).not.toBeInTheDocument();

      // Album artwork + peeking vinyl sleeve both start paused
      const artwork = screen.getByTestId('apple-album-artwork');
      expect(artwork).toHaveAttribute('data-playing', 'false');

      const vinyl = screen.getByTestId('vinyl-disc');
      expect(vinyl).toHaveClass('animate-vinyl-spin');
      expect(vinyl).toHaveAttribute('data-spinning', 'false');

      // Lyrics viewport is transparent (not wrapped in glass-card)
      const lyricsRegion = screen.getByLabelText(/Earrings Synced Lyrics/i);
      expect(lyricsRegion).not.toHaveClass('glass-card');

      // Shooting stars sky layer mounts inside EntertainmentSection
      expect(screen.getByTestId('shooting-stars-layer')).toBeInTheDocument();

      // Strip electronic LED visualizer starts active inside Lyrics tab
      const viz = screen.getByTestId('audio-visualizer-canvas');
      expect(viz).toHaveAttribute('data-variant', 'strip');
      expect(viz).toHaveAttribute('data-style', 'electronic-led');
      expect(viz).toHaveAttribute('data-beat-reactive', 'true');

      // Press Play -> artwork scales up & vinyl spins
      await act(async () => {
        fireEvent.click(within(musicWindow).getByRole('button', { name: 'Play' }));
      });

      await waitFor(() => {
        expect(
          within(musicWindow).getByRole('button', { name: 'Pause' })
        ).toBeInTheDocument();
        expect(screen.getByTestId('apple-album-artwork')).toHaveAttribute(
          'data-playing',
          'true'
        );
        expect(screen.getByTestId('vinyl-disc')).toHaveAttribute(
          'data-spinning',
          'true'
        );
      });

      // Seek via slider to 18.52s -> thumb, fill bar, and active lyric stay aligned
      const seekSlider = within(musicWindow).getByRole('slider', {
        name: 'Seek audio position',
      });
      expect(seekSlider).toHaveClass('absolute', 'inset-0');
      fireEvent.change(seekSlider, { target: { value: '18.52' } });

      const fillBar = screen.getByTestId('seek-fill-bar');
      const seekThumb = screen.getByTestId('seek-thumb');
      expect(fillBar.style.width).toBe(seekThumb.style.left);

      await waitFor(() => {
        expect(screen.getByTestId('live-lyric-line')).toHaveTextContent(
          "'Cause you just never had the heart"
        );
      });

      // Click another lyric line directly inside Apple Music lyrics viewport -> seeks & activates it
      const outroButton = within(musicWindow).getByRole('button', {
        name: 'I hope you like my mixtape',
      });
      await act(async () => {
        fireEvent.click(outroButton);
      });

      await waitFor(() => {
        expect(screen.getByTestId('live-lyric-line')).toHaveTextContent(
          'I hope you like my mixtape'
        );
      });

      // Switch segmented control to Spectrum tab -> renders full spectrum + lyric caption
      const spectrumTab = within(musicWindow).getByRole('tab', {
        name: 'Spectrum',
      });
      fireEvent.click(spectrumTab);

      expect(spectrumTab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByTestId('audio-visualizer-canvas')).toHaveAttribute(
        'data-variant',
        'full'
      );
      expect(screen.getByTestId('spectrum-lyric-caption')).toHaveTextContent(
        'I hope you like my mixtape'
      );

      // Switch back to Lyrics tab -> returns to multi-line lyrics + bottom strip visualizer
      const lyricsTab = within(musicWindow).getByRole('tab', { name: 'Lyrics' });
      fireEvent.click(lyricsTab);

      expect(lyricsTab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByTestId('audio-visualizer-canvas')).toHaveAttribute(
        'data-variant',
        'strip'
      );
      expect(screen.getByTestId('live-lyric-line')).toHaveTextContent(
        'I hope you like my mixtape'
      );
    },
    15000
  );

  it(
    'reveals FloatingMiniPlayer when playing and stage is scrolled out of view, showing title, active lyric, and pause control',
    async () => {
      const { rerender } = renderEntertainmentWithMiniPlayer(true);

      // Still hidden when paused even if stage is not visible
      rerender(
        <LanguageProvider>
          <AudioProvider>
            <EntertainmentSection />
            <FloatingMiniPlayer isMusicStageVisible={false} />
          </AudioProvider>
        </LanguageProvider>
      );

      expect(
        screen.queryByRole('complementary', { name: 'Now Playing' })
      ).not.toBeInTheDocument();

      const musicWindow = screen.getByTestId('apple-music-window');

      // Start playing and seek to a synced lyric line
      await act(async () => {
        fireEvent.click(within(musicWindow).getByRole('button', { name: 'Play' }));
      });

      const seekSlider = within(musicWindow).getByRole('slider', {
        name: 'Seek audio position',
      });
      fireEvent.change(seekSlider, { target: { value: '18.52' } });

      const miniPlayer = await screen.findByRole('complementary', {
        name: 'Now Playing',
      });
      expect(miniPlayer).toBeInTheDocument();
      expect(within(miniPlayer).getByText('Earrings')).toBeInTheDocument();
      expect(
        within(miniPlayer).getByText("'Cause you just never had the heart")
      ).toBeInTheDocument();

      const miniPauseBtn = within(miniPlayer).getByRole('button', {
        name: 'Pause',
      });
      expect(miniPauseBtn).toBeInTheDocument();

      // Clicking Pause in mini-player pauses playback and dismisses mini-player
      fireEvent.click(miniPauseBtn);
      await waitFor(
        () => {
          expect(
            screen.queryByRole('complementary', { name: 'Now Playing' })
          ).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    },
    15000
  );

  it(
    'syncs OpeningPortalStage audio pill with AudioContext, EntertainmentSection, and FloatingMiniPlayer',
    async () => {
    render(
      <LanguageProvider>
        <AudioProvider>
          <OpeningPortalStage />
          <EntertainmentSection />
          <FloatingMiniPlayer isMusicStageVisible={false} />
        </AudioProvider>
      </LanguageProvider>
    );

    const portalTrigger = screen.getByTestId('portal-audio-trigger');
    const musicWindow = screen.getByTestId('apple-music-window');

    expect(portalTrigger).toHaveAttribute('aria-pressed', 'false');
    expect(portalTrigger).toHaveTextContent('Play Soundtrack · Earrings');
    expect(within(musicWindow).getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: 'Now Playing' })
    ).not.toBeInTheDocument();

    // Start playback from OpeningPortalStage audio pill
    await act(async () => {
      fireEvent.click(portalTrigger);
    });

    await waitFor(() => {
      expect(portalTrigger).toHaveAttribute('aria-pressed', 'true');
      expect(portalTrigger).toHaveTextContent('Pause · Earrings');
      expect(
        within(musicWindow).getByRole('button', { name: 'Pause' })
      ).toBeInTheDocument();
      expect(screen.getByTestId('apple-album-artwork')).toHaveAttribute(
        'data-playing',
        'true'
      );
      expect(screen.getByTestId('vinyl-disc')).toHaveAttribute(
        'data-spinning',
        'true'
      );
    });

    const miniPlayer = await screen.findByRole('complementary', {
      name: 'Now Playing',
    });
    expect(within(miniPlayer).getByText('Earrings')).toBeInTheDocument();

      // Pause from OpeningPortalStage audio pill -> syncs back across all 3 views
      fireEvent.click(portalTrigger);

      await waitFor(
        () => {
          expect(portalTrigger).toHaveAttribute('aria-pressed', 'false');
          expect(portalTrigger).toHaveTextContent('Play Soundtrack · Earrings');
          expect(
            within(musicWindow).getByRole('button', { name: 'Play' })
          ).toBeInTheDocument();
          expect(
            screen.queryByRole('complementary', { name: 'Now Playing' })
          ).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    },
    15000
  );

  it(
    'switches between Chill (synced lyrics) and Remix (Beat LED + Apple Music Up Next playlist)',
    async () => {
      renderEntertainmentWithMiniPlayer(true);

      const musicWindow = screen.getByTestId('apple-music-window');
      const moodSwitcher = screen.getByTestId('music-mood-switcher');

      expect(musicWindow).toHaveAttribute('data-mood', 'chill');
      expect(within(moodSwitcher).getByRole('button', { name: 'Chill' })).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      // Switch to Remix mood -> activates first remix track & Beat LED view (no lyrics tab)
      await act(async () => {
        fireEvent.click(within(moodSwitcher).getByRole('button', { name: 'Remix' }));
      });

      expect(musicWindow).toHaveAttribute('data-mood', 'remix');
      expect(
        within(musicWindow).getByRole('heading', { name: 'Em Ơi Lên Phố (Remix)' })
      ).toBeInTheDocument();
      expect(
        within(musicWindow).queryByRole('tab', { name: 'Lyrics' })
      ).not.toBeInTheDocument();
      expect(
        within(musicWindow).getByRole('tab', { name: 'Beat LED' })
      ).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByTestId('audio-visualizer-canvas')).toHaveAttribute(
        'data-variant',
        'full'
      );
      expect(screen.getByTestId('audio-visualizer-canvas')).toHaveAttribute(
        'data-beat-reactive',
        'true'
      );
      expect(screen.getByTestId('open-remix-queue-btn')).toBeInTheDocument();
      expect(screen.queryByTestId('remix-track-list')).not.toBeInTheDocument();

      // Next track cycles strictly within Remix tracks
      await act(async () => {
        fireEvent.click(
          within(musicWindow).getByRole('button', { name: 'Next track' })
        );
      });
      expect(
        within(musicWindow).getByRole('heading', { name: 'Chữ Tình Chữ Yêu (Remix)' })
      ).toBeInTheDocument();

      // Open vertical Up Next playlist via footer trigger -> shows all 10 scrollable tracks
      fireEvent.click(screen.getByTestId('open-remix-queue-btn'));
      expect(
        within(musicWindow).getByRole('tab', { name: /Up Next/i })
      ).toHaveAttribute('aria-selected', 'true');

      const remixQueue = screen.getByTestId('remix-track-list');
      expect(remixQueue).toHaveClass('overflow-y-auto');
      const remixButtons = within(remixQueue).getAllByRole('button');
      expect(remixButtons).toHaveLength(10);

      // Clicking a specific track plays it and automatically returns to Beat LED view
      await act(async () => {
        fireEvent.click(
          within(remixQueue).getByRole('button', { name: /Tình Ka \(Remix\)/i })
        );
      });
      await waitFor(() => {
        expect(
          within(musicWindow).getByRole('heading', { name: 'Tình Ka (Remix)' })
        ).toBeInTheDocument();
        expect(
          within(musicWindow).getByRole('button', { name: 'Pause' })
        ).toBeInTheDocument();
        expect(screen.queryByTestId('remix-track-list')).not.toBeInTheDocument();
        expect(screen.getByTestId('audio-visualizer-canvas')).toHaveAttribute(
          'data-variant',
          'full'
        );
      });

      // Switch back to Chill -> restores Earrings with synced lyrics
      await act(async () => {
        fireEvent.click(within(moodSwitcher).getByRole('button', { name: 'Chill' }));
      });

      expect(musicWindow).toHaveAttribute('data-mood', 'chill');
      expect(
        within(musicWindow).getByRole('heading', { name: 'Earrings' })
      ).toBeInTheDocument();
      expect(
        within(musicWindow).getByRole('tab', { name: 'Lyrics' })
      ).toBeInTheDocument();
    },
    15000
  );
});
