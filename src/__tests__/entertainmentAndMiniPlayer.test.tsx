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

  it('renders unified Apple Music Liquid Glass window with artwork + vinyl sleeve, synced multi-line lyrics, click-to-seek, and Lyrics/Spectrum tabs', async () => {
    renderEntertainmentWithMiniPlayer(true);

    expect(screen.getByText('03 / Entertainment')).toBeInTheDocument();
    expect(screen.getByTestId('apple-music-window')).toHaveClass('apple-liquid-glass');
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

    // Press Play -> artwork scales up & vinyl spins
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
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
    const seekSlider = screen.getByRole('slider', {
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
    const outroButton = screen.getByRole('button', {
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
    const spectrumTab = screen.getByRole('tab', { name: 'Spectrum' });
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
    const lyricsTab = screen.getByRole('tab', { name: 'Lyrics' });
    fireEvent.click(lyricsTab);

    expect(lyricsTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('audio-visualizer-canvas')).toHaveAttribute(
      'data-variant',
      'strip'
    );
    expect(screen.getByTestId('live-lyric-line')).toHaveTextContent(
      'I hope you like my mixtape'
    );
  });

  it('reveals FloatingMiniPlayer when playing and stage is scrolled out of view, showing title, active lyric, and pause control', async () => {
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

    // Start playing and seek to a synced lyric line
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    });

    const seekSlider = screen.getByRole('slider', {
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
  });
});
