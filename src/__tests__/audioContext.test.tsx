import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AudioProvider, useAudio } from '@/context/AudioContext';
import { TRACKS } from '@/data/entertainment';

function AudioProbe() {
  const {
    currentTrack,
    currentTrackIndex,
    isPlaying,
    isUsingFallback,
    currentTime,
    duration,
    volume,
    isMuted,
    activeLrcIndex,
    activeLyricText,
    play,
    pause,
    seek,
    seekAndPlay,
    nextTrack,
    prevTrack,
    selectTrack,
    setVolume,
    toggleMute,
  } = useAudio();

  return (
    <div>
      <span data-testid="track-id">{currentTrack.id}</span>
      <span data-testid="track-title">{currentTrack.title}</span>
      <span data-testid="track-index">{currentTrackIndex}</span>
      <span data-testid="is-playing">{String(isPlaying)}</span>
      <span data-testid="is-fallback">{String(isUsingFallback)}</span>
      <span data-testid="current-time">{currentTime.toFixed(2)}</span>
      <span data-testid="duration">{duration}</span>
      <span data-testid="volume">{volume}</span>
      <span data-testid="is-muted">{String(isMuted)}</span>
      <span data-testid="active-lrc-index">{activeLrcIndex}</span>
      <span data-testid="active-lyric-text">{activeLyricText}</span>

      <button type="button" onClick={() => void play()}>
        Play
      </button>
      <button type="button" onClick={pause}>
        Pause
      </button>
      <button type="button" onClick={() => seek(18.52)}>
        Seek 18.52
      </button>
      <button type="button" onClick={() => seek(-10)}>
        Seek Negative
      </button>
      <button type="button" onClick={() => seekAndPlay(149.21)}>
        Seek And Play 149.21
      </button>
      <button type="button" onClick={nextTrack}>
        Next
      </button>
      <button type="button" onClick={prevTrack}>
        Prev
      </button>
      <button type="button" onClick={() => selectTrack('earrings', false)}>
        Select Earrings
      </button>
      <button type="button" onClick={() => setVolume(0.35)}>
        Set Volume 0.35
      </button>
      <button type="button" onClick={toggleMute}>
        Toggle Mute
      </button>
    </div>
  );
}

describe('AudioContext', () => {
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

  it('starts on TRACKS[0] (Earrings) with isPlaying === false', () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    expect(screen.getByTestId('track-id')).toHaveTextContent(TRACKS[0].id);
    expect(screen.getByTestId('track-title')).toHaveTextContent('Earrings');
    expect(screen.getByTestId('track-index')).toHaveTextContent('0');
    expect(screen.getByTestId('is-playing')).toHaveTextContent('false');
    expect(screen.getByTestId('duration')).toHaveTextContent('151');
    expect(screen.getByTestId('active-lrc-index')).toHaveTextContent('-1');
    expect(screen.getByTestId('active-lyric-text')).toHaveTextContent('');
  });

  it('play() falls back cleanly in jsdom without throwing and pause() stops playback', async () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('is-playing')).toHaveTextContent('true');
      expect(screen.getByTestId('is-fallback')).toHaveTextContent('true');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByTestId('is-playing')).toHaveTextContent('false');
  });

  it('seek(18.52) updates currentTime and activeLyricText, and clamps negative values', () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Seek 18.52' }));
    expect(screen.getByTestId('current-time')).toHaveTextContent('18.52');
    expect(screen.getByTestId('active-lyric-text')).toHaveTextContent(
      "'Cause you just never had the heart"
    );

    fireEvent.click(screen.getByRole('button', { name: 'Seek Negative' }));
    expect(screen.getByTestId('current-time')).toHaveTextContent('0.00');
  });

  it('seekAndPlay(149.21) seeks to 149.21s, updates activeLyricText, and starts playing', async () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Seek And Play 149.21' }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('is-playing')).toHaveTextContent('true');
    });
    expect(Number(screen.getByTestId('current-time').textContent)).toBeGreaterThanOrEqual(
      149.21
    );
    expect(screen.getByTestId('active-lyric-text')).toHaveTextContent(
      'I hope you like my mixtape'
    );
  });

  it('nextTrack() and prevTrack() wrap cleanly on the single featured track', () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    expect(screen.getByTestId('track-id')).toHaveTextContent(TRACKS[0].id);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByTestId('track-id')).toHaveTextContent(TRACKS[0].id);
    expect(screen.getByTestId('track-index')).toHaveTextContent('0');

    fireEvent.click(screen.getByRole('button', { name: 'Prev' }));
    expect(screen.getByTestId('track-id')).toHaveTextContent(TRACKS[0].id);

    fireEvent.click(screen.getByRole('button', { name: 'Select Earrings' }));
    expect(screen.getByTestId('track-id')).toHaveTextContent('earrings');
  });

  it('setVolume and toggleMute update volume and muted state', () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    expect(screen.getByTestId('volume')).toHaveTextContent('0.8');
    expect(screen.getByTestId('is-muted')).toHaveTextContent('false');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Mute' }));
    expect(screen.getByTestId('is-muted')).toHaveTextContent('true');

    fireEvent.click(screen.getByRole('button', { name: 'Set Volume 0.35' }));
    expect(screen.getByTestId('volume')).toHaveTextContent('0.35');
    expect(screen.getByTestId('is-muted')).toHaveTextContent('false');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Mute' }));
    expect(screen.getByTestId('is-muted')).toHaveTextContent('true');
  });

  it('throws a clear error when useAudio is called outside AudioProvider', () => {
    expect(() => render(<AudioProbe />)).toThrow(
      'useAudio must be used within an AudioProvider'
    );
  });

  it('ignores stale audio.play() AbortError rejection during rapid track switching', async () => {
    let rejectFirstPlay!: (reason?: unknown) => void;
    const firstPlayPromise = new Promise<void>((_, reject) => {
      rejectFirstPlay = reject;
    });

    vi.spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementationOnce(() => firstPlayPromise)
      .mockResolvedValue(undefined);

    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Play' }));
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
      fireEvent.click(screen.getByRole('button', { name: 'Prev' }));
      await Promise.resolve();
    });

    expect(screen.getByTestId('track-id')).toHaveTextContent('earrings');
    expect(screen.getByTestId('is-playing')).toHaveTextContent('true');
    expect(screen.getByTestId('is-fallback')).toHaveTextContent('false');

    await act(async () => {
      rejectFirstPlay(new DOMException('Aborted', 'AbortError'));
      await Promise.resolve();
    });

    expect(screen.getByTestId('is-playing')).toHaveTextContent('true');
    expect(screen.getByTestId('track-id')).toHaveTextContent('earrings');
    expect(screen.getByTestId('is-fallback')).toHaveTextContent('false');
  });

  it('ignores late audio.play() AbortError rejection when pause() is called while play() is pending', async () => {
    let rejectPendingPlay!: (reason?: unknown) => void;
    const pendingPlayPromise = new Promise<void>((_, reject) => {
      rejectPendingPlay = reject;
    });

    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockImplementationOnce(
      () => pendingPlayPromise
    );

    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByTestId('is-playing')).toHaveTextContent('true');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByTestId('is-playing')).toHaveTextContent('false');

    await act(async () => {
      rejectPendingPlay(new DOMException('Aborted', 'AbortError'));
      await Promise.resolve();
    });

    expect(screen.getByTestId('is-playing')).toHaveTextContent('false');
    expect(screen.getByTestId('is-fallback')).toHaveTextContent('false');
  });
});
