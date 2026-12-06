'use client';

import React, { useEffect, useRef } from 'react';
import { useAudio } from '@/context/AudioContext';

const BAR_COUNT = 40;
const HALF_BARS = BAR_COUNT / 2;
const FREQ_LABELS = ['60Hz', '250Hz', '1kHz', '4kHz', '16kHz'];

export interface AudioVisualizerCanvasProps {
  variant?: 'strip' | 'full';
  className?: string;
}

function getLedSegmentColor(segRatio: number): string {
  if (segRatio >= 0.92) return 'rgba(253, 242, 248, 0.96)'; // Hot white-pink peak core
  if (segRatio >= 0.78) return 'rgba(244, 114, 182, 0.94)'; // Neon pink
  if (segRatio >= 0.44) return 'rgba(217, 70, 239, 0.88)'; // Electric fuchsia
  return 'rgba(139, 92, 246, 0.82)'; // Deep neon violet
}

export function AudioVisualizerCanvas({
  variant = 'strip',
  className = '',
}: AudioVisualizerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedHeightsRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const peakCapsRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const peakHoldFramesRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const { isPlaying, getFrequencyData } = useAudio();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isStrip = variant === 'strip';
    let width = canvas.clientWidth || (isStrip ? 520 : 720);
    let height = canvas.clientHeight || (isStrip ? 56 : 300);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const resize = () => {
      width = canvas.clientWidth || (isStrip ? 520 : 720);
      height = canvas.clientHeight || (isStrip ? 56 : 300);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const drawBarsFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const freq = getFrequencyData();
      const smoothed = smoothedHeightsRef.current;
      const caps = peakCapsRef.current;
      const holds = peakHoldFramesRef.current;

      const segH = isStrip ? 2.5 : 4;
      const segGap = isStrip ? 1.5 : 2;
      const segStep = segH + segGap;

      const baselineY = isStrip ? height * 0.88 : height * 0.74;
      const maxBarHeight = isStrip ? height * 0.74 : height * 0.62;
      const maxReflectionHeight = isStrip ? 0 : height * 0.19;

      const usableWidth = isStrip ? width * 0.96 : Math.min(width * 0.94, 720);
      const startX = (width - usableWidth) / 2;
      const slotW = usableWidth / BAR_COUNT;
      const barW = Math.max(2.5, Math.min(isStrip ? 7 : 11, slotW * 0.64));
      const idleMinPx = isStrip ? segStep : segStep * 2;
      const maxSegments = Math.max(1, Math.floor(maxBarHeight / segStep));

      // Faint electronic dB reference dashed horizontal grid (full studio view)
      if (!isStrip) {
        ctx.save();
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.09)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        for (let lvl = 1; lvl <= 4; lvl += 1) {
          const gridY = Math.round(baselineY - (maxBarHeight * lvl) / 4) + 0.5;
          ctx.beginPath();
          ctx.moveTo(startX, gridY);
          ctx.lineTo(startX + usableWidth, gridY);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Crisp neon floor baseline
      ctx.beginPath();
      ctx.moveTo(startX, baselineY);
      ctx.lineTo(startX + usableWidth, baselineY);
      ctx.strokeStyle = isPlaying
        ? 'rgba(236, 72, 153, 0.45)'
        : 'rgba(168, 85, 247, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      for (let i = 0; i < BAR_COUNT; i += 1) {
        // Symmetric distance from center: 0 at center, HALF_BARS - 1 at outer wings
        const distFromCenter =
          i < HALF_BARS ? HALF_BARS - 1 - i : i - HALF_BARS;
        const normDist = distFromCenter / Math.max(1, HALF_BARS - 1);

        let targetNorm = 0.08;
        if (isPlaying) {
          if (freq && freq.length > 0) {
            const binIdx = Math.min(
              freq.length - 1,
              Math.floor(normDist * Math.min(28, freq.length * 0.65))
            );
            const rawVal = freq[binIdx] / 255;
            const centerWeight = 1.08 - normDist * 0.32;
            targetNorm = Math.max(0.08, Math.min(1, rawVal * centerWeight));
          } else {
            const waveA = Math.sin(timeMs * 0.0055 - normDist * 4.2);
            const waveB = Math.cos(timeMs * 0.0082 + distFromCenter * 0.75);
            const envelope = 1 - normDist * 0.48;
            targetNorm = Math.max(
              0.12,
              Math.min(0.94, (0.45 + waveA * 0.25 + waveB * 0.16) * envelope)
            );
          }
        }

        const targetPx = Math.max(idleMinPx, targetNorm * maxBarHeight);
        const currentPx = smoothed[i] || idleMinPx;
        const lerpRate = targetPx > currentPx ? 0.3 : 0.15;
        const nextPx = currentPx + (targetPx - currentPx) * lerpRate;
        smoothed[i] = nextPx;

        // Gravity peak-hold cap
        if (nextPx >= caps[i]) {
          caps[i] = nextPx;
          holds[i] = 12;
        } else if (holds[i] > 0) {
          holds[i] -= 1;
        } else {
          caps[i] = Math.max(nextPx, caps[i] - (isStrip ? 0.65 : 1.4));
        }

        const x = startX + i * slotW + (slotW - barW) / 2;

        // Subtle unlit LED matrix column rack silhouette (full mode)
        if (!isStrip) {
          ctx.fillStyle = 'rgba(168, 85, 247, 0.045)';
          for (let s = 0; s < maxSegments; s += 1) {
            const segY = baselineY - (s + 1) * segStep;
            ctx.fillRect(x, segY, barW, segH);
          }
        }

        // Lit segmented electronic LED blocks
        const litSegments = Math.max(1, Math.floor(nextPx / segStep));
        const activeCount = Math.min(maxSegments, litSegments);

        for (let s = 0; s < activeCount; s += 1) {
          const segRatio = (s + 1) / Math.max(1, maxSegments);
          const segY = baselineY - (s + 1) * segStep;
          ctx.fillStyle = getLedSegmentColor(segRatio);
          ctx.fillRect(x, segY, barW, segH);
        }

        // Crisp luminous floating peak-hold LED capsule
        if (isPlaying && caps[i] > segStep) {
          const capY = Math.max(1, baselineY - caps[i] - (isStrip ? 3 : 4));
          ctx.fillStyle = '#fdf4ff';
          ctx.fillRect(x, capY, barW, isStrip ? 2 : 2.5);
        }

        // Segmented mirrored floor reflection (full spectrum mode only)
        if (!isStrip && maxReflectionHeight > 0) {
          const reflSegments = Math.min(
            Math.floor(maxReflectionHeight / segStep),
            Math.max(1, Math.floor(activeCount * 0.36))
          );
          for (let r = 0; r < reflSegments; r += 1) {
            const fade = Math.max(0, 0.2 - r * 0.032);
            const reflY = baselineY + 3 + r * segStep;
            ctx.fillStyle = `rgba(217, 70, 239, ${fade.toFixed(3)})`;
            ctx.fillRect(x, reflY, barW, segH);
          }
        }
      }

      // Crisp monospace frequency ruler along bottom of studio analyzer
      if (!isStrip) {
        ctx.save();
        ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = 'rgba(216, 180, 254, 0.42)';
        ctx.textAlign = 'center';
        const labelY = Math.min(height - 6, baselineY + maxReflectionHeight + 14);
        for (let idx = 0; idx < FREQ_LABELS.length; idx += 1) {
          const frac = (idx + 0.5) / FREQ_LABELS.length;
          const labelX = startX + usableWidth * frac;
          ctx.fillText(FREQ_LABELS[idx], labelX, labelY);
        }
        ctx.restore();
      }
    };

    drawBarsFrame(0);

    if (isPlaying && !prefersReducedMotion) {
      const loop = (timeMs: number) => {
        drawBarsFrame(timeMs);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        resize();
        drawBarsFrame(performance.now());
      });
      resizeObserver.observe(canvas);
    }

    window.addEventListener('resize', resize);
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', resize);
    };
  }, [getFrequencyData, isPlaying, variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="audio-visualizer-canvas"
      data-variant={variant}
      data-style="electronic-led"
      className={`pointer-events-none block h-full w-full ${className}`.trim()}
    />
  );
}
