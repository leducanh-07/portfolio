'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/data/profile';
import { TRANSLATIONS } from '@/data/translations';
import type { LocalizedText } from '@/types/portfolio';

interface KeyMeta {
  keyChar: string;
  quip: LocalizedText;
}

const KEY_META_BY_SKILL: Record<string, KeyMeta> = {
  'Next.js': {
    keyChar: 'N',
    quip: {
      en: 'App Router, streaming SSR, and zero-jank production bundles.',
      vi: 'App Router, streaming SSR và tốc độ tải cực nhanh.',
    },
  },
  TypeScript: {
    keyChar: 'T',
    quip: {
      en: 'Strict types so bugs fail at compile time, never in prod.',
      vi: 'Kiểu dữ liệu chặt chẽ để lỗi bị chặn ngay từ lúc code.',
    },
  },
  React: {
    keyChar: 'R',
    quip: {
      en: 'Composable hooks, concurrent rendering, and clean state graphs.',
      vi: 'Hooks mạch lạc, render tối ưu và luồng state gọn gàng.',
    },
  },
  'Tailwind CSS': {
    keyChar: 'W',
    quip: {
      en: 'Three-layer design tokens forged into responsive dark interfaces.',
      vi: 'Hệ thống token 3 lớp biến hóa mượt trên mọi kích thước màn hình.',
    },
  },
  'Framer Motion': {
    keyChar: 'F',
    quip: {
      en: 'Spring physics & tactile gestures tuned for 60fps fluidity.',
      vi: 'Vật lý lò xo và cử chỉ chạm tinh chỉnh ở mức 60fps.',
    },
  },
  'Web Audio API': {
    keyChar: 'A',
    quip: {
      en: 'Real-time AnalyserNode FFT visualizers & synthesized DSP sound.',
      vi: 'Phân tích tần số âm thanh thực và tổng hợp sóng DSP trực tiếp.',
    },
  },
  'Node.js': {
    keyChar: 'J',
    quip: {
      en: 'Resilient APIs, asset pipelines, and fast build tooling.',
      vi: 'API ổn định, xử lý dữ liệu và công cụ build tốc độ cao.',
    },
  },
  'UI/Motion Design': {
    keyChar: 'U',
    quip: {
      en: 'Editorial typography meets nocturnal neon atmospheres.',
      vi: 'Typography biên tập hòa quyện cùng sắc thái neon huyền ảo.',
    },
  },
};

