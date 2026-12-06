import type { LrcLine } from '@/types/portfolio';

const TIMESTAMP_REGEX = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
const OFFSET_REGEX = /^\[offset:([+-]?\d+)\]$/i;
const METADATA_REGEX = /^\[(?:ti|ar|al|by|length|re|ve):.*\]$/i;

export function parseLrc(lrcContent: string): LrcLine[] {
  if (!lrcContent) return [];

  const rawLines = lrcContent.split(/\r?\n/);
  let offsetMs = 0;
  const parsed: LrcLine[] = [];

  for (const rawLine of rawLines) {
    const trimmedLine = rawLine.trim();
    if (!trimmedLine) continue;

    const offsetMatch = trimmedLine.match(OFFSET_REGEX);
    if (offsetMatch) {
      offsetMs = Number.parseInt(offsetMatch[1], 10) || 0;
      continue;
    }

    if (METADATA_REGEX.test(trimmedLine)) {
      continue;
    }

    TIMESTAMP_REGEX.lastIndex = 0;
    const timestamps: number[] = [];
    let match: RegExpExecArray | null;

    while ((match = TIMESTAMP_REGEX.exec(trimmedLine)) !== null) {
      const minutes = Number.parseInt(match[1], 10);
      const seconds = Number.parseInt(match[2], 10);
      const fractionStr = match[3] ?? '';
      const fraction = fractionStr ? Number.parseFloat(`0.${fractionStr}`) : 0;
      const baseTime = minutes * 60 + seconds + fraction;
      timestamps.push(baseTime);
    }

    if (timestamps.length === 0) {
      continue;
    }

    const text = trimmedLine.replace(TIMESTAMP_REGEX, '').trim();
    if (!text) {
      continue;
    }

    for (const rawTime of timestamps) {
      const adjusted = Math.max(0, Number((rawTime - offsetMs / 1000).toFixed(3)));
      parsed.push({
        time: adjusted,
        text,
      });
    }
  }

  parsed.sort((a, b) => a.time - b.time);
  return parsed;
}

export function getActiveLrcIndex(lines: LrcLine[], currentTime: number): number {
  if (lines.length === 0 || !Number.isFinite(currentTime)) {
    return -1;
  }

  if (currentTime < lines[0].time - 0.001) {
    return -1;
  }

  let activeIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time <= currentTime + 0.001) {
      activeIndex = i;
    } else {
      break;
    }
  }

  return activeIndex;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }

  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
