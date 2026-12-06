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
import { Navbar } from '@/components/layout/Navbar';
import { AboutSection } from '@/components/sections/AboutSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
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
    vi.restoreAllMocks();
  });

  describe('Navbar + LanguageProvider', () => {
    it('defaults to English navigation labels and toggles cleanly between EN and VI', () => {
      renderWithProviders(<Navbar />);

      const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
      expect(within(nav).getByRole('link', { name: 'Work' })).toBeInTheDocument();
      expect(within(nav).getByRole('link', { name: 'About' })).toBeInTheDocument();
      expect(
        within(nav).getByRole('link', { name: 'Entertainment' })
      ).toBeInTheDocument();
      expect(within(nav).getByRole('link', { name: 'Contact' })).toBeInTheDocument();

      const toggleBtn = screen.getByTestId('language-toggle');
      fireEvent.click(toggleBtn);

      expect(within(nav).getByRole('link', { name: 'Dự án' })).toBeInTheDocument();
      expect(
        within(nav).getByRole('link', { name: 'Giới thiệu' })
      ).toBeInTheDocument();
      expect(
        within(nav).getByRole('link', { name: 'Giải trí' })
      ).toBeInTheDocument();
      expect(
        within(nav).getByRole('link', { name: 'Liên hệ' })
      ).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('vi');

      fireEvent.click(toggleBtn);

      expect(within(nav).getByRole('link', { name: 'Work' })).toBeInTheDocument();
      expect(within(nav).getByRole('link', { name: 'About' })).toBeInTheDocument();
      expect(
        within(nav).getByRole('link', { name: 'Entertainment' })
      ).toBeInTheDocument();
      expect(within(nav).getByRole('link', { name: 'Contact' })).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('en');
    });
  });

  describe('HeroSection', () => {
    it('renders Duc Anh, PORTFOLIO watermark, Explore Work, and Listen With Me', () => {
      renderWithProviders(<HeroSection />);

      expect(screen.getByText('Duc Anh')).toBeInTheDocument();
      expect(screen.getByText('PORTFOLIO')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: /explore work/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /listen with me/i })
      ).toBeInTheDocument();
    });
  });

  describe('ProjectsSection', () => {
    it('renders 01 / Selected Work, filters projects by category, and opens/closes the Case Study modal', async () => {
      renderWithProviders(<ProjectsSection />);

      expect(screen.getByText('01 / Selected Work')).toBeInTheDocument();
      expect(screen.getByText('Aurora Soundstage')).toBeInTheDocument();
      expect(screen.getByText('Nocturne Atelier')).toBeInTheDocument();
      expect(screen.getByText('Swarm Choreography')).toBeInTheDocument();
      expect(screen.getByText('Velvet Telemetry')).toBeInTheDocument();

      // Filter by Audio category
      fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
      expect(screen.getByText('Aurora Soundstage')).toBeInTheDocument();
      expect(screen.queryByText('Nocturne Atelier')).not.toBeInTheDocument();
      expect(screen.queryByText('Swarm Choreography')).not.toBeInTheDocument();
      expect(screen.queryByText('Velvet Telemetry')).not.toBeInTheDocument();

      // Switch back to All
      fireEvent.click(screen.getByRole('tab', { name: 'All' }));
      expect(screen.getByText('Nocturne Atelier')).toBeInTheDocument();

      // Expand second project and open its Case Study modal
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

  describe('AboutSection', () => {
    it('renders 02 / About & Craft, journey timeline, and skills grid', () => {
      renderWithProviders(<AboutSection />);

      expect(screen.getByText('02 / About & Craft')).toBeInTheDocument();
      expect(screen.getByText('Journey')).toBeInTheDocument();
      expect(screen.getByText('2025 — 2026')).toBeInTheDocument();
      expect(
        screen.getByText('Senior Creative Frontend Engineer')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Nocturne Interactive Studio')
      ).toBeInTheDocument();

      expect(screen.getByText('Craft & Stack')).toBeInTheDocument();
      expect(screen.getByText('Next.js')).toBeInTheDocument();
      expect(screen.getByText('TypeScript')).toBeInTheDocument();
      expect(screen.getByText('Framer Motion')).toBeInTheDocument();
      expect(screen.getByText('Web Audio API')).toBeInTheDocument();
    });
  });

  describe('ContactSection', () => {
    it('renders 04 / Contact, handles copy-email feedback, validates and submits form, and triggers onReplayIntro', async () => {
      const onReplayIntro = vi.fn();
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText },
      });

      renderWithProviders(<ContactSection onReplayIntro={onReplayIntro} />);

      expect(screen.getByText('04 / Contact')).toBeInTheDocument();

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
});
