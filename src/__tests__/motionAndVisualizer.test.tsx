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
import { Navbar } from '@/components/layout/Navbar';
import { AboutSection } from '@/components/sections/AboutSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { LabSection } from '@/components/sections/LabSection';
import { OpeningPortalStage } from '@/components/sections/OpeningPortalStage';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { SkillKeyboard3D } from '@/components/sections/SkillKeyboard3D';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { MagneticButton } from '@/components/ui/MagneticButton';
import {
  BlurSlideText,
  EditorialHeading,
  ScrambleEyebrow,
  ScrollLitText,
} from '@/components/ui/TextRevealPrimitives';
import { AudioProvider, useAudio } from '@/context/AudioContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import {
  useContinuous3DStream,
  wrapIndex,
  wrapOffset,
} from '@/hooks/useContinuous3DStream';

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

function StreamTestHarness({
  itemCount = 4,
  speed = 0.5,
  reducedMotion = false,
  onFrameSpy,
}: {
  itemCount?: number;
  speed?: number;
  reducedMotion?: boolean;
  onFrameSpy: (phase: number, activeIndex: number) => void;
}) {
  const { activeIndex, focusTo, stepBy, resetPhase, stageHandlers } =
    useContinuous3DStream({
      itemCount,
      initialIndex: 0,
      speed,
      reducedMotion,
      dragSensitivity: 200,
      onFrame: onFrameSpy,
    });

  return (
    <div>
      <div data-testid="stream-stage" {...stageHandlers} />
      <span data-testid="stream-active">{activeIndex}</span>
      <button type="button" onClick={() => focusTo(2)}>
        Focus 2
      </button>
      <button type="button" onClick={() => stepBy(1)}>
        Step +1
      </button>
      <button type="button" onClick={() => resetPhase(0)}>
        Reset 0
      </button>
    </div>
  );
}

