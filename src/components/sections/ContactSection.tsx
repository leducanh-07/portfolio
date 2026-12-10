'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import {
  BlurSlideText,
  EditorialHeading,
  ScrambleEyebrow,
} from '@/components/ui/TextRevealPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import { TRANSLATIONS } from '@/data/translations';
import { gsap, useGSAP } from '@/lib/gsapClient';
import type { ContactSectionProps } from '@/types/portfolio';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ onReplayIntro }: ContactSectionProps) {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useGSAP(
    () => {
      const heading = headingRef.current;
      const section = sectionRef.current;
      if (!heading || !section) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          heading,
          { y: 20, scale: 0.97, opacity: 0.7 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorKey, setErrorKey] = useState<'required' | 'email' | 'send' | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    let didCopy = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        didCopy = true;
      } catch {
        // Clipboard API may be blocked in non-HTTPS or headless contexts
      }
    }

    if (!didCopy && typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = PROFILE.email;
      textarea.readOnly = true;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      textarea.style.pointerEvents = 'none';

      const selection = document.getSelection();
      const previousRange =
        selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
      const activeElement =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      document.body.appendChild(textarea);

      try {
        textarea.focus({ preventScroll: true });
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        didCopy = document.execCommand('copy');
      } catch {
        didCopy = false;
      } finally {
        textarea.remove();
        if (selection) {
          selection.removeAllRanges();
          if (previousRange) {
            selection.addRange(previousRange);
          }
        }
        if (activeElement && activeElement.isConnected) {
          activeElement.focus({ preventScroll: true });
        }
      }
    }

    if (!didCopy) {
      return;
    }

    setCopied(true);
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = setTimeout(() => {
      setCopied(false);
    }, 2400);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorKey('required');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorKey('email');
      return;
    }

    const formspreeEndpoint =
      process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT?.trim() || '';
    const web3FormsKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim() || '';

    if (!formspreeEndpoint && !web3FormsKey) {
      setErrorKey(null);
      setIsSubmitted(true);
      return;
    }

    setErrorKey(null);
    setIsSubmitting(true);

    const submitRemote = async () => {
      try {
        const endpoint =
          formspreeEndpoint || 'https://api.web3forms.com/submit';
        const payload = formspreeEndpoint
          ? {
              name: trimmedName,
              email: trimmedEmail,
              message: trimmedMessage,
            }
          : {
              access_key: web3FormsKey,
              subject: `Portfolio Inquiry from ${trimmedName}`,
              name: trimmedName,
              email: trimmedEmail,
              message: trimmedMessage,
            };

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          setErrorKey('send');
          return;
        }

        setIsSubmitted(true);
      } catch {
        setErrorKey('send');
      } finally {
        setIsSubmitting(false);
      }
    };

    void submitRemote();
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrorKey(null);
    setIsSubmitting(false);
    setIsSubmitted(false);
  };

  const errorMessage =
    errorKey === 'required'
      ? t(TRANSLATIONS.contact.validationRequired)
      : errorKey === 'email'
        ? t(TRANSLATIONS.contact.validationEmail)
        : errorKey === 'send'
          ? t(TRANSLATIONS.contact.sendError)
          : null;

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative overflow-x-clip px-4 pb-12 pt-24 sm:px-6 sm:pt-32 lg:px-10"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Editorial CTA */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <ScrambleEyebrow
                text={t(TRANSLATIONS.contact.eyebrow)}
                className="font-mono text-xs font-medium tracking-[0.2em] text-pink-300 uppercase"
              />
              <EditorialHeading
                ref={headingRef}
                text={t(TRANSLATIONS.contact.heading)}
                className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl"
              />
              <BlurSlideText
                text={t(TRANSLATIONS.contact.subtitle)}
                className="mt-4 text-base leading-relaxed text-purple-50/85 sm:text-lg"
              />

              {/* Direct Email Copy Pill */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#0d0a18]/80 px-4 py-2.5 font-mono text-xs text-purple-100 transition hover:border-purple-400/50 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
                  <span>{PROFILE.email}</span>
                </a>

                <MagneticButton>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 rounded-full border border-pink-400/35 bg-gradient-to-r from-purple-600/25 to-pink-600/25 px-4 py-2.5 font-mono text-xs font-medium text-white transition hover:border-pink-400/65 hover:from-purple-600/40 hover:to-pink-600/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-emerald-300"
                          aria-hidden="true"
                        />
                        <span>{t(TRANSLATIONS.contact.copied)}</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5 text-purple-300"
                          aria-hidden="true"
                        />
                        <span>{t(TRANSLATIONS.contact.copyEmail)}</span>
                      </>
                    )}
                  </button>
                </MagneticButton>
              </div>
            </div>

            {/* Social Links */}
            <div className="mt-10 flex flex-wrap gap-3">
              {PROFILE.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-purple-400/40 hover:text-white"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right Glassmorphic Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="glass-card mystical-glow rounded-3xl p-6 sm:p-8">
              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
                    <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-sans text-2xl font-bold text-white">
                    {t(TRANSLATIONS.contact.submittedTitle)}
                  </h3>
                  <p className="mt-2 max-w-md text-base text-purple-50/85">
                    {t(TRANSLATIONS.contact.submittedBody)}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 rounded-full border border-purple-300/30 bg-white/5 px-5 py-2.5 font-mono text-xs font-medium text-purple-100 transition hover:border-pink-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  >
                    {t(TRANSLATIONS.contact.sendAnother)}
                  </button>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block font-mono text-xs tracking-wider text-slate-300 uppercase"
                      >
                        {t(TRANSLATIONS.contact.formNameLabel)}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t(TRANSLATIONS.contact.formNamePlaceholder)}
                        className="w-full rounded-2xl border border-purple-300/20 bg-[#06050b]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-pink-400/60 focus:outline-none focus:ring-2 focus:ring-pink-400/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block font-mono text-xs tracking-wider text-slate-300 uppercase"
                      >
                        {t(TRANSLATIONS.contact.formEmailLabel)}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t(TRANSLATIONS.contact.formEmailPlaceholder)}
                        className="w-full rounded-2xl border border-purple-300/20 bg-[#06050b]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-pink-400/60 focus:outline-none focus:ring-2 focus:ring-pink-400/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block font-mono text-xs tracking-wider text-slate-300 uppercase"
                    >
                      {t(TRANSLATIONS.contact.formMessageLabel)}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t(
                        TRANSLATIONS.contact.formMessagePlaceholder
                      )}
                      className="w-full resize-none rounded-2xl border border-purple-300/20 bg-[#06050b]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-pink-400/60 focus:outline-none focus:ring-2 focus:ring-pink-400/20"
                    />
                  </div>

                  {errorMessage && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200"
                    >
                      {errorMessage}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <MagneticButton>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_-4px_rgba(236,72,153,0.65)] transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 disabled:cursor-not-allowed disabled:opacity-65"
                      >
                        <span>
                          {isSubmitting
                            ? t(TRANSLATIONS.contact.sending)
                            : t(TRANSLATIONS.contact.sendMessage)}
                        </span>
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>

        {/* Minimalist Footer */}
        <footer className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="font-mono text-xs text-slate-400">
            {t(TRANSLATIONS.contact.copyright)}
          </p>

          <button
            type="button"
            onClick={() => onReplayIntro?.()}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-pink-400/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <RotateCcw className="h-3 w-3 text-purple-300" aria-hidden="true" />
            <span>{t(TRANSLATIONS.contact.replayIntro)}</span>
          </button>
        </footer>
      </div>
    </section>
  );
}
