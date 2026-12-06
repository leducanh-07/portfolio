'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, Disc3, Printer, X } from 'lucide-react';
import { useAudio } from '@/context/AudioContext';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import { TRANSLATIONS } from '@/data/translations';

interface DevReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1];

export function DevReceiptModal({ isOpen, onClose }: DevReceiptModalProps) {
  const { t } = useLanguage();
  const { currentTrack } = useAudio();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleJumpToContact = () => {
    onClose();
    if (typeof document !== 'undefined') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dev-receipt-title"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="apple-scrollbar-hidden relative my-auto max-h-[90dvh] w-full max-w-md overflow-y-auto"
          >
            {/* Glowing Printer Slot Bezel */}
            <div className="relative z-20 flex items-center justify-between rounded-t-2xl border border-purple-400/35 bg-[#120d22] px-4 py-3 shadow-[0_8px_28px_rgba(168,85,247,0.35)]">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-widest text-purple-200 uppercase">
                <Printer className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
                <span>THERMAL PRINTER · READY</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t(TRANSLATIONS.hero.receiptClose)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-purple-100 transition hover:border-pink-400/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Printer Output Slot Shadow */}
            <div
              aria-hidden="true"
              className="relative z-20 mx-3 h-2 rounded-b-full bg-black shadow-[0_4px_16px_rgba(236,72,153,0.45)]"
            />

            {/* Sliding Receipt Paper */}
            <div className="overflow-hidden px-3 pt-0.5">
              <motion.div
                initial={{ y: -220, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -180, opacity: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 180,
                  damping: 20,
                }}
                className="relative bg-[#0b0814] font-mono text-xs text-purple-50 shadow-[0_24px_60px_rgba(0,0,0,0.9)]"
              >
                <div className="border-x border-purple-300/25 px-6 pb-6 pt-5">
                  {/* Receipt Header */}
                  <div className="border-b border-dashed border-purple-300/25 pb-4 text-center">
                    <h3
                      id="dev-receipt-title"
                      className="text-sm font-bold tracking-[0.18em] text-white uppercase"
                    >
                      {t(TRANSLATIONS.hero.receiptTitle)}
                    </h3>
                    <p className="mt-1 text-[11px] text-pink-300">
                      {t(PROFILE.role)}
                    </p>
                    <p className="mt-1 text-[10px] text-purple-200/65">
                      ORDER #2026-DA · {t(PROFILE.location)}
                    </p>
                  </div>

                  {/* Itemized Tech Stack */}
                  <div className="mt-4 space-y-2 border-b border-dashed border-purple-300/25 pb-4">
                    <div className="flex justify-between text-[10px] tracking-widest text-purple-300/70 uppercase">
                      <span>STACK ITEM</span>
                      <span>SPEC</span>
                    </div>
                    {PROFILE.skills.map((skill, idx) => (
                      <div
                        key={skill.name}
                        className="flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="text-purple-50/90">
                          {String(idx + 1).padStart(2, '0')} {skill.name}
                        </span>
                        <span className="flex-1 border-b border-dotted border-white/15" />
                        <span className="text-pink-300">{skill.level}</span>
                      </div>
                    ))}
                  </div>

                  {/* Now Spinning & Totals */}
                  <div className="mt-4 space-y-2 border-b border-dashed border-purple-300/25 pb-4 text-[11px]">
                    <div className="flex items-center justify-between text-purple-100">
                      <span className="inline-flex items-center gap-1.5 text-purple-300/80">
                        <Disc3 className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
                        NOW SPINNING
                      </span>
                      <span className="font-semibold text-white">
                        {currentTrack.title} — {currentTrack.artist}
                      </span>
                    </div>
                    <div className="flex justify-between text-purple-100">
                      <span className="text-purple-300/80">EXPERIENCE</span>
                      <span>4+ YEARS · 2022–2026</span>
                    </div>
                    <div className="flex justify-between font-bold text-white">
                      <span>CRAFT GUARANTEE</span>
                      <span className="text-pink-300">100% · 60 FPS</span>
                    </div>
                  </div>

                  {/* Decorative Barcode & CTA */}
                  <div className="mt-4 flex flex-col items-center gap-4">
                    <div
                      aria-hidden="true"
                      className="flex h-9 items-stretch gap-[3px] opacity-80"
                    >
                      {BARCODE_WIDTHS.map((w, i) => (
                        <span
                          key={i}
                          className="bg-gradient-to-b from-purple-200 to-pink-300"
                          style={{ width: `${w * 2}px` }}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleJumpToContact}
                      className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase shadow-[0_0_24px_-4px_rgba(236,72,153,0.65)] transition hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
                    >
                      <span>{t(TRANSLATIONS.hero.receiptContactCta)}</span>
                      <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Serrated Zigzag Bottom Edge */}
                <div
                  aria-hidden="true"
                  className="receipt-zigzag h-3.5 w-full bg-transparent"
                />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
