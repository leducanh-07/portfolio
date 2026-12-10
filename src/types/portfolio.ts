import type React from 'react';

export type Language = 'en' | 'vi';

export interface LocalizedText {
  en: string;
  vi: string;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
  handle: string;
}

export interface TimelineItem {
  id: string;
  period: string;
  title: LocalizedText;
  organization: string;
  description: LocalizedText;
}

export interface SkillItem {
  name: string;
  category: 'frontend' | 'motion' | 'backend' | 'design';
  level: string;
}

export interface ProfileData {
  name: string;
  monogram: string;
  role: LocalizedText;
  location: LocalizedText;
  availability: LocalizedText;
  email: string;
  heroHeadlinePrefix: LocalizedText;
  heroHeadlineHighlight: LocalizedText;
  heroSubtitle: LocalizedText;
  aboutLead: LocalizedText;
  aboutBio: LocalizedText[];
  socials: SocialLink[];
  timeline: TimelineItem[];
  skills: SkillItem[];
}

export type ProjectCategory = 'all' | 'web' | 'creative' | 'audio';

export interface ProjectItem {
  id: string;
  indexLabel: string; // e.g., "01", "02", "03", "04"
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: LocalizedText;
  year: string;
  tagline: LocalizedText;
  description: LocalizedText;
  challenge: LocalizedText;
  solution: LocalizedText;
  techStack: string[];
  accentFrom: string;
  accentTo: string;
  metrics: { label: LocalizedText; value: string }[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface LrcLine {
  time: number; // seconds (e.g., 56.65)
  text: string;
}

export type TrackCategory = 'chill' | 'remix';

export interface TrackItem {
  id: string;
  category: TrackCategory;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds (fallback/initial duration)
  audioUrl: string | null; // '/audio/earrings.mp3' or null for synth fallback
  accentColor: string;
  coverGradient: string;
  moodTag: LocalizedText;
  lrcLyrics: string;
}

export interface EntertainmentBentoItem {
  id: string;
  kind: 'anime' | 'game' | 'vibe';
  tag: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  badge: string;
}

export interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (text: LocalizedText) => string;
}

export interface AudioContextValue {
  tracks: TrackItem[];
  currentTrack: TrackItem;
  currentTrackIndex: number;
  isPlaying: boolean;
  isUsingFallback: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  lrcLines: LrcLine[];
  activeLrcIndex: number;
  activeLyricText: string;
  play: () => Promise<void> | void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  seekAndPlay: (time: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (trackId: string, autoPlay?: boolean) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  getFrequencyData: () => Uint8Array | null;
  getTimeDomainData: () => Uint8Array | null;
}

export interface SwarmIntroProps {
  replayKey?: number;
}

export interface ContactSectionProps {
  onReplayIntro?: () => void;
}

export interface FloatingMiniPlayerProps {
  isMusicStageVisible?: boolean;
}

export interface ImpactMetricItem {
  id: string;
  value: number;
  prefix?: string;
  suffix: string;
  label: LocalizedText;
  detail: LocalizedText;
}

export type ServiceWireframeVariant =
  | 'architecture'
  | 'motion'
  | 'audio'
  | 'system';

export interface ServicePillarItem {
  id: string;
  indexLabel: string; // "01" .. "04"
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  deliverables: LocalizedText[];
  slaTag: LocalizedText;
  wireframeVariant: ServiceWireframeVariant;
  accentFrom: string;
  accentTo: string;
}

export interface LabExperimentItem {
  id: string;
  indexLabel: string; // "01" .. "05"
  stepLabel: LocalizedText;
  title: LocalizedText;
  hypothesis: LocalizedText;
  description: LocalizedText;
  techChips: string[];
  metricLabel: LocalizedText;
  metricValue: string;
  accentFrom: string;
  accentTo: string;
}

export interface TestimonialItem {
  id: string;
  indexLabel: string; // "01" .. "04"
  quote: LocalizedText;
  author: string;
  role: LocalizedText;
  organization: string;
  projectTag: LocalizedText;
  highlightMetric: string;
  accentFrom: string;
  accentTo: string;
}

export interface RecognitionItem {
  id: string;
  year: string;
  title: LocalizedText;
  issuer: string;
  category: LocalizedText;
  badge: string;
}

export interface OpeningPortalStageProps {
  className?: string;
}

export interface UseContinuous3DStreamOptions {
  itemCount: number;
  initialIndex?: number;
  speed?: number; // items per second (default: 0.24)
  paused?: boolean; // external brake (e.g. modal open, card flipped, < 3 fallback)
  reducedMotion?: boolean; // override; defaults to usePrefersReducedMotion()
  dragSensitivity?: number; // pixels per 1.0 item phase unit (default: 220)
  onFrame?: (phase: number, activeIndex: number) => void;
}

export interface StreamStageHandlers {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
}

export interface UseContinuous3DStreamReturn {
  activeIndex: number;
  phaseRef: React.RefObject<number>;
  velocityRef: React.RefObject<number>;
  focusTo: (index: number) => void;
  stepBy: (delta: number) => void;
  resetPhase: (index?: number) => void;
  didDragRecently: () => boolean;
  clearDragFlag: () => void;
  stageHandlers: StreamStageHandlers;
}
