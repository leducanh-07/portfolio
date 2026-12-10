'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import { TRANSLATIONS } from '@/data/translations';

export function Navbar() {
  const { language, toggleLanguage, t } = useLanguage();
  const { isPlaying, currentTrack } = useAudio();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#work', label: t(TRANSLATIONS.nav.work) },
    { href: '#services', label: t(TRANSLATIONS.nav.services) },
    { href: '#lab', label: t(TRANSLATIONS.nav.lab) },
    { href: '#about', label: t(TRANSLATIONS.nav.about) },
    { href: '#entertainment', label: t(TRANSLATIONS.nav.entertainment) },
    { href: '#contact', label: t(TRANSLATIONS.nav.contact) },
  ];

  const handleScrollToMusicStage = () => {
    setIsMobileMenuOpen(false);
    const stageEl = document.getElementById('music-stage');
    if (stageEl) {
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      const entEl = document.getElementById('entertainment');
      entEl?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed left-1/2 top-4 z-40 w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2">
      <nav
        aria-label="Primary Navigation"
        className="glass-card mystical-glow flex items-center justify-between rounded-full px-4 py-2.5 sm:px-6"
      >
        {/* Brand */}
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white transition hover:text-purple-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 font-serif text-xs font-bold italic text-white shadow-[0_0_16px_rgba(168,85,247,0.6)]">
            {PROFILE.monogram}
          </span>
          <span className="font-sans text-sm font-bold tracking-tight text-white">
            {PROFILE.name}
          </span>
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-3.5 md:flex lg:gap-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="whitespace-nowrap text-xs font-semibold tracking-wider text-purple-100/85 uppercase transition hover:text-white focus:outline-none focus-visible:text-purple-300"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isPlaying && (
            <button
              type="button"
              onClick={handleScrollToMusicStage}
              aria-label={`${t(TRANSLATIONS.nav.playing)}: ${currentTrack.title}`}
              className="inline-flex items-center gap-2 rounded-full border border-pink-400/35 bg-purple-500/15 px-3 py-1 text-xs font-medium text-pink-200 transition hover:border-pink-400/60 hover:bg-purple-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <span
                className="flex h-3 items-end gap-[2px]"
                aria-hidden="true"
              >
                <motion.span
                  animate={{ height: ['4px', '12px', '6px', '11px', '4px'] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="w-[2.5px] rounded-full bg-purple-400"
                />
                <motion.span
                  animate={{ height: ['10px', '4px', '12px', '5px', '10px'] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="w-[2.5px] rounded-full bg-fuchsia-400"
                />
                <motion.span
                  animate={{ height: ['6px', '11px', '4px', '12px', '6px'] }}
                  transition={{ duration: 1.0, repeat: Infinity }}
                  className="w-[2.5px] rounded-full bg-pink-400"
                />
              </span>
              <span className="hidden font-mono text-[11px] lg:inline">
                {t(TRANSLATIONS.nav.playing)}
              </span>
            </button>
          )}

          {/* EN / VI Language Toggle */}
          <button
            type="button"
            data-testid="language-toggle"
            onClick={toggleLanguage}
            aria-label={t(TRANSLATIONS.nav.toggleLanguageAria)}
            className="inline-flex items-center gap-1 rounded-full border border-purple-300/25 bg-white/5 px-3 py-1 font-mono text-xs font-semibold tracking-wider text-slate-200 transition hover:border-purple-400/60 hover:bg-purple-500/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <span
              className={
                language === 'en' ? 'text-purple-300' : 'text-slate-500'
              }
            >
              EN
            </span>
            <span className="text-slate-600">/</span>
            <span
              className={language === 'vi' ? 'text-pink-300' : 'text-slate-500'}
            >
              VI
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/20 bg-white/5 text-slate-200 transition hover:border-purple-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-card mt-2 rounded-2xl p-4 shadow-2xl md:hidden"
          >
            <ul className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-purple-500/15 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
