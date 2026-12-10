'use client';

import React, { useEffect, useRef } from 'react';
import { useAudio } from '@/context/AudioContext';

const BAR_COUNT = 40;
const HALF_BARS = BAR_COUNT / 2;
const FREQ_LABELS = ['45Hz', '180Hz', '750Hz', '3kHz', '14kHz'];

export interface AudioVisualizerCanvasProps {
  variant?: 'strip' | 'full';
  className?: string;
}

function getLedSegmentColor(segRatio: number, isKickHot: boolean): string {
  if (isKickHot && segRatio >= 0.78) return 'rgba(255, 255, 255, 0.98)';
  if (segRatio >= 0.9) return 'rgba(253, 242, 248, 0.96)'; // Hot white-pink peak core
  if (segRatio >= 0.74) return 'rgba(244, 114, 182, 0.95)'; // Neon pink
  if (segRatio >= 0.42) return 'rgba(217, 70, 239, 0.9)'; // Electric fuchsia
  return 'rgba(139, 92, 246, 0.84)'; // Deep neon violet
}

function computeLogBands(freq: Uint8Array): Float32Array {
  const bands = new Float32Array(HALF_BARS);
  const nyquist = 22050;
  const binHz = nyquist / Math.max(1, freq.length);

  for (let b = 0; b < HALF_BARS; b += 1) {
    const fLow = 45 * Math.pow(14000 / 45, b / HALF_BARS);
    const fHigh = 45 * Math.pow(14000 / 45, (b + 1) / HALF_BARS);
    const binStart = Math.max(1, Math.min(freq.length - 1, Math.floor(fLow / binHz)));
    const binEnd = Math.max(
      binStart,
      Math.min(freq.length - 1, Math.ceil(fHigh / binHz))
    );

    let sum = 0;
    let peak = 0;
    let count = 0;
    for (let k = binStart; k <= binEnd; k += 1) {
      const val = freq[k] / 255;
      sum += val;
      if (val > peak) peak = val;
      count += 1;
    }

    const avg = count > 0 ? sum / count : 0;
    const blended = avg * 0.6 + peak * 0.4;
    const tiltGain = 1 + (b / Math.max(1, HALF_BARS - 1)) * 0.42;
    bands[b] = Math.min(1, Math.pow(blended * tiltGain, 1.32));
  }

  return bands;
}

