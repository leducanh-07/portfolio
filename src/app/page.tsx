'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { FloatingMiniPlayer } from '@/components/audio/FloatingMiniPlayer';
import { MysticalBackdrop } from '@/components/background/MysticalBackdrop';
import { SwarmIntro } from '@/components/intro/SwarmIntro';
import { Navbar } from '@/components/layout/Navbar';
import { AboutSection } from '@/components/sections/AboutSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { EntertainmentSection } from '@/components/sections/EntertainmentSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { LabSection } from '@/components/sections/LabSection';
import { OpeningPortalStage } from '@/components/sections/OpeningPortalStage';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';

const INTRO_STORAGE_KEY = 'ducanh_portfolio_intro_seen';
const INTRO_STORAGE_EVENT = 'ducanh-intro-storage';

export default function HomePage() {
  const [replayKey, setReplayKey] = useState(0);
  const [isMusicStageVisible, setIsMusicStageVisible] = useState(true);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (
      typeof document === 'undefined' ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const stageEl = document.getElementById('music-stage');
    if (!stageEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsMusicStageVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(stageEl);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(INTRO_STORAGE_KEY);
      } catch {
        // Ignore storage failures in restricted contexts
      }

      window.dispatchEvent(new Event(INTRO_STORAGE_EVENT));

      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    setReplayKey((prev) => prev + 1);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-transparent text-slate-100">
      {/* Top Glowing Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed left-0 right-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-purple-500 via-fuchsia-400 to-pink-500 shadow-[0_0_14px_rgba(236,72,153,0.85)]"
      />
      <MysticalBackdrop />
      <SwarmIntro key={replayKey} replayKey={replayKey} />
      <Navbar />

      <main className="relative z-10">
        <OpeningPortalStage />
        <HeroSection />
        <ProjectsSection />
        <ServicesSection />
        <LabSection />
        <AboutSection />
        <TestimonialsSection />
        <EntertainmentSection />
        <ContactSection onReplayIntro={handleReplayIntro} />
      </main>

      <FloatingMiniPlayer isMusicStageVisible={isMusicStageVisible} />
    </div>
  );
}
