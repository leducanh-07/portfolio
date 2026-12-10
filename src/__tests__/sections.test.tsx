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
import HomePage from '@/app/page';
import { Navbar } from '@/components/layout/Navbar';
import { AboutSection } from '@/components/sections/AboutSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { LabSection } from '@/components/sections/LabSection';
import { OpeningPortalStage } from '@/components/sections/OpeningPortalStage';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { AudioProvider } from '@/context/AudioContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <LanguageProvider>
      <AudioProvider>{ui}</AudioProvider>
    </LanguageProvider>
  );
}

describe('Portfolio Sections & Navigation', () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new Error('NotAllowedError in jsdom')
    );
  });

  afterEach(() => {
    cleanup();
    document.documentElement.lang = 'en';
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  describe('Navbar + LanguageProvider', () => {
    it('renders all 6 links in desktop nav and mobile drawer and toggles cleanly between EN and VI', () => {
      renderWithProviders(<Navbar />);

      const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
      const enLabels = ['Work', 'Services', 'Lab', 'About', 'Entertainment', 'Contact'];
      const viLabels = ['Dự án', 'Dịch vụ', 'Thử nghiệm', 'Giới thiệu', 'Giải trí', 'Liên hệ'];

      for (const label of enLabels) {
        expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
      }

      // Open mobile drawer and verify all 6 EN links appear in the drawer too
      fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
      for (const label of enLabels) {
        expect(screen.getAllByRole('link', { name: label })).toHaveLength(2);
      }

      // Toggle to Vietnamese -> updates both desktop nav and open mobile drawer
      const toggleBtn = screen.getByTestId('language-toggle');
      fireEvent.click(toggleBtn);

      expect(document.documentElement.lang).toBe('vi');
      for (const label of viLabels) {
        expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
        expect(screen.getAllByRole('link', { name: label })).toHaveLength(2);
      }

      // Clicking a mobile drawer link closes the drawer
      const viWorkLinks = screen.getAllByRole('link', { name: 'Dự án' });
      fireEvent.click(viWorkLinks[1]);

      // Toggle back to English
      fireEvent.click(toggleBtn);
      expect(document.documentElement.lang).toBe('en');
      for (const label of enLabels) {
        expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
      }
    });
  });

  describe('OpeningPortalStage', () => {
    it('renders 3D portal monolith, eyebrow, #hero scroll cue, audio pill, and toggles EN/VI cleanly', () => {
      renderWithProviders(
        <>
          <Navbar />
          <OpeningPortalStage />
        </>
      );

      const portalSection = screen.getByRole('region', {
        name: '3D Orbital Entrance Portal',
      });
      expect(portalSection).toHaveAttribute('id', 'top');
      expect(within(portalSection).getAllByText('DUC ANH')).toHaveLength(2);
      expect(
        within(portalSection).getByText('CREATIVE DEVELOPER · HCMC · 2026')
      ).toBeInTheDocument();
      expect(
        within(portalSection).getByText(
          'Nocturnal Editorial Web · Pure CSS 3D · Synced Audio Craft'
        )
      ).toBeInTheDocument();

      const scrollCue = within(portalSection).getByTestId('portal-scroll-cue');
      expect(scrollCue).toHaveAttribute('href', '#hero');
      expect(scrollCue).toHaveTextContent('Scroll to Enter');

      const audioTrigger = within(portalSection).getByTestId(
        'portal-audio-trigger'
      );
      expect(audioTrigger).toHaveAttribute('aria-pressed', 'false');
      expect(audioTrigger).toHaveTextContent('Play Soundtrack · Earrings');

      // Switch to Vietnamese
      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(
        screen.getByRole('region', { name: 'Cổng Không Gian 3D Mở Đầu' })
      ).toBeInTheDocument();
      expect(within(portalSection).getAllByText('ĐỨC ANH')).toHaveLength(2);
      expect(
        within(portalSection).getByText(
          'LẬP TRÌNH VIÊN SÁNG TẠO · TP.HCM · 2026'
        )
      ).toBeInTheDocument();
      expect(
        within(portalSection).getByText(
          'Web Editorial Ban Đêm · CSS 3D Thuần Túy · Âm Thanh Đồng Bộ'
        )
      ).toBeInTheDocument();
      expect(scrollCue).toHaveTextContent('Cuộn để Bước vào');
      expect(audioTrigger).toHaveTextContent('Phát Nhạc Nền · Earrings');

      // Switch back to English
      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(within(portalSection).getAllByText('DUC ANH')).toHaveLength(2);
      expect(scrollCue).toHaveTextContent('Scroll to Enter');
    });
  });

  describe('HeroSection', () => {
    it('renders Duc Anh, PORTFOLIO watermark, CTAs, and the 4-item bilingual Impact Proof Strip', () => {
      renderWithProviders(
        <>
          <Navbar />
          <HeroSection />
        </>
      );

      expect(screen.getAllByText('Duc Anh').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('PORTFOLIO')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: /explore work/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /listen with me/i })
      ).toBeInTheDocument();

      const strip = screen.getByTestId('hero-impact-strip');
      expect(within(strip).getByText('24+')).toBeInTheDocument();
      expect(within(strip).getByText('Shipped Products')).toBeInTheDocument();
      expect(within(strip).getByText('4+')).toBeInTheDocument();
      expect(within(strip).getByText('Years Craft')).toBeInTheDocument();
      expect(within(strip).getByText('99/100')).toBeInTheDocument();
      expect(within(strip).getByText('Core Web Vitals')).toBeInTheDocument();
      expect(within(strip).getByText('60fps')).toBeInTheDocument();
      expect(within(strip).getByText('Motion Budget')).toBeInTheDocument();

      // Switch to VI and verify Impact Proof Strip labels translate
      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(within(strip).getByText('Sản phẩm Triển khai')).toBeInTheDocument();
      expect(within(strip).getByText('Năm Kinh nghiệm')).toBeInTheDocument();
      expect(within(strip).getByText('Chỉ số Core Web Vitals')).toBeInTheDocument();
      expect(within(strip).getByText('Chuẩn Chuyển động')).toBeInTheDocument();
    });
  });

  describe('ProjectsSection', () => {
    it('renders 01 / Selected Work, filters < 3 items into grid fallback, supports Flip 3D, and opens/closes the Case Study modal', async () => {
      renderWithProviders(<ProjectsSection />);

      expect(screen.getByText('01 / Selected Work')).toBeInTheDocument();
      expect(screen.getByTestId('projects-coverflow-stage')).toBeInTheDocument();
      expect(screen.getByText('Aurora Soundstage')).toBeInTheDocument();
      expect(screen.getByText('Nocturne Atelier')).toBeInTheDocument();
      expect(screen.getByText('Swarm Choreography')).toBeInTheDocument();
      expect(screen.getByText('Velvet Telemetry')).toBeInTheDocument();

      // Zero navigation control bars or status pills
      expect(screen.queryByText('Auto-Play')).not.toBeInTheDocument();
      expect(screen.queryByText('Paused')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /Previous project|Next project/i })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('navigation', { name: 'Project focus dial' })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/Drag, click side cards, or use arrow keys/i)
      ).not.toBeInTheDocument();

      // Filter by Audio category (1 item -> clean grid fallback without coverflow stage)
      fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
      expect(screen.queryByTestId('projects-coverflow-stage')).not.toBeInTheDocument();
      expect(screen.getByText('Aurora Soundstage')).toBeInTheDocument();
      expect(screen.queryByText('Nocturne Atelier')).not.toBeInTheDocument();
      expect(screen.queryByText('Swarm Choreography')).not.toBeInTheDocument();
      expect(screen.queryByText('Velvet Telemetry')).not.toBeInTheDocument();

      // Filter by Web category (2 items -> grid fallback without coverflow stage)
      fireEvent.click(screen.getByRole('tab', { name: 'Web' }));
      expect(screen.queryByTestId('projects-coverflow-stage')).not.toBeInTheDocument();
      expect(screen.getByText('Nocturne Atelier')).toBeInTheDocument();
      expect(screen.getByText('Velvet Telemetry')).toBeInTheDocument();
      expect(screen.queryByText('Aurora Soundstage')).not.toBeInTheDocument();

      // Switch back to All -> 3D coverflow stage returns
      fireEvent.click(screen.getByRole('tab', { name: 'All' }));
      expect(screen.getByTestId('projects-coverflow-stage')).toBeInTheDocument();
      expect(screen.getByText('Nocturne Atelier')).toBeInTheDocument();

      // Test Flip 3D on the center card (Aurora Soundstage)
      const auroraCard = screen.getByText('Aurora Soundstage').closest('article')!;
      const flipBtn = within(auroraCard).getByTestId('flip-3d-button');
      expect(flipBtn).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(flipBtn);

      expect(flipBtn).toHaveAttribute('aria-pressed', 'true');
      expect(within(auroraCard).getByText('The Challenge')).toBeInTheDocument();
      expect(within(auroraCard).getByText('Key Outcomes')).toBeInTheDocument();
      const frontViewBtn = within(auroraCard).getByRole('button', {
        name: /front view/i,
      });
      fireEvent.click(frontViewBtn);
      expect(flipBtn).toHaveAttribute('aria-pressed', 'false');

      // Bring second project (Nocturne Atelier) to center and open its Case Study modal
      const nocturneCard = screen.getByText('Nocturne Atelier').closest('article');
      expect(nocturneCard).not.toBeNull();
      fireEvent.click(nocturneCard!);
      expect(
        within(nocturneCard!).getByText(/dark-mode editorial commerce experience/i)
      ).toBeInTheDocument();

      fireEvent.click(
        within(nocturneCard!).getByRole('button', { name: /view case study/i })
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
      expect(within(dialog).getByText('Nocturne Atelier')).toBeInTheDocument();
      expect(within(dialog).getByText('The Challenge')).toBeInTheDocument();
      expect(within(dialog).getByText('The Solution')).toBeInTheDocument();

      // Close via Close modal button
      fireEvent.click(within(dialog).getByRole('button', { name: /close modal/i }));
      await waitFor(
        () => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      // Re-open and close via Escape key
      fireEvent.click(
        within(nocturneCard!).getByRole('button', { name: /view case study/i })
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'Escape' });
      await waitFor(
        () => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });
  });

  describe('ServicesSection', () => {
    it('renders 02 / Services & Capabilities, supports interactive pillar selection, and toggles EN/VI', () => {
      renderWithProviders(
        <>
          <Navbar />
          <ServicesSection />
        </>
      );

      expect(screen.getByText('02 / Services & Capabilities')).toBeInTheDocument();
      expect(screen.getByTestId('services-prism-stage')).toBeInTheDocument();

      // Zero navigation control bars or status pills
      expect(screen.queryByTestId('services-orbit-status')).not.toBeInTheDocument();
      expect(screen.queryByText(/Auto-Orbit|Paused/i)).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: /Previous capability|Next capability/i,
        })
      ).not.toBeInTheDocument();

      const rail = screen.getByTestId('services-pillars-rail');
      const audioPillarBtn = within(rail).getByRole('button', {
        name: /Interactive Web Audio & DSP/i,
      });
      fireEvent.click(audioPillarBtn);
      expect(audioPillarBtn).toHaveAttribute('aria-pressed', 'true');

      // Toggle to VI
      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(screen.getByText('02 / Dịch vụ & Năng lực')).toBeInTheDocument();
      expect(
        within(rail).getByText('Kiến trúc Web Editorial')
      ).toBeInTheDocument();
      expect(
        within(rail).getByText('Web Audio & Xử lý Âm thanh Tương tác')
      ).toBeInTheDocument();
    });
  });

  describe('LabSection', () => {
    it('renders 03 / Process & Interactive Lab, syncs readout console on card selection, and toggles EN/VI', () => {
      renderWithProviders(
        <>
          <Navbar />
          <LabSection />
        </>
      );

      expect(screen.getByText('03 / Process & Interactive Lab')).toBeInTheDocument();
      const deck = screen.getByTestId('lab-poker-deck');
      const consoleEl = screen.getByTestId('lab-readout-console');

      // Zero navigation control bars or status pills
      expect(screen.queryByTestId('lab-spotlight-status')).not.toBeInTheDocument();
      expect(screen.queryByText(/Auto-Spotlight|Paused/i)).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: /Previous experiment|Next experiment/i,
        })
      ).not.toBeInTheDocument();

      // Initial active experiment is index 2 (Dual-Engine LRC & Synth)
      expect(within(consoleEl).getByText('Dual-Engine LRC & Synth')).toBeInTheDocument();
      expect(within(consoleEl).getByText('< 16ms Drift')).toBeInTheDocument();

      // Click 5th card (GPU Compositing Telemetry)
      const gpuCard = within(deck).getByTestId('lab-card-gpu-compositing-telemetry');
      fireEvent.click(gpuCard);
      expect(gpuCard).toHaveAttribute('aria-pressed', 'true');
      expect(within(consoleEl).getByText('GPU Compositing Telemetry')).toBeInTheDocument();
      expect(within(consoleEl).getByText('60fps Locked')).toBeInTheDocument();

      // Toggle to VI
      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(
        screen.getByText('03 / Quy trình & Phòng Lab Tương tác')
      ).toBeInTheDocument();
      expect(
        within(consoleEl).getByText('Kiểm định Tối ưu GPU 60fps')
      ).toBeInTheDocument();
    });
  });

  describe('AboutSection', () => {
    it('renders 04 / About & Craft, journey timeline, and skills grid', () => {
      renderWithProviders(<AboutSection />);

      expect(screen.getByText('04 / About & Craft')).toBeInTheDocument();
      expect(screen.getByText('Journey')).toBeInTheDocument();
      expect(screen.getByText('2025 — 2026')).toBeInTheDocument();
      expect(
        screen.getByText('Senior Creative Frontend Engineer')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Nocturne Interactive Studio')
      ).toBeInTheDocument();

      expect(screen.getByText('Craft & Stack')).toBeInTheDocument();
      const keyboard = screen.getByTestId('skill-keyboard-3d');
      expect(within(keyboard).getByText('Next.js')).toBeInTheDocument();
      expect(screen.getByText('TypeScript')).toBeInTheDocument();
      expect(screen.getByText('Framer Motion')).toBeInTheDocument();
      expect(screen.getByText('Web Audio API')).toBeInTheDocument();
    });
  });

  describe('TestimonialsSection', () => {
    it('renders 05 / Testimonials & Recognition, 4 recognition cards, deck cycling, and EN/VI translation', () => {
      renderWithProviders(
        <>
          <Navbar />
          <TestimonialsSection />
        </>
      );

      expect(
        screen.getByText('05 / Testimonials & Recognition')
      ).toBeInTheDocument();
      expect(screen.getByText('Recognition & Honors')).toBeInTheDocument();

      // 4 recognition cards
      expect(screen.getByText('Awwwards')).toBeInTheDocument();
      expect(screen.getByText('FWA Showcase')).toBeInTheDocument();
      expect(screen.getByText('CSS Design Awards')).toBeInTheDocument();
      expect(screen.getByText('Vietnam Frontend Guild')).toBeInTheDocument();

      // Zero navigation control bars or status pills
      expect(screen.queryByText(/Auto-Cycle|Paused/i)).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: /Previous testimonial|Next testimonial/i,
        })
      ).not.toBeInTheDocument();

      // Active front testimonial starts at 01 (Minh Khanh Nguyen)
      const deck = screen.getByTestId('testimonials-deck');
      const frontInitial = within(deck).getByText('Minh Khanh Nguyen').closest('article');
      expect(frontInitial).toHaveAttribute('aria-hidden', 'false');

      // Advance deck via ArrowRight on testimonials-deck
      fireEvent.keyDown(deck, { key: 'ArrowRight' });
      const secondCard = within(deck).getByText('Elena Tran').closest('article');
      expect(secondCard).toHaveAttribute('aria-hidden', 'false');

      // Toggle to VI
      fireEvent.click(screen.getByTestId('language-toggle'));
      expect(screen.getByText('05 / Đánh giá & Ghi nhận')).toBeInTheDocument();
      expect(screen.getByText('Ghi nhận & Giải thưởng')).toBeInTheDocument();
      expect(screen.getByText('Đề cử Site of the Day')).toBeInTheDocument();
    });
  });

  describe('ContactSection', () => {
    it('renders 07 / Contact, handles copy-email feedback, validates and submits form, and triggers onReplayIntro', async () => {
      const onReplayIntro = vi.fn();
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText },
      });

      renderWithProviders(<ContactSection onReplayIntro={onReplayIntro} />);

      expect(screen.getByText('07 / Contact')).toBeInTheDocument();

      // Copy email feedback
      const copyButton = screen.getByRole('button', { name: /copy email/i });
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByText('Copied!')).toBeInTheDocument();
      });
      expect(writeText).toHaveBeenCalledWith(PROFILE.email);

      // Empty form validation
      fireEvent.click(screen.getByRole('button', { name: /send message/i }));
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Please fill in your name, email, and message.'
      );

      // Invalid email validation
      fireEvent.change(screen.getByLabelText(/your name/i), {
        target: { value: 'Minh Nguyen' },
      });
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'not-an-email' },
      });
      fireEvent.change(screen.getByLabelText(/project details/i), {
        target: { value: 'Let us collaborate on a portfolio site.' },
      });
      fireEvent.click(screen.getByRole('button', { name: /send message/i }));

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Please enter a valid email address.'
      );

      // Valid submission
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'minh@example.com' },
      });
      fireEvent.click(screen.getByRole('button', { name: /send message/i }));

      expect(screen.getByText('Message received!')).toBeInTheDocument();
      expect(
        screen.getByText('Thanks for reaching out — Duc Anh will reply shortly.')
      ).toBeInTheDocument();

      // Replay Intro trigger
      fireEvent.click(screen.getByRole('button', { name: /replay intro/i }));
      expect(onReplayIntro).toHaveBeenCalledTimes(1);
    });

    it('falls back to document.execCommand("copy") when navigator.clipboard is unavailable and does not show Copied! if both fail', async () => {
      const originalClipboard = Object.getOwnPropertyDescriptor(
        navigator,
        'clipboard'
      );
      const originalExecCommand = Object.getOwnPropertyDescriptor(
        document,
        'execCommand'
      );

      try {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: undefined,
        });

        const execCommandMock = vi.fn().mockReturnValue(true);
        Object.defineProperty(document, 'execCommand', {
          configurable: true,
          writable: true,
          value: execCommandMock,
        });

        renderWithProviders(<ContactSection />);

        const copyButton = screen.getByRole('button', { name: /copy email/i });
        await act(async () => {
          fireEvent.click(copyButton);
        });

        expect(execCommandMock).toHaveBeenCalledWith('copy');
        expect(screen.getByText('Copied!')).toBeInTheDocument();

        cleanup();

        execCommandMock.mockClear();
        execCommandMock.mockReturnValue(false);

        renderWithProviders(<ContactSection />);

        const retryCopyButton = screen.getByRole('button', {
          name: /copy email/i,
        });
        await act(async () => {
          fireEvent.click(retryCopyButton);
        });

        expect(execCommandMock).toHaveBeenCalledWith('copy');
        expect(screen.queryByText('Copied!')).not.toBeInTheDocument();
      } finally {
        if (originalClipboard) {
          Object.defineProperty(navigator, 'clipboard', originalClipboard);
        } else {
          delete (navigator as { clipboard?: unknown }).clipboard;
        }
        if (originalExecCommand) {
          Object.defineProperty(document, 'execCommand', originalExecCommand);
        } else {
          delete (document as { execCommand?: unknown }).execCommand;
        }
      }
    });

    it('submits JSON via fetch when NEXT_PUBLIC_WEB3FORMS_KEY is configured and handles HTTP error cleanly', async () => {
      const prevKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
      const fetchSpy = vi.spyOn(globalThis, 'fetch');

      try {
        process.env.NEXT_PUBLIC_WEB3FORMS_KEY = 'test-web3forms-key';
        fetchSpy.mockResolvedValueOnce(
          new Response(JSON.stringify({ success: false }), { status: 500 })
        );

        renderWithProviders(<ContactSection />);

        fireEvent.change(screen.getByLabelText(/your name/i), {
          target: { value: 'Lan Pham' },
        });
        fireEvent.change(screen.getByLabelText(/email address/i), {
          target: { value: 'lan@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/project details/i), {
          target: { value: 'Testing remote error state.' },
        });

        await act(async () => {
          fireEvent.click(screen.getByRole('button', { name: /send message/i }));
        });

        await waitFor(() => {
          expect(screen.getByRole('alert')).toHaveTextContent(
            /could not send message/i
          );
        });

        fetchSpy.mockResolvedValueOnce(
          new Response(JSON.stringify({ success: true }), { status: 200 })
        );

        await act(async () => {
          fireEvent.click(screen.getByRole('button', { name: /send message/i }));
        });

        await waitFor(() => {
          expect(screen.getByText('Message received!')).toBeInTheDocument();
        });

        expect(fetchSpy).toHaveBeenCalledWith(
          'https://api.web3forms.com/submit',
          expect.objectContaining({
            method: 'POST',
          })
        );
      } finally {
        if (prevKey === undefined) {
          delete process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
        } else {
          process.env.NEXT_PUBLIC_WEB3FORMS_KEY = prevKey;
        }
      }
    });
  });

  describe('HomePage Opening Portal + 7-Section Assembly Order', () => {
    it('renders OpeningPortalStage + Hero + sections 01 through 07 in exact DOM order with zero slide nav bars', () => {
      window.sessionStorage.setItem('ducanh_portfolio_intro_seen', 'true');
      renderWithProviders(<HomePage />);

      const main = screen.getByRole('main');
      const sectionIds = Array.from(main.querySelectorAll(':scope > section')).map(
        (el) => el.id
      );

      expect(sectionIds).toEqual([
        'top',
        'hero',
        'work',
        'services',
        'lab',
        'about',
        'testimonials',
        'entertainment',
        'contact',
      ]);

      expect(within(main).getAllByText('DUC ANH').length).toBeGreaterThanOrEqual(
        1
      );
      expect(within(main).getByTestId('portal-scroll-cue')).toHaveAttribute(
        'href',
        '#hero'
      );
      expect(within(main).getByText('01 / Selected Work')).toBeInTheDocument();
      expect(
        within(main).getByText('02 / Services & Capabilities')
      ).toBeInTheDocument();
      expect(
        within(main).getByText('03 / Process & Interactive Lab')
      ).toBeInTheDocument();
      expect(within(main).getByText('04 / About & Craft')).toBeInTheDocument();
      expect(
        within(main).getByText('05 / Testimonials & Recognition')
      ).toBeInTheDocument();
      expect(within(main).getByText('06 / Entertainment')).toBeInTheDocument();
      expect(within(main).getByText('07 / Contact')).toBeInTheDocument();

      // Zero slide navigation control bars or status pills across all 4 showcases
      expect(
        screen.queryByText(/Auto-Play|Auto-Orbit|Auto-Spotlight|Auto-Cycle|Paused/i)
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: /Previous (project|capability|experiment|testimonial)|Next (project|capability|experiment|testimonial)/i,
        })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('navigation', { name: 'Project focus dial' })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/Drag, click side cards, or use arrow keys/i)
      ).not.toBeInTheDocument();
    });
  });
});
