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

export interface TrackItem {
  id: string;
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
