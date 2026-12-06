import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { SwarmIntro } from '@/components/intro/SwarmIntro';
import { LanguageProvider } from '@/context/LanguageContext';

const INTRO_STORAGE_KEY = 'ducanh_portfolio_intro_seen';

function renderSwarmIntro(replayKey = 0) {
  return render(
    <LanguageProvider>
      <SwarmIntro replayKey={replayKey} />
    </LanguageProvider>
  );
}

describe('SwarmIntro', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    window.sessionStorage.clear();
    vi.useRealTimers();
  });

  it('renders on a fresh visit with the 4 labeled cursors and Skip button', () => {
    renderSwarmIntro();

    expect(screen.getByTestId('swarm-intro-overlay')).toBeInTheDocument();
    expect(screen.getByText('Layout')).toBeInTheDocument();
    expect(screen.getByText('Glow')).toBeInTheDocument();
    expect(screen.getByText('Audio')).toBeInTheDocument();
    expect(screen.getByText('Motion')).toBeInTheDocument();

    const skipButton = screen.getByRole('button', { name: /skip intro/i });
    expect(skipButton).toBeInTheDocument();
    expect(skipButton).toHaveTextContent('Skip');
  });

  it('immediately dismisses the overlay and persists sessionStorage when Skip is clicked', async () => {
    renderSwarmIntro();

    const skipButton = screen.getByRole('button', { name: /skip intro/i });
    fireEvent.click(skipButton);

    expect(window.sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe('true');

    await waitFor(
      () => {
        expect(
          screen.queryByTestId('swarm-intro-overlay')
        ).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('does not render on subsequent mount when sessionStorage already marks it seen, and replays after clearing storage and incrementing replayKey', () => {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');

    const { rerender } = renderSwarmIntro(0);

    expect(
      screen.queryByTestId('swarm-intro-overlay')
    ).not.toBeInTheDocument();

    act(() => {
      window.sessionStorage.removeItem(INTRO_STORAGE_KEY);
    });

    rerender(
      <LanguageProvider>
        <SwarmIntro replayKey={1} />
      </LanguageProvider>
    );

    expect(screen.getByTestId('swarm-intro-overlay')).toBeInTheDocument();
    expect(screen.getByText('Layout')).toBeInTheDocument();
    expect(screen.getByText('Glow')).toBeInTheDocument();
    expect(screen.getByText('Audio')).toBeInTheDocument();
    expect(screen.getByText('Motion')).toBeInTheDocument();
  });
});