export function AudioVisualizerCanvas({
  variant = 'strip',
  className = '',
}: AudioVisualizerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedHeightsRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const peakCapsRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const peakHoldFramesRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const peakVelRef = useRef<Float32Array>(new Float32Array(BAR_COUNT));
  const bassAvgRef = useRef<number>(0.2);
  const kickPulseRef = useRef<number>(0);
  const rollingPeakRef = useRef<number>(0.65);

  const { isPlaying, getFrequencyData, getTimeDomainData } = useAudio();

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
      const pcm = !isStrip && isPlaying ? getTimeDomainData() : null;
      const smoothed = smoothedHeightsRef.current;
      const caps = peakCapsRef.current;
      const holds = peakHoldFramesRef.current;
      const peakVel = peakVelRef.current;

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

      // Compute logarithmic bands & kick spectral flux when real audio is playing
      let logBands: Float32Array | null = null;
      let hasLiveSignal = false;

      if (isPlaying && freq && freq.length > 0) {
        let energyCheck = 0;
        for (let k = 0; k < Math.min(24, freq.length); k += 1) {
          energyCheck += freq[k];
        }
        if (energyCheck > 8) {
          hasLiveSignal = true;
          logBands = computeLogBands(freq);

          let maxBand = 0.01;
          for (let b = 0; b < HALF_BARS; b += 1) {
            if (logBands[b] > maxBand) maxBand = logBands[b];
          }
          rollingPeakRef.current = Math.max(
            0.48,
            maxBand > rollingPeakRef.current
              ? rollingPeakRef.current * 0.6 + maxBand * 0.4
              : rollingPeakRef.current * 0.994
          );

          const instantBass =
            (logBands[0] + logBands[1] + logBands[2] + logBands[3]) * 0.25;
          bassAvgRef.current = bassAvgRef.current * 0.93 + instantBass * 0.07;

          if (
            instantBass > bassAvgRef.current * 1.15 &&
            instantBass > 0.22
          ) {
            const delta = instantBass - bassAvgRef.current;
            kickPulseRef.current = Math.max(
              kickPulseRef.current,
              Math.min(1, delta * 3.4 + 0.46)
            );
          } else {
            kickPulseRef.current *= 0.84;
          }
        }
      }

      if (isPlaying && !hasLiveSignal) {
        // Synthetic 128 BPM kick envelope when MediaElement FFT is unavailable (e.g. synth fallback)
        const beatPhase = (timeMs % 468.75) / 468.75;
        kickPulseRef.current = Math.max(0, Math.pow(1 - beatPhase, 3.2) * 0.82);
      } else if (!isPlaying) {
        kickPulseRef.current *= 0.8;
      }

      const kickPulse = kickPulseRef.current;

      // Center-out kick shockwave radial flare (full studio view)
      if (!isStrip && isPlaying && kickPulse > 0.08) {
        const flareRadius = usableWidth * (0.28 + kickPulse * 0.22);
        const flareGrad = ctx.createRadialGradient(
          width / 2,
          baselineY,
          4,
          width / 2,
          baselineY,
          flareRadius
        );
        flareGrad.addColorStop(
          0,
          `rgba(236, 72, 153, ${(kickPulse * 0.28).toFixed(3)})`
        );
        flareGrad.addColorStop(
          0.55,
          `rgba(168, 85, 247, ${(kickPulse * 0.14).toFixed(3)})`
        );
        flareGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(
          width / 2 - flareRadius,
          baselineY - maxBarHeight,
          flareRadius * 2,
          maxBarHeight + maxReflectionHeight
        );
      }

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

      // Subtle Live Audio Oscilloscope Ribbon hovering behind upper LED matrix (full mode)
      if (!isStrip && isPlaying && pcm && pcm.length > 0) {
        ctx.save();
        const scopeCenterY = baselineY - maxBarHeight * 0.72;
        const scopeAmp = maxBarHeight * (0.14 + kickPulse * 0.08);
        const step = Math.max(1, Math.floor(pcm.length / 96));

        ctx.beginPath();
        let started = false;
        for (let idx = 0; idx < pcm.length; idx += step) {
          const px = startX + (idx / Math.max(1, pcm.length - 1)) * usableWidth;
          const normSample = (pcm[idx] - 128) / 128;
          const py = scopeCenterY + normSample * scopeAmp;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.strokeStyle = `rgba(244, 114, 182, ${(0.28 + kickPulse * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      }

      // Crisp neon floor baseline (brightens on kick drop)
      ctx.beginPath();
      ctx.moveTo(startX, baselineY);
      ctx.lineTo(startX + usableWidth, baselineY);
      ctx.strokeStyle = isPlaying
        ? `rgba(236, 72, 153, ${(0.42 + kickPulse * 0.45).toFixed(3)})`
        : 'rgba(168, 85, 247, 0.18)';
      ctx.lineWidth = isPlaying && kickPulse > 0.35 ? 1.5 : 1;
      ctx.stroke();

      for (let i = 0; i < BAR_COUNT; i += 1) {
        // Symmetric distance from center: 0 at center (sub-bass/kick), HALF_BARS - 1 at wings (hi-hats)
        const distFromCenter =
          i < HALF_BARS ? HALF_BARS - 1 - i : i - HALF_BARS;
        const normDist = distFromCenter / Math.max(1, HALF_BARS - 1);

        let targetNorm = 0.08;
        if (isPlaying) {
          if (logBands) {
            const normalizedBand = logBands[distFromCenter] / rollingPeakRef.current;
            const kickBoost = normDist < 0.24 ? kickPulse * 0.14 : 0;
            targetNorm = Math.max(0.08, Math.min(1, normalizedBand + kickBoost));
          } else {
            const subPulse = normDist < 0.32 ? kickPulse * (1 - normDist * 2.2) : 0;
            const waveA = Math.sin(timeMs * 0.0068 - normDist * 4.4);
            const waveB = Math.cos(timeMs * 0.011 + distFromCenter * 0.8);
            const envelope = 1 - normDist * 0.45;
            targetNorm = Math.max(
              0.1,
              Math.min(0.95, (0.36 + waveA * 0.22 + waveB * 0.15) * envelope + subPulse)
            );
          }
        }

        const targetPx = Math.max(idleMinPx, targetNorm * maxBarHeight);
        const currentPx = smoothed[i] || idleMinPx;
        // Fast punchy attack (0.68) on beats + smooth physical release (0.17)
        const lerpRate = targetPx > currentPx ? 0.68 : 0.17;
        const nextPx = currentPx + (targetPx - currentPx) * lerpRate;
        smoothed[i] = nextPx;

        // Weighted peak-hold cap with real downward gravity acceleration
        if (nextPx >= caps[i]) {
          caps[i] = nextPx;
          holds[i] = 10;
          peakVel[i] = 0;
        } else if (holds[i] > 0) {
          holds[i] -= 1;
        } else {
          peakVel[i] += isStrip ? 0.12 : 0.24;
          caps[i] = Math.max(nextPx, caps[i] - peakVel[i]);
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
        const isKickHot = normDist < 0.24 && kickPulse > 0.25;

        for (let s = 0; s < activeCount; s += 1) {
          const segRatio = (s + 1) / Math.max(1, maxSegments);
          const segY = baselineY - (s + 1) * segStep;
          ctx.fillStyle = getLedSegmentColor(segRatio, isKickHot);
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
            const fade = Math.max(0, 0.22 - r * 0.032);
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
        ctx.fillStyle = 'rgba(216, 180, 254, 0.45)';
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
  }, [getFrequencyData, getTimeDomainData, isPlaying, variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="audio-visualizer-canvas"
      data-variant={variant}
      data-style="electronic-led"
      data-beat-reactive="true"
      className={`pointer-events-none block h-full w-full ${className}`.trim()}
    />
  );
}
