import { describe, expect, it } from 'vitest';
import { TRACKS } from '@/data/entertainment';
import { getActiveLrcIndex, formatTime, parseLrc } from '@/lib/lrcParser';

describe('lrcParser', () => {
  describe('parseLrc', () => {
    it('parses [mm:ss.xx], [mm:ss.xxx], and [mm:ss] timestamps and ignores metadata tags', () => {
      const sampleLrc = `
[ti:Test Track]
[ar:Test Artist]
[al:Test Album]
[by:Tester]
[length:02:31]
[00:01.10]First line
[00:05.250]Second line with milliseconds
[00:10]Third line without fraction
[00:15.00]
[00:20.00](Instrumental Outro)
`;

      const parsed = parseLrc(sampleLrc);

      expect(parsed).toEqual([
        { time: 1.1, text: 'First line' },
        { time: 5.25, text: 'Second line with milliseconds' },
        { time: 10, text: 'Third line without fraction' },
        { time: 20, text: '(Instrumental Outro)' },
      ]);
    });

    it('applies [offset:ms] adjustment and clamps minimum time to 0', () => {
      const sampleLrc = `
[offset:500]
[00:00.20]Clamped to zero
[00:02.00]Shifted earlier
`;

      const parsed = parseLrc(sampleLrc);

      expect(parsed).toEqual([
        { time: 0, text: 'Clamped to zero' },
        { time: 1.5, text: 'Shifted earlier' },
      ]);
    });

    it('sorts parsed lines in ascending chronological order', () => {
      const unsortedLrc = `
[00:30.00]Later line
[00:05.50]Earlier line
[00:12.25]Middle line
`;

      const parsed = parseLrc(unsortedLrc);

      expect(parsed).toEqual([
        { time: 5.5, text: 'Earlier line' },
        { time: 12.25, text: 'Middle line' },
        { time: 30, text: 'Later line' },
      ]);
    });

    it('returns an empty array for empty input', () => {
      expect(parseLrc('')).toEqual([]);
    });
  });

  describe('getActiveLrcIndex', () => {
    const lines = [
      { time: 1.1, text: 'Line 1' },
      { time: 5.5, text: 'Line 2' },
      { time: 12.0, text: 'Line 3' },
    ];

    it('returns -1 when lines are empty or currentTime is before the first line', () => {
      expect(getActiveLrcIndex([], 10)).toBe(-1);
      expect(getActiveLrcIndex(lines, 0)).toBe(-1);
      expect(getActiveLrcIndex(lines, 1.09)).toBe(-1);
      expect(getActiveLrcIndex(lines, Number.NaN)).toBe(-1);
    });

    it('returns exact index at exact timestamps', () => {
      expect(getActiveLrcIndex(lines, 1.1)).toBe(0);
      expect(getActiveLrcIndex(lines, 5.5)).toBe(1);
      expect(getActiveLrcIndex(lines, 12.0)).toBe(2);
    });

    it('returns active line index at midpoint timestamps and stays on last line afterward', () => {
      expect(getActiveLrcIndex(lines, 3.2)).toBe(0);
      expect(getActiveLrcIndex(lines, 8.75)).toBe(1);
      expect(getActiveLrcIndex(lines, 99.9)).toBe(2);
    });
  });

  describe('formatTime', () => {
    it('formats valid seconds as zero-padded MM:SS', () => {
      expect(formatTime(0)).toBe('00:00');
      expect(formatTime(9)).toBe('00:09');
      expect(formatTime(59.9)).toBe('00:59');
      expect(formatTime(151)).toBe('02:31');
    });

    it('clamps negative, NaN, and Infinity values to 00:00', () => {
      expect(formatTime(-5)).toBe('00:00');
      expect(formatTime(Number.NaN)).toBe('00:00');
      expect(formatTime(Number.POSITIVE_INFINITY)).toBe('00:00');
    });
  });

  describe('TRACKS[0] (Earrings) & Remix catalog contract', () => {
    it('configures Earrings as the sole chill lyric track and includes the 10 remix visualizer tracks', () => {
      const chillTracks = TRACKS.filter((track) => track.category === 'chill');
      const remixTracks = TRACKS.filter((track) => track.category === 'remix');

      expect(chillTracks).toHaveLength(1);
      expect(remixTracks).toHaveLength(10);

      const earrings = TRACKS[0];
      expect(earrings.id).toBe('earrings');
      expect(earrings.category).toBe('chill');
      expect(earrings.title).toBe('Earrings');
      expect(earrings.artist).toBe('Malcolm Todd');
      expect(earrings.audioUrl).toBe('/audio/earrings.mp3');
      expect(earrings.duration).toBe(151);

      for (const remix of remixTracks) {
        expect(remix.audioUrl).toMatch(/^\/audio\//);
        expect(remix.duration).toBeGreaterThan(0);
        expect(remix.lrcLyrics).toBe('');
      }
    });

    it('contains LRCLIB-synced timestamps including the instrumental break at [00:48.22], verse 2 at [01:12.69], and outro at [02:29.21]', () => {
      const parsed = parseLrc(TRACKS[0].lrcLyrics);

      const firstLine = parsed.find((line) => Math.abs(line.time - 1.03) < 0.001);
      expect(firstLine?.text).toBe('Her love is in your head');

      const breakLine = parsed.find((line) => Math.abs(line.time - 48.22) < 0.001);
      expect(breakLine?.text).toBe('· · ·');

      const verse2Line = parsed.find((line) => Math.abs(line.time - 72.69) < 0.001);
      expect(verse2Line?.text).toBe('Her love is in your head');

      const mixtapeLine = parsed.find((line) => Math.abs(line.time - 149.21) < 0.001);
      expect(mixtapeLine?.text).toBe('I hope you like my mixtape');
    });
  });
});
