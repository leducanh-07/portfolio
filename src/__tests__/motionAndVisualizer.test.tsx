import React from 'react';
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
import { AudioVisualizerCanvas } from '@/components/audio/AudioVisualizerCanvas';
import { SyncedLyricsPanel } from '@/components/audio/SyncedLyricsPanel';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { SkillKeyboard3D } from '@/components/sections/SkillKeyboard3D';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { AudioProvider, useAudio } from '@/context/AudioContext';
import { LanguageProvider } from '@/context/LanguageContext';

function LyricsTestHarness() {
  const { play, seek } = useAudio();
  return (
    <div>
      <button type="button" onClick={() => void play()}>
        Start
      </button>
      <button type="button" onClick={() => seek(1.1)}>
        Seek 1.1
      </button>
      <button type="button" onClick={() => seek(2.6)}>
        Seek 2.6
      </button>
      <SyncedLyricsPanel />
    </div>
  );
}

describe('Interactive Motion, Infinite Belt, 3D Keyboard & Word Lyrics', () => {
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

  it('MagneticButton renders children and preserves click handling without custom cursor attributes', () => {
    const onClick = vi.fn();
    render(
      <MagneticButton>
        <button type="button" onClick={onClick}>
          Magnetic CTA
        </button>
      </MagneticButton>
    );

    const btn = screen.getByRole('button', { name: 'Magnetic CTA' });
    expect(btn).toBeInTheDocument();
    expect(btn.parentElement).not.toHaveAttribute('data-cursor');

    fireEvent.pointerMove(btn.parentElement!, { clientX: 40, clientY: 20 });
    fireEvent.pointerLeave(btn.parentElement!);
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ProjectsSection renders a non-overlapping continuous infinite belt, supports hover pause, pointer drag, and modal open', () => {
    render(
      <LanguageProvider>
        <ProjectsSection />
      </LanguageProvider>
    );

    const belt = screen.getByTestId('projects-infinite-loop');
    expect(belt).toBeInTheDocument();

    const firstCard = screen.getByText('Aurora Soundstage').closest('article')!;
    const secondCard = screen.getByText('Nocturne Atelier').closest('article')!;
    const thirdCard = screen.getByText('Swarm Choreography').closest('article')!;
    const fourthCard = screen.getByText('Velvet Telemetry').closest('article')!;

    const parseX = (el: HTMLElement) => {
      const match = el.style.transform.match(/translate3d\((-?[\d.]+)px/);
      return match ? Number(match[1]) : Number.NaN;
    };

    expect(parseX(firstCard)).toBe(0);
    expect(parseX(secondCard)).toBe(320);
    expect(parseX(thirdCard)).toBe(640);
    expect(parseX(fourthCard)).toBe(-320);

    fireEvent.mouseEnter(belt);
    fireEvent.mouseLeave(belt);

    fireEvent(
      belt,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      belt,
      new MouseEvent('pointermove', { bubbles: true, clientX: 280 })
    );
    fireEvent(
      belt,
      new MouseEvent('pointerup', { bubbles: true, clientX: 280 })
    );

    expect(parseX(firstCard)).toBe(-120);
    expect(parseX(secondCard)).toBe(200);

    const viewButtons = screen.getAllByRole('button', {
      name: /view case study/i,
    });
    fireEvent.click(viewButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('AudioVisualizerCanvas mounts safely for both strip and full variants and handles null frequency data', () => {
    const { rerender } = render(
      <AudioProvider>
        <AudioVisualizerCanvas />
      </AudioProvider>
    );

    const stripCanvas = screen.getByTestId('audio-visualizer-canvas');
    expect(stripCanvas).toHaveAttribute('data-variant', 'strip');
    expect(stripCanvas).toHaveAttribute('data-style', 'electronic-led');

    rerender(
      <AudioProvider>
        <AudioVisualizerCanvas variant="full" />
      </AudioProvider>
    );

    const fullCanvas = screen.getByTestId('audio-visualizer-canvas');
    expect(fullCanvas).toHaveAttribute('data-variant', 'full');
    expect(fullCanvas).toHaveAttribute('data-style', 'electronic-led');
  });

  it('SyncedLyricsPanel renders fixed scrollable Apple Music container, supports click-to-seek, and reveals words progressively', async () => {
    render(
      <LanguageProvider>
        <AudioProvider>
          <LyricsTestHarness />
        </AudioProvider>
      </LanguageProvider>
    );

    const container = screen.getByLabelText(/Earrings Synced Lyrics/i);
    expect(container).toHaveClass('h-full', 'overflow-y-auto', 'apple-lyrics-mask');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    });
    fireEvent.click(screen.getByRole('button', { name: 'Seek 1.1' }));

    await waitFor(
      () => {
        const lineAtStart = screen.getByTestId('live-lyric-line');
        expect(lineAtStart).toHaveClass('font-lyric');
        expect(lineAtStart).toHaveTextContent('Her love is in your head');

        const wordsAtStart = lineAtStart.querySelectorAll(
          '[data-word-revealed="true"]'
        );
        expect(wordsAtStart.length).toBeGreaterThanOrEqual(1);
        expect(wordsAtStart.length).toBeLessThan(6);
      },
      { timeout: 2000 }
    );

    fireEvent.click(screen.getByRole('button', { name: 'Seek 2.6' }));
    await waitFor(
      () => {
        const activeLine = screen.getByTestId('live-lyric-line');
        const wordsLater = activeLine.querySelectorAll(
          '[data-word-revealed="true"]'
        );
        expect(wordsLater.length).toBe(6);

        const nextLine = container.querySelector('[data-distance="1"]');
        expect(nextLine).toBeInTheDocument();
        expect(nextLine).toHaveAttribute('data-active', 'false');
      },
      { timeout: 2000 }
    );

    // Click another lyric line directly to seek and make it active
    await act(async () => {
      const targetButtons = screen.getAllByRole('button', {
        name: "'Cause you just never had the heart",
      });
      fireEvent.click(targetButtons[0]);
    });
    await waitFor(() => {
      expect(screen.getByTestId('live-lyric-line')).toHaveTextContent(
        "'Cause you just never had the heart"
      );
    });
  });

  it('SkillKeyboard3D activates keys via click and physical keydown while ignoring inputs', () => {
    render(
      <LanguageProvider>
        <div>
          <input aria-label="Other field" />
          <SkillKeyboard3D />
        </div>
      </LanguageProvider>
    );

    const kb = screen.getByTestId('skill-keyboard-3d');
    const tsBtn = within(kb).getByRole('button', { name: /TypeScript/i });
    const framerBtn = within(kb).getByRole('button', { name: /Framer Motion/i });

    fireEvent.click(framerBtn);
    expect(framerBtn).toHaveAttribute('data-selected', 'true');
    expect(within(kb).getByText(/Spring physics/i)).toBeInTheDocument();

    // Real keydown 't' selects TypeScript
    fireEvent.keyDown(window, { key: 't' });
    expect(tsBtn).toHaveAttribute('data-selected', 'true');
    expect(within(kb).getByText(/Strict types/i)).toBeInTheDocument();

    // Typing inside an input does not steal keyboard shortcuts
    const input = screen.getByLabelText('Other field');
    input.focus();
    fireEvent.keyDown(input, { key: 'f' });
    expect(tsBtn).toHaveAttribute('data-selected', 'true');
  });

  it('HeroSection opens and closes DevReceiptModal when clicking Print Dev Receipt', async () => {
    render(
      <LanguageProvider>
        <AudioProvider>
          <HeroSection />
        </AudioProvider>
      </LanguageProvider>
    );

    fireEvent.click(
      screen.getByRole('button', { name: /print dev receipt/i })
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveClass('overflow-y-auto');
    expect(within(dialog).getByText(/DUC ANH \/\/ DEV RECEIPT/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Earrings — Malcolm Todd/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /close receipt/i }));
    await waitFor(
      () => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});