function getWebAudioCtor(): (new () => globalThis.AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: new () => globalThis.AudioContext;
    webkitAudioContext?: new () => globalThis.AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export function SkillKeyboard3D() {
  const { t } = useLanguage();
  const [selectedSkillName, setSelectedSkillName] = useState<string>(
    PROFILE.skills[0]?.name ?? 'Next.js'
  );
  const [pressedSkillName, setPressedSkillName] = useState<string | null>(null);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);

  const audioCtxRef = useRef<globalThis.AudioContext | null>(null);
  const releaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSoundEnabledRef = useRef<boolean>(true);

  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  useEffect(() => {
    return () => {
      if (releaseTimerRef.current) {
        clearTimeout(releaseTimerRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
    };
  }, []);

  const playMechanicalClick = useCallback(() => {
    if (!isSoundEnabledRef.current) return;
    const AudioCtor = getWebAudioCtor();
    if (!AudioCtor) return;

    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;

      // Short low mechanical switch thock
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.032);
      oscGain.gain.setValueAtTime(0.14, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.038);

      // Crisp switch click transient
      const bufferSize = Math.floor(ctx.sampleRate * 0.015);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2400;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore Web Audio errors in headless/test environments
    }
  }, []);

  const triggerKeyPress = useCallback(
    (skillName: string, withSound = true) => {
      setSelectedSkillName(skillName);
      setPressedSkillName(skillName);

      if (withSound) {
        playMechanicalClick();
      }

      if (releaseTimerRef.current) {
        clearTimeout(releaseTimerRef.current);
      }
      releaseTimerRef.current = setTimeout(() => {
        setPressedSkillName(null);
      }, 170);
    },
    [playMechanicalClick]
  );

  // Listen for real physical keyboard presses (N, T, R, W, F, A, J, U)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName?.toUpperCase();
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        active?.isContentEditable
      ) {
        return;
      }

      const pressedChar = event.key.toUpperCase();
      const matchedSkill = PROFILE.skills.find(
        (skill) => KEY_META_BY_SKILL[skill.name]?.keyChar === pressedChar
      );
      if (matchedSkill) {
        triggerKeyPress(matchedSkill.name, true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerKeyPress]);

  const activeSkill =
    PROFILE.skills.find((s) => s.name === selectedSkillName) ?? PROFILE.skills[0];
  const activeMeta = KEY_META_BY_SKILL[activeSkill.name];

  return (
    <div
      data-testid="skill-keyboard-3d"
      className="glass-card relative overflow-hidden rounded-3xl border border-purple-400/25 p-5 sm:p-6"
    >
      {/* Keyboard Bezel Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] tracking-wider text-purple-200/80">
          {t(TRANSLATIONS.about.keyboardHint)}
        </span>

        <button
          type="button"
          onClick={() => setIsSoundEnabled((prev) => !prev)}
          aria-label="Toggle keyboard sound"
          aria-pressed={isSoundEnabled}
          className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-purple-100 transition hover:border-pink-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {isSoundEnabled ? (
            <>
              <Volume2 className="h-3 w-3 text-pink-400" aria-hidden="true" />
              <span>{t(TRANSLATIONS.about.keyboardSoundOn)}</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>{t(TRANSLATIONS.about.keyboardSoundOff)}</span>
            </>
          )}
        </button>
      </div>

      {/* Tactile 3D Mechanical Keycap Matrix */}
      <div className="rounded-2xl border border-purple-400/20 bg-[#05040a]/90 p-3.5 shadow-inner sm:p-4">
        <div className="grid grid-cols-2 gap-3 pb-1.5 sm:grid-cols-4">
          {PROFILE.skills.map((skill) => {
            const meta = KEY_META_BY_SKILL[skill.name];
            const isSelected = skill.name === activeSkill.name;
            const isPressed = skill.name === pressedSkillName;

            return (
              <button
                key={skill.name}
                type="button"
                data-pressed={isPressed ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
                onMouseEnter={() => setSelectedSkillName(skill.name)}
                onClick={() => triggerKeyPress(skill.name, true)}
                className={`keycap-3d group relative flex min-h-[76px] flex-col justify-between rounded-xl border px-3 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  isSelected
                    ? 'border-pink-400/70 bg-gradient-to-b from-[#1f1336] to-[#120b22] text-white'
                    : 'border-purple-300/20 bg-gradient-to-b from-[#151126] to-[#0b0816] text-purple-100'
                }`}
              >
                {/* Top row: Key legend + RGB indicator dot */}
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border font-mono text-[10px] font-bold ${
                      isSelected
                        ? 'border-pink-400/60 bg-pink-500/20 text-pink-200'
                        : 'border-white/15 bg-white/[0.04] text-purple-200/75'
                    }`}
                  >
                    {meta?.keyChar ?? skill.name[0]}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full transition ${
                      isSelected
                        ? 'bg-pink-400 shadow-[0_0_8px_#f472b6]'
                        : 'bg-purple-400/35 group-hover:bg-purple-300'
                    }`}
                  />
                </div>

                {/* Bottom row: Skill Name */}
                <span className="mt-2 block text-xs font-bold leading-tight tracking-tight text-white sm:text-[13px]">
                  {skill.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Key Readout Console */}
      <div
        aria-live="polite"
        className="mt-4 flex flex-col gap-1.5 rounded-2xl border border-purple-300/20 bg-purple-950/25 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-pink-300">
              [{activeMeta?.keyChar ?? activeSkill.name[0]}] {activeSkill.name}
            </span>
            <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 font-mono text-[10px] text-purple-100">
              {activeSkill.level}
            </span>
          </div>
          {activeMeta && (
            <p className="mt-1 text-xs leading-relaxed text-purple-50/85 sm:text-sm">
              {t(activeMeta.quip)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
