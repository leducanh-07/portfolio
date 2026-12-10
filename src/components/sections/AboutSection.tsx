'use client';

import React, { useRef, useState } from 'react';
import { Briefcase, Cpu, Sparkles } from 'lucide-react';
import { SkillKeyboard3D } from '@/components/sections/SkillKeyboard3D';
import { ScrollReveal, SpotlightCard } from '@/components/ui/MotionPrimitives';
import {
  EditorialHeading,
  ScrambleEyebrow,
  ScrollLitText,
} from '@/components/ui/TextRevealPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import { TRANSLATIONS } from '@/data/translations';
import { gsap, useGSAP } from '@/lib/gsapClient';

export function AboutSection() {
  const { t } = useLanguage();
  const [activeTimelineId, setActiveTimelineId] = useState<string>(
    PROFILE.timeline[0]?.id ?? ''
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const laserBeamRef = useRef<HTMLDivElement | null>(null);
  const laserTipRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const timelineWrap = timelineWrapRef.current;
      const laserBeam = laserBeamRef.current;
      const laserTip = laserTipRef.current;

      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // GPU-only Scroll-Scrubbed Laser Beam & Tip Orb along Timeline
        if (timelineWrap && laserBeam) {
          gsap.fromTo(
            laserBeam,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timelineWrap,
                start: 'top 75%',
                end: 'bottom 65%',
                scrub: 0.6,
              },
            }
          );

          if (laserTip) {
            gsap.fromTo(
              laserTip,
              { y: 0, opacity: 0.2 },
              {
                y: () => Math.max(0, timelineWrap.clientHeight - 48),
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: timelineWrap,
                  start: 'top 75%',
                  end: 'bottom 65%',
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                },
              }
            );
          }

          // Timeline card 3D glide-in (bidirectional play / reverse)
          const timelineCards =
            timelineWrap.querySelectorAll('.timeline-node-card');
          timelineCards.forEach((card) => {
            gsap.fromTo(
              card,
              {
                opacity: 0,
                x: 36,
                rotateY: -8,
                transformPerspective: 1000,
              },
              {
                opacity: 1,
                x: 0,
                rotateY: 0,
                duration: 0.55,
                ease: 'expo.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 85%',
                  end: 'bottom 15%',
                  toggleActions: 'play reverse play reverse',
                },
              }
            );
          });
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-x-clip px-4 py-24 sm:px-6 sm:py-32 lg:px-10"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Eyebrow & Heading */}
        <ScrollReveal className="max-w-3xl">
          <ScrambleEyebrow
            text={t(TRANSLATIONS.about.eyebrow)}
            className="font-mono text-xs font-medium tracking-[0.2em] text-purple-200 uppercase"
          />
          <EditorialHeading
            text={t(TRANSLATIONS.about.heading)}
            className="editorial-heading mt-3 text-4xl text-white sm:text-5xl lg:text-6xl"
          />
          <ScrollLitText
            text={t(PROFILE.aboutLead)}
            className="mt-4 font-serif text-2xl italic text-pink-200 sm:text-3xl"
          />
        </ScrollReveal>

        {/* Narrative Bio + Interactive 3D Mechanical Keyboard + Laser Timeline */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Narrative Bio & Interactive 3D Skill Keyboard */}
          <div className="space-y-8 lg:col-span-6">
            <SpotlightCard className="group space-y-4 rounded-3xl p-6 sm:p-8">
              <div className="relative z-10 space-y-4">
                {PROFILE.aboutBio.map((paragraph, idx) => (
                  <ScrollLitText
                    key={idx}
                    text={t(paragraph)}
                    className="text-base leading-relaxed text-purple-50/90 sm:text-lg sm:leading-relaxed"
                  />
                ))}
              </div>
            </SpotlightCard>

            {/* Interactive 3D Mechanical Skill Keyboard */}
            <div>
              <ScrollReveal className="mb-4 flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-purple-200/80 uppercase">
                <Cpu className="h-4 w-4 text-pink-400" aria-hidden="true" />
                <span>{t(TRANSLATIONS.about.skillsTitle)}</span>
              </ScrollReveal>

              <SkillKeyboard3D />
            </div>
          </div>

          {/* Right: Scroll-Scrubbed Laser Beam Journey Timeline */}
          <div className="lg:col-span-6">
            <ScrollReveal className="mb-4 flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-purple-200/80 uppercase">
              <Briefcase className="h-4 w-4 text-purple-300" aria-hidden="true" />
              <span>{t(TRANSLATIONS.about.timelineTitle)}</span>
            </ScrollReveal>

            <div ref={timelineWrapRef} className="relative space-y-4">
              {/* Background static track */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 left-5 top-6 w-[2px] rounded-full bg-white/10"
              />
              {/* Scroll-scrubbed Laser Beam */}
              <div
                ref={laserBeamRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 left-5 top-6 w-[2px] origin-top rounded-full bg-gradient-to-b from-purple-400 via-fuchsia-400 to-pink-500 shadow-[0_0_16px_rgba(236,72,153,0.85)] will-change-transform"
              />
              {/* Glowing Laser Tip Orb */}
              <div
                ref={laserTipRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-[15px] top-6 h-3 w-3 rounded-full bg-pink-300 shadow-[0_0_18px_4px_rgba(236,72,153,0.9)] will-change-transform"
              />

              {PROFILE.timeline.map((item) => {
                const isSelected = item.id === activeTimelineId;
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveTimelineId(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveTimelineId(item.id);
                      }
                    }}
                    className={`timeline-node-card relative ml-10 cursor-pointer rounded-3xl border p-5 transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 sm:p-6 ${
                      isSelected
                        ? 'glass-card border-pink-400/55 shadow-[0_0_36px_-10px_rgba(236,72,153,0.5)]'
                        : 'glass-card border-purple-300/20 opacity-90 hover:border-purple-400/45 hover:opacity-100'
                    }`}
                  >
                    {/* Timeline Node Dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] top-7 flex h-3 w-3 items-center justify-center rounded-full border transition ${
                        isSelected
                          ? 'border-pink-200 bg-pink-500 shadow-[0_0_14px_#ec4899]'
                          : 'border-purple-400/70 bg-[#0d0a18]'
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/30 bg-purple-500/15 px-3 py-0.5 font-mono text-xs text-purple-100">
                        <Sparkles
                          className="h-3 w-3 text-pink-400"
                          aria-hidden="true"
                        />
                        {item.period}
                      </span>
                      <span className="font-mono text-xs text-purple-200/80">
                        {item.organization}
                      </span>
                    </div>

                    <h3 className="mt-3 font-sans text-lg font-bold tracking-tight text-white sm:text-xl">
                      {t(item.title)}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-purple-50/85">
                      {t(item.description)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
