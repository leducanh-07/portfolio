import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';

function LanguageProbe() {
  const { language, setLanguage, toggleLanguage, t } = useLanguage();

  return (
    <div>
      <span data-testid="lang-code">{language}</span>
      <span data-testid="translated-text">
        {t({ en: 'Hello', vi: 'Xin chào' })}
      </span>
      <button type="button" onClick={toggleLanguage}>
        Toggle Language
      </button>
      <button type="button" onClick={() => setLanguage('vi')}>
        Set VI
      </button>
      <button type="button" onClick={() => setLanguage('en')}>
        Set EN
      </button>
    </div>
  );
}

describe('LanguageContext', () => {
  afterEach(() => {
    cleanup();
    document.documentElement.lang = 'en';
  });

  it('defaults to English ("en") and translates LocalizedText accordingly', () => {
    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('lang-code')).toHaveTextContent('en');
    expect(screen.getByTestId('translated-text')).toHaveTextContent('Hello');
  });

  it('switches to "vi" on toggleLanguage, updates document.documentElement.lang, and switches back to "en"', () => {
    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>
    );

    const toggleBtn = screen.getByRole('button', { name: 'Toggle Language' });

    fireEvent.click(toggleBtn);
    expect(screen.getByTestId('lang-code')).toHaveTextContent('vi');
    expect(screen.getByTestId('translated-text')).toHaveTextContent('Xin chào');
    expect(document.documentElement.lang).toBe('vi');

    fireEvent.click(toggleBtn);
    expect(screen.getByTestId('lang-code')).toHaveTextContent('en');
    expect(screen.getByTestId('translated-text')).toHaveTextContent('Hello');
    expect(document.documentElement.lang).toBe('en');
  });

  it('supports explicit setLanguage calls', () => {
    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Set VI' }));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('vi');
    expect(document.documentElement.lang).toBe('vi');

    fireEvent.click(screen.getByRole('button', { name: 'Set EN' }));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('throws a clear error when useLanguage is called outside LanguageProvider', () => {
    expect(() => render(<LanguageProbe />)).toThrow(
      'useLanguage must be used within a LanguageProvider'
    );
  });
});