describe('Interactive Motion, 3D Showcases, 3D Keyboard & Word Lyrics', () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new Error('NotAllowedError in jsdom')
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    document.documentElement.lang = 'en';
    window.sessionStorage.clear();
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

  it('wrapIndex, wrapOffset, and useContinuous3DStream drive continuous rAF drift, hover brake, focus glide, and pointer scrub', () => {
    expect(wrapIndex(0, 4)).toBe(0);
    expect(wrapIndex(4, 4)).toBe(0);
    expect(wrapIndex(-1, 4)).toBe(3);
    expect(wrapIndex(2.6, 4)).toBe(3);
    expect(wrapIndex(3, 0)).toBe(0);

    expect(wrapOffset(0, 0, 4)).toBe(0);
    expect(wrapOffset(1, 0, 4)).toBe(1);
    expect(wrapOffset(2, 0, 4)).toBe(-2);
    expect(wrapOffset(3, 0, 4)).toBe(-1);
    expect(wrapOffset(4, 0, 5)).toBe(-1);
    expect(wrapOffset(0, 3.8, 4)).toBeCloseTo(0.2, 5);
    expect(wrapOffset(0, 0, 0)).toBe(0);

    vi.useFakeTimers();
    const frames: Array<{ phase: number; activeIndex: number }> = [];
    const onFrameSpy = (phase: number, activeIndex: number) => {
      frames.push({ phase, activeIndex });
    };

    render(<StreamTestHarness itemCount={4} speed={1.2} onFrameSpy={onFrameSpy} />);

    // Initial frame called synchronously on mount
    expect(frames.length).toBeGreaterThanOrEqual(1);
    expect(frames[0]?.phase).toBe(0);
    expect(screen.getByTestId('stream-active')).toHaveTextContent('0');

    // Continuous rAF drift advances phase forward
    act(() => {
      vi.advanceTimersByTime(650);
    });
    const phaseAfterDrift = frames[frames.length - 1]!.phase;
    expect(phaseAfterDrift).toBeGreaterThan(0.2);

    // Hover brake decelerates velocity to 0 and freezes phase
    const stage = screen.getByTestId('stream-stage');
    fireEvent.mouseEnter(stage);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    const phaseWhileHoveredA = frames[frames.length - 1]!.phase;
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const phaseWhileHoveredB = frames[frames.length - 1]!.phase;
    expect(Math.abs(phaseWhileHoveredB - phaseWhileHoveredA)).toBeLessThan(0.01);

    // Mouse leave accelerates smoothly back into drift
    fireEvent.mouseLeave(stage);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(frames[frames.length - 1]!.phase).toBeGreaterThan(
      phaseWhileHoveredB + 0.05
    );

    // focusTo updates activeIndex immediately and glides phase to target 2
    fireEvent.click(screen.getByRole('button', { name: 'Focus 2' }));
    expect(screen.getByTestId('stream-active')).toHaveTextContent('2');
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(wrapIndex(frames[frames.length - 1]!.phase, 4)).toBe(2);

    // stepBy advances activeIndex and glides phase
    fireEvent.click(screen.getByRole('button', { name: 'Step +1' }));
    expect(screen.getByTestId('stream-active')).toHaveTextContent('3');
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(wrapIndex(frames[frames.length - 1]!.phase, 4)).toBe(3);

    // Pointer drag scrub moves phase continuously; pointercancel never steps
    const phaseBeforeScrub = frames[frames.length - 1]!.phase;
    fireEvent(
      stage,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      stage,
      new MouseEvent('pointermove', { bubbles: true, clientX: 250 })
    );
    expect(frames[frames.length - 1]!.phase).toBeGreaterThan(phaseBeforeScrub);
    fireEvent(
      stage,
      new MouseEvent('pointerup', { bubbles: true, clientX: 250 })
    );

    const activeBeforeCancel = screen.getByTestId('stream-active').textContent;
    fireEvent(
      stage,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 300 })
    );
    fireEvent(
      stage,
      new MouseEvent('pointercancel', { bubbles: true, clientX: 100 })
    );
    expect(screen.getByTestId('stream-active').textContent).toBe(
      activeBeforeCancel
    );

    // resetPhase returns cleanly to 0
    fireEvent.click(screen.getByRole('button', { name: 'Reset 0' }));
    expect(screen.getByTestId('stream-active')).toHaveTextContent('0');
    expect(frames[frames.length - 1]!.phase).toBe(0);
  });

  it('OpeningPortalStage renders 3D orbital rings, depth monolith, #hero cue, and fine-pointer 3D parallax', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: query.includes('pointer: fine'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    try {
      render(
        <LanguageProvider>
          <AudioProvider>
            <OpeningPortalStage />
          </AudioProvider>
        </LanguageProvider>
      );

      const portalSection = screen.getByRole('region', {
        name: '3D Orbital Entrance Portal',
      });
      expect(portalSection).toHaveAttribute('id', 'top');

      const rig = screen.getByTestId('portal-rig');
      expect(rig).toHaveClass('stage-3d-deep');
      expect(portalSection.querySelector('.portal-ring-a')).toBeInTheDocument();
      expect(portalSection.querySelector('.portal-ring-b')).toBeInTheDocument();
      expect(portalSection.querySelector('.portal-ring-c')).toBeInTheDocument();
      expect(
        portalSection.querySelector('.portal-perspective-grid')
      ).toBeInTheDocument();

      const parallaxEl = rig.firstElementChild as HTMLElement;
      expect(parallaxEl.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
      expect(parallaxEl.style.transition).not.toBe('none');

      // Mock bounding rect for pointer parallax calculation
      vi.spyOn(portalSection, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 1000,
        height: 800,
        right: 1000,
        bottom: 800,
        toJSON: () => ({}),
      });

      fireEvent(
        portalSection,
        new MouseEvent('pointermove', { bubbles: true, clientX: 900, clientY: 160 })
      );
      expect(parallaxEl.style.transform).toContain('rotateX(3.00deg)');
      expect(parallaxEl.style.transform).toContain('rotateY(5.60deg)');

      fireEvent.pointerLeave(portalSection);
      expect(parallaxEl.style.transform).toBe('rotateX(0deg) rotateY(0deg)');

      expect(screen.getByTestId('portal-scroll-cue')).toHaveAttribute(
        'href',
        '#hero'
      );
      expect(screen.getByTestId('portal-audio-trigger')).toBeInTheDocument();
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: originalMatchMedia,
      });
    }
  });

  it('ProjectsSection renders continuous 3D Coverflow without nav bars, supports hover brake, pointer scrub, flanking click, Arrow keys, Flip 3D, and modal', () => {
    vi.useFakeTimers();

    render(
      <LanguageProvider>
        <ProjectsSection />
      </LanguageProvider>
    );

    const stage = screen.getByTestId('projects-coverflow-stage');
    expect(stage).toHaveClass('stage-3d-deep', 'touch-pan-y');

    // Removed nav bars & status pills
    expect(screen.queryByText(/Auto-Play|Paused/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Previous project|Next project/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Project focus dial' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Drag, click side cards, or use arrow keys/i)
    ).not.toBeInTheDocument();

    const firstCard = screen.getByText('Aurora Soundstage').closest('article')!;
    const secondCard = screen.getByText('Nocturne Atelier').closest('article')!;
    const thirdCard = screen.getByText('Swarm Choreography').closest('article')!;
    const fourthCard = screen.getByText('Velvet Telemetry').closest('article')!;

    // Center vs flanking continuous Coverflow depth transforms
    expect(firstCard).toHaveAttribute('data-coverflow-offset', '0');
    expect(firstCard.style.transform).toContain('rotateY(0deg)');
    expect(firstCard.style.zIndex).toBe('30');

    expect(secondCard).toHaveAttribute('data-coverflow-offset', '1');
    expect(secondCard.style.transform).toContain('rotateY(-30deg)');
    expect(secondCard.style.zIndex).toBe('20');

    expect(fourthCard).toHaveAttribute('data-coverflow-offset', '-1');
    expect(fourthCard.style.transform).toContain('rotateY(30deg)');
    expect(fourthCard.style.zIndex).toBe('20');

    expect(thirdCard).toHaveAttribute('data-coverflow-offset', '-2');
    expect(thirdCard.style.transform).toContain('rotateY(48deg)');
    expect(thirdCard.style.zIndex).toBe('10');

    // Hover brake freezes continuous rAF stream once deceleration settles
    fireEvent.mouseEnter(stage);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const frozenTransform = firstCard.style.transform;
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(firstCard.style.transform).toBe(frozenTransform);
    fireEvent.mouseLeave(stage);

    // Pointer drag scrub (pointerdown -> pointermove -> pointerup)
    fireEvent(
      stage,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      stage,
      new MouseEvent('pointermove', { bubbles: true, clientX: 160 })
    );
    expect(secondCard).toHaveAttribute('data-coverflow-offset', '0');
    fireEvent(
      stage,
      new MouseEvent('pointerup', { bubbles: true, clientX: 160 })
    );
    // Flush drag-reset timer before next user click
    act(() => {
      vi.advanceTimersByTime(20);
    });

    // Clicking a flanking card calls focusTo and glides Swarm Choreography to center (hover holds it centered)
    fireEvent.mouseEnter(stage);
    fireEvent.click(thirdCard);
    expect(within(thirdCard).getByTestId('flip-3d-button')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(thirdCard).toHaveAttribute('data-coverflow-offset', '0');
    expect(thirdCard.style.transform).toContain('rotateY(0deg)');

    // Keyboard ArrowRight / ArrowLeft
    fireEvent.keyDown(stage, { key: 'ArrowRight' });
    expect(within(fourthCard).getByTestId('flip-3d-button')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(fourthCard).toHaveAttribute('data-coverflow-offset', '0');

    fireEvent.keyDown(stage, { key: 'ArrowLeft' });
    expect(within(thirdCard).getByTestId('flip-3d-button')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(thirdCard).toHaveAttribute('data-coverflow-offset', '0');

    // Flip 3D (rotateY(180deg)) and Front View reset
    const flipButton = within(thirdCard).getByTestId('flip-3d-button');
    const flipContainer = thirdCard.firstElementChild as HTMLElement;
    expect(flipContainer.style.transform).toBe('rotateY(0deg)');

    fireEvent.click(flipButton);
    expect(flipContainer.style.transform).toBe('rotateY(180deg)');
    expect(within(thirdCard).getByText('The Challenge')).toBeInTheDocument();

    fireEvent.click(within(thirdCard).getByRole('button', { name: /front view/i }));
    expect(flipContainer.style.transform).toBe('rotateY(0deg)');

    // Case study modal opens from center card and closes on Escape
    fireEvent.click(
      within(thirdCard).getByRole('button', { name: /view case study/i })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
  });

  it('ServicesSection orbits continuous 3D prism faces without nav bars, pauses on hover, and responds to rail clicks, drag, and arrow keys', () => {
    vi.useFakeTimers();

    render(
      <LanguageProvider>
        <ServicesSection />
      </LanguageProvider>
    );

    const stage = screen.getByTestId('services-prism-stage');
    const rail = screen.getByTestId('services-pillars-rail');

    expect(stage).toHaveClass('stage-3d-deep', 'touch-pan-y');

    // Removed nav bars & status pills
    expect(screen.queryByTestId('services-orbit-status')).not.toBeInTheDocument();
    expect(screen.queryByText(/Auto-Orbit|Paused/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: /Previous capability|Next capability/i,
      })
    ).not.toBeInTheDocument();

    const prismCards = Array.from(stage.querySelectorAll('article'));
    expect(prismCards).toHaveLength(4);
    expect(prismCards[0]).toHaveAttribute('aria-hidden', 'false');
    expect(prismCards[0].style.transform).toContain('rotateY(0deg)');
    expect(prismCards[1]).toHaveAttribute('aria-hidden', 'true');
    expect(prismCards[1].style.transform).toContain('rotateY(44deg)');

    // Hover brake pauses continuous orbit
    fireEvent.mouseEnter(stage);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const frozenTransform = prismCards[0].style.transform;
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(prismCards[0].style.transform).toBe(frozenTransform);
    fireEvent.mouseLeave(stage);

    // Rail hover + click rotates prism face 03 to front and holds it centered
    const audioPillarBtn = within(rail).getByRole('button', {
      name: /Interactive Web Audio & DSP/i,
    });
    fireEvent.mouseEnter(rail);
    fireEvent.click(audioPillarBtn);
    expect(audioPillarBtn).toHaveAttribute('aria-pressed', 'true');
    expect(prismCards[2]).toHaveAttribute('aria-hidden', 'false');
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(prismCards[2].style.transform).toContain('rotateY(0deg)');
    fireEvent.mouseLeave(rail);

    // Swipe left advances to 04
    fireEvent(
      stage,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      stage,
      new MouseEvent('pointerup', { bubbles: true, clientX: 300 })
    );
    expect(prismCards[3]).toHaveAttribute('aria-hidden', 'false');

    // Keyboard ArrowRight / ArrowLeft
    fireEvent.keyDown(stage, { key: 'ArrowRight' });
    expect(prismCards[0]).toHaveAttribute('aria-hidden', 'false');
    fireEvent.keyDown(stage, { key: 'ArrowLeft' });
    expect(prismCards[3]).toHaveAttribute('aria-hidden', 'false');
  });

  it('LabSection fans 5 poker-hand cards continuously without nav bars, pops on hover, and syncs lab-readout-console via click, drag, and arrows', () => {
    vi.useFakeTimers();

    render(
      <LanguageProvider>
        <LabSection />
      </LanguageProvider>
    );

    const deck = screen.getByTestId('lab-poker-deck');
    const consoleEl = screen.getByTestId('lab-readout-console');

    expect(deck).toHaveClass('stage-3d-deep', 'touch-pan-y');

    // Removed nav bars & status pills
    expect(screen.queryByTestId('lab-spotlight-status')).not.toBeInTheDocument();
    expect(screen.queryByText(/Auto-Spotlight|Paused/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: /Previous experiment|Next experiment/i,
      })
    ).not.toBeInTheDocument();

    const cards = within(deck).getAllByRole('button');
    expect(cards).toHaveLength(5);

    // Default active card is index 2
    expect(cards[2]).toHaveAttribute('aria-pressed', 'true');
    expect(cards[2].style.zIndex).toBe('40');
    expect(cards[2].style.transform).toContain('translate3d(0px, -18px, 104px)');
    expect(cards[0].style.transform).toContain('rotateZ(-17deg)');
    expect(within(consoleEl).getByText('Dual-Engine LRC & Synth')).toBeInTheDocument();

    // Hovering a card brakes stream & pops it forward in Z-space
    fireEvent.mouseEnter(cards[2]);
    expect(cards[2].style.zIndex).toBe('45');
    expect(cards[2].style.transform).toContain('translate3d(0px, -24px, 136px)');
    fireEvent.mouseLeave(deck);
    expect(cards[2].style.zIndex).toBe('40');

    // Click card 01
    fireEvent.click(within(deck).getByTestId('lab-card-editorial-wireframe-grid'));
    expect(cards[0]).toHaveAttribute('aria-pressed', 'true');
    expect(within(consoleEl).getByText('Editorial Wireframe Grid')).toBeInTheDocument();
    expect(within(consoleEl).getByText('LCP < 0.8s')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(900);
    });

    // Pointer drag scrub moves cards along arc
    const firstBeforeDrag = cards[0].style.transform;
    fireEvent(
      deck,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      deck,
      new MouseEvent('pointermove', { bubbles: true, clientX: 290 })
    );
    expect(cards[0].style.transform).not.toBe(firstBeforeDrag);
    fireEvent(
      deck,
      new MouseEvent('pointerup', { bubbles: true, clientX: 290 })
    );

    // Keyboard ArrowRight / ArrowLeft
    const activeBeforeArrow = cards.findIndex(
      (c) => c.getAttribute('aria-pressed') === 'true'
    );
    fireEvent.keyDown(deck, { key: 'ArrowRight' });
    expect(cards[(activeBeforeArrow + 1) % 5]).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.keyDown(deck, { key: 'ArrowLeft' });
    expect(cards[activeBeforeArrow]).toHaveAttribute('aria-pressed', 'true');
  });

  it('TestimonialsSection renders continuous 3D perspective ribbon with marquee-edge-mask, hover brake, drag scrub, flanking click, and Arrow keys', () => {
    vi.useFakeTimers();

    render(
      <LanguageProvider>
        <TestimonialsSection />
      </LanguageProvider>
    );

    const deck = screen.getByTestId('testimonials-deck');
    expect(deck).toHaveClass('stage-3d-deep', 'touch-pan-y');
    expect(deck.parentElement).toHaveClass('marquee-edge-mask');

    // Removed nav bars & status pills
    expect(screen.queryByText(/Auto-Cycle|Paused/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: /Previous testimonial|Next testimonial/i,
      })
    ).not.toBeInTheDocument();

    const cards = Array.from(deck.querySelectorAll('article'));
    expect(cards).toHaveLength(4);
    expect(cards[0]).toHaveAttribute('aria-hidden', 'false');
    expect(cards[0].style.transform).toBe(
      'translate3d(0px, 0px, 40px) rotateY(0deg) scale(1)'
    );
    expect(cards[1]).toHaveAttribute('aria-hidden', 'true');
    expect(cards[1].style.transform).toContain('rotateY(-22deg)');

    // Hover brake freezes ribbon stream
    fireEvent.mouseEnter(deck);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const frozenTransform = cards[0].style.transform;
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(cards[0].style.transform).toBe(frozenTransform);
    fireEvent.mouseLeave(deck);

    // Swipe left -> advances to card 2
    fireEvent(
      deck,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      deck,
      new MouseEvent('pointerup', { bubbles: true, clientX: 300 })
    );
    expect(cards[1]).toHaveAttribute('aria-hidden', 'false');

    // Flush drag-reset timer before clicking flanking card
    act(() => {
      vi.advanceTimersByTime(20);
    });

    // Clicking a flanking card focuses it cleanly
    fireEvent.click(cards[3]);
    expect(cards[3]).toHaveAttribute('aria-hidden', 'false');

    // Keyboard ArrowRight / ArrowLeft
    fireEvent.keyDown(deck, { key: 'ArrowRight' });
    expect(cards[0]).toHaveAttribute('aria-hidden', 'false');
    fireEvent.keyDown(deck, { key: 'ArrowLeft' });
    expect(cards[3]).toHaveAttribute('aria-hidden', 'false');
  });

  it('respects prefers-reduced-motion: reduce across OpeningPortalStage, Hero Impact Strip, and all 4 3D showcases', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    try {
      render(
        <LanguageProvider>
          <AudioProvider>
            <OpeningPortalStage />
            <HeroSection />
            <ProjectsSection />
            <ServicesSection />
            <LabSection />
            <TestimonialsSection />
          </AudioProvider>
        </LanguageProvider>
      );

      // Zero Auto-* / Paused status pills
      expect(
        screen.queryByText(/Auto-Play|Auto-Orbit|Auto-Spotlight|Auto-Cycle|Paused/i)
      ).not.toBeInTheDocument();

      // OpeningPortalStage disables parallax transition & pointer tilt
      const portalSection = screen.getByRole('region', {
        name: '3D Orbital Entrance Portal',
      });
      const portalRig = screen.getByTestId('portal-rig');
      const parallaxEl = portalRig.firstElementChild as HTMLElement;
      expect(parallaxEl.style.transition).toBe('none');
      fireEvent.pointerMove(portalSection, { clientX: 900, clientY: 160 });
      expect(parallaxEl.style.transform).toBe('rotateX(0deg) rotateY(0deg)');

      // Hero Impact Strip keeps final metric values without resetting to 0
      const strip = screen.getByTestId('hero-impact-strip');
      expect(within(strip).getByText('24+')).toBeInTheDocument();
      expect(within(strip).getByText('60fps')).toBeInTheDocument();

      // Projects Coverflow flattens rotations & blur while allowing ArrowRight navigation
      const projectsStage = screen.getByTestId('projects-coverflow-stage');
      const nocturneCard = screen.getByText('Nocturne Atelier').closest('article')!;
      expect(nocturneCard.style.transform).toContain('rotateY(0deg)');
      expect(nocturneCard.style.filter).toBe('blur(0px)');
      expect(nocturneCard.style.transition).toBe('none');
      fireEvent.keyDown(projectsStage, { key: 'ArrowRight' });
      expect(nocturneCard).toHaveAttribute('data-coverflow-offset', '0');

      // Services Prism hides back faces cleanly and supports ArrowRight
      const serviceStage = screen.getByTestId('services-prism-stage');
      const serviceCards = Array.from(serviceStage.querySelectorAll('article'));
      expect(serviceCards[1].style.opacity).toBe('0');
      expect(serviceCards[0].style.transition).toBe('none');
      fireEvent.keyDown(serviceStage, { key: 'ArrowRight' });
      expect(serviceCards[1]).toHaveAttribute('aria-hidden', 'false');

      // Lab Deck flattens 3D tilt while allowing ArrowRight
      const labDeck = screen.getByTestId('lab-poker-deck');
      const labCards = within(labDeck).getAllByRole('button');
      expect(labCards[2].style.transform).toContain('rotateZ(0deg) rotateY(0deg)');
      expect(labCards[2].style.transition).toBe('none');
      fireEvent.keyDown(labDeck, { key: 'ArrowRight' });
      expect(labCards[3]).toHaveAttribute('aria-pressed', 'true');

      // Testimonials Ribbon flattens flanking opacity & transition: none while allowing ArrowRight
      const testiDeck = screen.getByTestId('testimonials-deck');
      const testiCards = Array.from(testiDeck.querySelectorAll('article'));
      expect(testiCards[0].style.transition).toBe('none');
      expect(testiCards[1].style.opacity).toBe('0');
      fireEvent.keyDown(testiDeck, { key: 'ArrowRight' });
      expect(testiCards[1]).toHaveAttribute('aria-hidden', 'false');
      expect(testiCards[0].style.transform).not.toContain('rotateY(-22deg)');
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: originalMatchMedia,
      });
    }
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

  it('HeroSection renders Lanyard card and opens/closes DevReceiptModal when clicking Print Dev Receipt', async () => {
    render(
      <LanguageProvider>
        <AudioProvider>
          <HeroSection />
        </AudioProvider>
      </LanguageProvider>
    );

    expect(screen.getByTestId('lanyard-card')).toBeInTheDocument();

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

  it('LabSection regression (Bug 1): swiping on deck background does not swallow subsequent card activation', async () => {
    render(
      <LanguageProvider>
        <LabSection />
      </LanguageProvider>
    );

    const deck = screen.getByTestId('lab-poker-deck');
    const cards = within(deck).getAllByRole('button');
    expect(cards[2]).toHaveAttribute('aria-pressed', 'true');

    // Swipe on deck stage background (not on a card button)
    fireEvent(deck, new MouseEvent('pointerdown', { bubbles: true, clientX: 400 }));
    fireEvent(deck, new MouseEvent('pointerup', { bubbles: true, clientX: 300 }));
    expect(cards[3]).toHaveAttribute('aria-pressed', 'true');

    // Allow trailing-click suppression macrotask to settle, then click card 0
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const firstCard = within(deck).getByTestId('lab-card-editorial-wireframe-grid');
    fireEvent.click(firstCard);
    expect(firstCard).toHaveAttribute('aria-pressed', 'true');
  });

  it('3D Showcases regression (Bug 2): pointercancel never advances slides in ProjectsSection, ServicesSection, LabSection, or TestimonialsSection', () => {
    render(
      <LanguageProvider>
        <ProjectsSection />
        <ServicesSection />
        <LabSection />
        <TestimonialsSection />
      </LanguageProvider>
    );

    // ProjectsSection
    const projectsStage = screen.getByTestId('projects-coverflow-stage');
    const firstProject = screen.getByText('Aurora Soundstage').closest('article')!;
    fireEvent(projectsStage, new MouseEvent('pointerdown', { bubbles: true, clientX: 300 }));
    fireEvent(projectsStage, new MouseEvent('pointercancel', { bubbles: true, clientX: 0 }));
    expect(firstProject).toHaveAttribute('data-coverflow-offset', '0');

    // ServicesSection
    const servicesStage = screen.getByTestId('services-prism-stage');
    const serviceCards = Array.from(servicesStage.querySelectorAll('article'));
    fireEvent(servicesStage, new MouseEvent('pointerdown', { bubbles: true, clientX: 300 }));
    fireEvent(servicesStage, new MouseEvent('pointercancel', { bubbles: true, clientX: 0 }));
    expect(serviceCards[0]).toHaveAttribute('aria-hidden', 'false');

    // LabSection
    const labDeck = screen.getByTestId('lab-poker-deck');
    const labCards = within(labDeck).getAllByRole('button');
    fireEvent(labDeck, new MouseEvent('pointerdown', { bubbles: true, clientX: 300 }));
    fireEvent(labDeck, new MouseEvent('pointercancel', { bubbles: true, clientX: 0 }));
    expect(labCards[2]).toHaveAttribute('aria-pressed', 'true');

    // TestimonialsSection
    const testiDeck = screen.getByTestId('testimonials-deck');
    const testiCards = Array.from(testiDeck.querySelectorAll('article'));
    fireEvent(testiDeck, new MouseEvent('pointerdown', { bubbles: true, clientX: 300 }));
    fireEvent(testiDeck, new MouseEvent('pointercancel', { bubbles: true, clientX: 0 }));
    expect(testiCards[0]).toHaveAttribute('aria-hidden', 'false');
  });

  it('ServicesSection & LabSection regression (Bug 3): single-batch pointerdown + pointerup swipe advances cleanly', () => {
    render(
      <LanguageProvider>
        <ServicesSection />
        <LabSection />
      </LanguageProvider>
    );

    const servicesStage = screen.getByTestId('services-prism-stage');
    const serviceCards = Array.from(servicesStage.querySelectorAll('article'));
    act(() => {
      servicesStage.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 400 }));
      servicesStage.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientX: 340 }));
    });
    expect(serviceCards[1]).toHaveAttribute('aria-hidden', 'false');

    const labDeck = screen.getByTestId('lab-poker-deck');
    const labCards = within(labDeck).getAllByRole('button');
    act(() => {
      labDeck.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 400 }));
      labDeck.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientX: 320 }));
    });
    expect(labCards[3]).toHaveAttribute('aria-pressed', 'true');
  });

  it('ProjectsSection regression (Bug 4): swiping right starting on a flanking card keeps swiped-to card centered across trailing click', () => {
    vi.useFakeTimers();

    render(
      <LanguageProvider>
        <ProjectsSection />
      </LanguageProvider>
    );

    const secondCard = screen.getByText('Nocturne Atelier').closest('article')!;
    const fourthCard = screen.getByText('Velvet Telemetry').closest('article')!;

    fireEvent(secondCard, new MouseEvent('pointerdown', { bubbles: true, clientX: 200 }));
    fireEvent(secondCard, new MouseEvent('pointerup', { bubbles: true, clientX: 300 }));
    // Trailing click on secondCard must not steal focus away from fourthCard
    fireEvent.click(secondCard);

    expect(within(fourthCard).getByTestId('flip-3d-button')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(fourthCard).toHaveAttribute('data-coverflow-offset', '0');
  });

  it('ProjectsSection & LabSection regression (Bug 5): continuous useContinuous3DStream rAF drift + hover brake + focusTo/ArrowRight glide without setInterval', () => {
    vi.useFakeTimers();
    const setIntervalSpy = vi.spyOn(window, 'setInterval');

    render(
      <LanguageProvider>
        <ProjectsSection />
        <LabSection />
      </LanguageProvider>
    );

    // Continuous 3D streams do not rely on discrete setInterval timers
    expect(setIntervalSpy).not.toHaveBeenCalled();

    const projectsStage = screen.getByTestId('projects-coverflow-stage');
    const firstProject = screen.getByText('Aurora Soundstage').closest('article')!;
    const secondProject = screen.getByText('Nocturne Atelier').closest('article')!;

    const labDeck = screen.getByTestId('lab-poker-deck');
    const labCards = within(labDeck).getAllByRole('button');

    const initialProjectTransform = firstProject.style.transform;
    const initialLabTransform = labCards[2].style.transform;

    // Continuous rAF drift advances transforms smoothly from initial frame
    act(() => {
      vi.advanceTimersByTime(650);
    });
    expect(firstProject.style.transform).not.toBe(initialProjectTransform);
    expect(labCards[2].style.transform).not.toBe(initialLabTransform);

    // Hover brake freezes transforms once deceleration completes
    fireEvent.mouseEnter(projectsStage);
    fireEvent.mouseEnter(labDeck);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const brakedProjectTransform = firstProject.style.transform;
    const brakedLabTransform = labCards[2].style.transform;
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(firstProject.style.transform).toBe(brakedProjectTransform);
    expect(labCards[2].style.transform).toBe(brakedLabTransform);

    // ArrowRight / focusTo glide cleanly to the next item
    fireEvent.keyDown(projectsStage, { key: 'ArrowRight' });
    fireEvent.keyDown(labDeck, { key: 'ArrowRight' });
    expect(within(secondProject).getByTestId('flip-3d-button')).toBeInTheDocument();
    expect(labCards[3]).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(secondProject).toHaveAttribute('data-coverflow-offset', '0');
    expect(secondProject.style.transform).toContain('rotateY(0deg)');
    expect(labCards[3].style.transform).toContain('translate3d(0px, -18px, 104px)');
  });

  it('ProjectsSection regression (Bug 6): Flip 3D focuses center card against residual drag inertia and Front View resumes continuous stream', () => {
    vi.useFakeTimers();

    render(
      <LanguageProvider>
        <ProjectsSection />
      </LanguageProvider>
    );

    const stage = screen.getByTestId('projects-coverflow-stage');
    const auroraCard = screen.getByText('Aurora Soundstage').closest('article')!;
    const flipContainer = auroraCard.firstElementChild as HTMLElement;

    // Drag -108px (< 0.5 item threshold) leaving positive flick inertia on phaseRef
    fireEvent(
      stage,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 400 })
    );
    fireEvent(
      stage,
      new MouseEvent('pointermove', { bubbles: true, clientX: 292 })
    );
    fireEvent(
      stage,
      new MouseEvent('pointerup', { bubbles: true, clientX: 292 })
    );

    // Click Flip 3D -> calls focusTo(0) and holds Aurora Soundstage centered + flipped
    const flipBtn = within(auroraCard).getByTestId('flip-3d-button');
    fireEvent.click(flipBtn);

    // Advance 60 rAF frames (~960ms)
    act(() => {
      vi.advanceTimersByTime(960);
    });

    expect(auroraCard).toHaveAttribute('data-coverflow-offset', '0');
    expect(auroraCard.style.transform).toContain('rotateY(0deg)');
    expect(flipContainer.style.transform).toBe('rotateY(180deg)');
    expect(within(auroraCard).getByText('The Challenge')).toBeInTheDocument();

    // Clicking Front View un-flips and allows continuous rAF stream to resume drifting
    fireEvent.click(within(auroraCard).getByRole('button', { name: /front view/i }));
    expect(flipContainer.style.transform).toBe('rotateY(0deg)');
    const transformAtUnflip = auroraCard.style.transform;

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(auroraCard.style.transform).not.toBe(transformAtUnflip);
  });

  describe('Kinetic Typography System Primitives & Section Integrations', () => {
    it('ScrambleEyebrow renders exact initial text, decodes bidirectionally via IntersectionObserver, updates EN/VI immediately, and respects prefers-reduced-motion', () => {
      vi.useFakeTimers();

      const originalIO = window.IntersectionObserver;
      const originalMatchMedia = window.matchMedia;
      let observerCallback: IntersectionObserverCallback | null = null;
      let observedTarget: Element | null = null;

      class MockViewportObserver implements IntersectionObserver {
        readonly root: Element | Document | null = null;
        readonly rootMargin = '0px';
        readonly thresholds: ReadonlyArray<number> = [0.15];

        constructor(cb: IntersectionObserverCallback) {
          observerCallback = cb;
        }

        observe(target: Element) {
          observedTarget = target;
        }
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      }

      Object.defineProperty(window, 'IntersectionObserver', {
        writable: true,
        configurable: true,
        value: MockViewportObserver,
      });

      try {
        const enText = '01 / Selected Work';
        const viText = '01 / Dự án Chọn lọc';
        const { rerender } = render(<ScrambleEyebrow text={enText} />);

        // Exact initial text synchronously on mount
        const eyebrowEl = screen.getByText(enText);
        expect(eyebrowEl).toBeInTheDocument();
        expect(observedTarget).toBe(eyebrowEl);

        // Entering viewport triggers transient scramble, then decodes back within ~420ms
        act(() => {
          observerCallback?.(
            [
              {
                isIntersecting: true,
                target: observedTarget!,
              } as IntersectionObserverEntry,
            ],
            {} as IntersectionObserver
          );
        });
        act(() => {
          vi.advanceTimersByTime(48);
        });
        expect(eyebrowEl.textContent).not.toBe(enText);
        expect(eyebrowEl.textContent).toHaveLength(enText.length);
        expect(eyebrowEl.textContent).toContain('/');

        act(() => {
          vi.advanceTimersByTime(450);
        });
        expect(eyebrowEl).toHaveTextContent(enText);

        // Leaving and re-entering viewport re-triggers scramble bidirectionally
        act(() => {
          observerCallback?.(
            [
              {
                isIntersecting: false,
                target: observedTarget!,
              } as IntersectionObserverEntry,
            ],
            {} as IntersectionObserver
          );
        });
        expect(eyebrowEl).toHaveTextContent(enText);

        act(() => {
          observerCallback?.(
            [
              {
                isIntersecting: true,
                target: observedTarget!,
              } as IntersectionObserverEntry,
            ],
            {} as IntersectionObserver
          );
        });
        act(() => {
          vi.advanceTimersByTime(48);
        });
        expect(eyebrowEl.textContent).not.toBe(enText);

        // Immediate text prop update (EN -> VI) never shows stale EN text
        rerender(<ScrambleEyebrow text={viText} />);
        expect(eyebrowEl).toHaveTextContent(viText);
        expect(eyebrowEl.textContent).not.toContain('Selected Work');

        act(() => {
          vi.advanceTimersByTime(450);
        });
        expect(eyebrowEl).toHaveTextContent(viText);

        // Reduced motion renders exact text statically without scrambling even when IntersectionObserver fires
        cleanup();
        observerCallback = null;
        observedTarget = null;
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: (query: string) => ({
            matches: query.includes('prefers-reduced-motion'),
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
          }),
        });

        render(<ScrambleEyebrow text={enText} />);
        const reducedEl = screen.getByText(enText);
        expect(observerCallback).toBeNull();
        act(() => {
          vi.advanceTimersByTime(100);
        });
        expect(reducedEl.textContent).toBe(enText);
        act(() => {
          vi.advanceTimersByTime(450);
        });
        expect(reducedEl.textContent).toBe(enText);
      } finally {
        Object.defineProperty(window, 'IntersectionObserver', {
          writable: true,
          configurable: true,
          value: originalIO,
        });
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: originalMatchMedia,
        });
      }
    });

    it('EditorialHeading splits into per-word overflow-hidden masks with aria-label and renders static spans under prefers-reduced-motion', () => {
      const originalMatchMedia = window.matchMedia;
      const headingText = 'Crafted products & digital experiments.';

      try {
        const { unmount } = render(<EditorialHeading text={headingText} />);

        const heading = screen.getByRole('heading', {
          level: 2,
          name: headingText,
        });
        expect(heading).toHaveAttribute('aria-label', headingText);
        expect(heading).toHaveTextContent(headingText);

        const masks = Array.from(heading.querySelectorAll('span.overflow-hidden'));
        const expectedWords = headingText.split(' ');
        expect(masks).toHaveLength(expectedWords.length);
        masks.forEach((mask, idx) => {
          expect(mask).toHaveTextContent(expectedWords[idx]!);
          const innerSpan = mask.firstElementChild as HTMLElement;
          expect(innerSpan).toHaveClass('will-change-transform');
        });

        unmount();

        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: (query: string) => ({
            matches: query.includes('prefers-reduced-motion'),
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
          }),
        });

        render(<EditorialHeading text={headingText} />);
        const reducedHeading = screen.getByRole('heading', {
          level: 2,
          name: headingText,
        });
        expect(reducedHeading).toHaveAttribute('aria-label', headingText);
        expect(reducedHeading).toHaveTextContent(headingText);

        const reducedMasks = Array.from(
          reducedHeading.querySelectorAll('span.overflow-hidden')
        );
        expect(reducedMasks).toHaveLength(expectedWords.length);
        reducedMasks.forEach((mask, idx) => {
          const innerSpan = mask.firstElementChild as HTMLElement;
          expect(innerSpan).toHaveTextContent(expectedWords[idx]!);
          expect(innerSpan).not.toHaveClass('will-change-transform');
          expect(innerSpan.getAttribute('style')).toBeNull();
        });
      } finally {
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: originalMatchMedia,
        });
      }
    });

    it('BlurSlideText renders exact subtitle text and switches to plain static markup under prefers-reduced-motion', () => {
      const originalMatchMedia = window.matchMedia;
      const subtitleText =
        'Hover or select a chapter to expand its story, metrics, and technical architecture.';

      try {
        const { unmount } = render(
          <BlurSlideText text={subtitleText} className="subtitle-test" />
        );
        const motionEl = screen.getByText(subtitleText);
        expect(motionEl.tagName).toBe('P');
        expect(motionEl).toHaveClass('subtitle-test');
        expect(motionEl.getAttribute('style')).toContain('opacity: 0');

        unmount();

        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: (query: string) => ({
            matches: query.includes('prefers-reduced-motion'),
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
          }),
        });

        render(<BlurSlideText text={subtitleText} className="subtitle-test" />);
        const staticEl = screen.getByText(subtitleText);
        expect(staticEl.tagName).toBe('P');
        expect(staticEl).toHaveClass('subtitle-test');
        expect(staticEl.getAttribute('style')).toBeNull();
      } finally {
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: originalMatchMedia,
        });
      }
    });

    it('ScrollLitText & AboutSection render per-word spans across aboutLead and aboutBio and static opacity-100 spans under prefers-reduced-motion', () => {
      const originalMatchMedia = window.matchMedia;

      try {
        const { container, unmount } = render(
          <LanguageProvider>
            <AboutSection />
          </LanguageProvider>
        );

        const aboutEl = container.querySelector('#about');
        expect(aboutEl).not.toBeNull();
        const paragraphs = Array.from(aboutEl!.querySelectorAll('p'));

        const expectedParagraphs = [
          PROFILE.aboutLead.en,
          PROFILE.aboutBio[0]!.en,
          PROFILE.aboutBio[1]!.en,
        ];

        for (const text of expectedParagraphs) {
          const p = paragraphs.find((node) => node.textContent === text);
          expect(p).toBeDefined();
          expect(p!).toHaveTextContent(text);
          const wordSpans = Array.from(p!.querySelectorAll('span'));
          const expectedWords = text.trim().split(/\s+/);
          expect(wordSpans).toHaveLength(expectedWords.length);
          wordSpans.forEach((span, idx) => {
            expect(span).toHaveTextContent(expectedWords[idx]!);
            expect(span).toHaveClass('will-change-[opacity]');
          });
        }

        unmount();

        // Direct ScrollLitText EN/VI word-count update check
        const { rerender, unmount: unmountDirect } = render(
          <ScrollLitText text={PROFILE.aboutLead.en} />
        );
        const directP = screen.getByText(
          (_, node) =>
            node?.tagName === 'P' && node.textContent === PROFILE.aboutLead.en
        );
        expect(directP.querySelectorAll('span')).toHaveLength(
          PROFILE.aboutLead.en.trim().split(/\s+/).length
        );
        rerender(<ScrollLitText text={PROFILE.aboutLead.vi} />);
        expect(directP).toHaveTextContent(PROFILE.aboutLead.vi);
        expect(directP.querySelectorAll('span')).toHaveLength(
          PROFILE.aboutLead.vi.trim().split(/\s+/).length
        );
        unmountDirect();

        // Reduced motion renders static opacity-100 spans in AboutSection
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: (query: string) => ({
            matches: query.includes('prefers-reduced-motion'),
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
          }),
        });

        const reducedRender = render(
          <LanguageProvider>
            <AboutSection />
          </LanguageProvider>
        );
        const reducedAboutEl = reducedRender.container.querySelector('#about');
        expect(reducedAboutEl).not.toBeNull();
        const reducedParagraphs = Array.from(
          reducedAboutEl!.querySelectorAll('p')
        );

        for (const text of expectedParagraphs) {
          const p = reducedParagraphs.find((node) => node.textContent === text);
          expect(p).toBeDefined();
          expect(p!).toHaveTextContent(text);
          const wordSpans = Array.from(p!.querySelectorAll('span'));
          expect(wordSpans).toHaveLength(text.trim().split(/\s+/).length);
          for (const span of wordSpans) {
            expect(span).toHaveClass('opacity-100');
            expect(span).not.toHaveClass('will-change-[opacity]');
          }
        }
      } finally {
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: originalMatchMedia,
        });
      }
    });

    it('OpeningPortalStage applies .text-monolith-sheen on foreground letter spans while preserving EN/VI getAllByText counts', () => {
      render(
        <LanguageProvider>
          <AudioProvider>
            <Navbar />
            <OpeningPortalStage />
          </AudioProvider>
        </LanguageProvider>
      );

      const portalSection = screen.getByRole('region', {
        name: '3D Orbital Entrance Portal',
      });
      expect(within(portalSection).getAllByText('DUC ANH')).toHaveLength(2);

      const enSheenLetters = Array.from(
        portalSection.querySelectorAll('.text-monolith-sheen')
      );
      expect(enSheenLetters).toHaveLength(6);
      expect(enSheenLetters.map((el) => el.textContent).join('')).toBe('DUCANH');

      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(within(portalSection).getAllByText('ĐỨC ANH')).toHaveLength(2);

      const viSheenLetters = Array.from(
        portalSection.querySelectorAll('.text-monolith-sheen')
      );
      expect(viSheenLetters).toHaveLength(6);
      expect(viSheenLetters.map((el) => el.textContent).join('')).toBe('ĐỨCANH');
    });

    it('ScrambleEyebrow regression: rapid EN -> VI -> EN toggle mid-scramble does not restore stale scrambled EN text', () => {
      vi.useFakeTimers();

      const originalIO = window.IntersectionObserver;
      const observers: Array<{ cb: IntersectionObserverCallback }> = [];

      class TrackingObserver implements IntersectionObserver {
        readonly root: Element | Document | null = null;
        readonly rootMargin = '0px';
        readonly thresholds: ReadonlyArray<number> = [0.15];

        constructor(cb: IntersectionObserverCallback) {
          observers.push({ cb });
        }
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      }

      Object.defineProperty(window, 'IntersectionObserver', {
        writable: true,
        configurable: true,
        value: TrackingObserver,
      });

      try {
        const enText = '01 / Selected Work';
        const viText = '01 / Dự án Chọn lọc';
        const { rerender } = render(<ScrambleEyebrow text={enText} />);
        const eyebrowEl = screen.getByText(enText);

        // Enter viewport -> start EN scramble -> advance into mid-scramble
        act(() => {
          observers[0]?.cb(
            [
              {
                isIntersecting: true,
                target: eyebrowEl,
              } as unknown as IntersectionObserverEntry,
            ],
            {} as IntersectionObserver
          );
        });
        act(() => {
          vi.advanceTimersByTime(48);
        });
        expect(eyebrowEl.textContent).not.toBe(enText);

        // Toggle EN -> VI while mid-scramble
        rerender(<ScrambleEyebrow text={viText} />);
        expect(eyebrowEl).toHaveTextContent(viText);

        // Rapidly toggle VI -> EN before the new observer fires; must render exact enText (never stale mid-scramble)
        rerender(<ScrambleEyebrow text={enText} />);
        expect(eyebrowEl).toHaveTextContent(enText);

        // Even if observer reports out-of-view afterwards, exact enText must remain intact
        act(() => {
          observers[observers.length - 1]?.cb(
            [
              {
                isIntersecting: false,
                target: eyebrowEl,
              } as unknown as IntersectionObserverEntry,
            ],
            {} as IntersectionObserver
          );
        });
        expect(eyebrowEl).toHaveTextContent(enText);
      } finally {
        Object.defineProperty(window, 'IntersectionObserver', {
          writable: true,
          configurable: true,
          value: originalIO,
        });
      }
    });
  });
});
