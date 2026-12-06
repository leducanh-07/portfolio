import type { EntertainmentBentoItem, TrackItem } from '@/types/portfolio';

export const TRACKS: TrackItem[] = [
  {
    id: 'earrings',
    title: 'Earrings',
    artist: 'Malcolm Todd',
    album: 'Sweet Boy',
    duration: 151,
    audioUrl: '/audio/earrings.mp3',
    accentColor: '#c084fc',
    coverGradient: 'from-purple-600 via-fuchsia-500 to-pink-500',
    moodTag: {
      en: 'Late-Night Indie',
      vi: 'Indie Đêm Khuya',
    },
    lrcLyrics: `[ti:Earrings]
[ar:Malcolm Todd]
[al:Sweet Boy]
[length:02:31]
[00:01.03]Her love is in your head
[00:02.96]You lost your earrings in her bed
[00:06.36]You couldn't tell her that you lost them
[00:09.41]'Cause you're scared and you're not talking
[00:12.49]So you think of what to say
[00:15.33]Then save it for another day
[00:18.52]'Cause you just never had the heart
[00:21.57]Now they just drift further apart
[00:24.12]From you
[00:30.13]From you
[00:36.15]From you
[00:41.83]From you
[00:48.22]· · ·
[01:12.69]Her love is in your head
[01:14.99]You lost your earrings in her bed
[01:18.19]You couldn't tell her that you lost them
[01:21.66]'Cause you're scared and you're not talking
[01:24.56]So you think of what to say
[01:26.93]Then save it for another day
[01:30.14]'Cause you just never had the heart
[01:33.04]Now they just drift further apart
[01:36.32]From you
[01:37.77]Extra, extra read all about it
[01:40.28]Malcolm's in his feelings and he can't get out of it (from you)
[01:43.70]Extra, extra read all about it
[01:46.34]Malcolm's in his feelings and he can't get out of it (from you)
[01:49.60]Extra, extra read all about it
[01:52.37]Malcolm's in his feelings and he can't get out of it (from you)
[01:55.36]Extra, extra read all about it
[01:58.47]Malcolm's in his feelings and he can't get out of it
[02:00.97]From you
[02:06.23]From you
[02:11.80]From you
[02:13.23]Extra, extra read all about it
[02:16.31]Malcolm's in his feelings and he can't get out of it (from you)
[02:19.02]Extra, extra read all about it
[02:22.13]Malcolm's in his feelings and he can't get out of it
[02:25.04]Can't get out of it
[02:26.94]Can't get out of it
[02:29.21]I hope you like my mixtape`,
  },
];

export const ENTERTAINMENT_BENTO: EntertainmentBentoItem[] = [
  {
    id: 'bento-anime',
    kind: 'anime',
    tag: {
      en: 'Cinema & Anime',
      vi: 'Điện ảnh & Anime',
    },
    title: {
      en: 'Cyberpunk: Edgerunners & Makoto Shinkai',
      vi: 'Cyberpunk: Edgerunners & Makoto Shinkai',
    },
    subtitle: {
      en: 'Neon melancholy meets hyper-detailed sky palettes',
      vi: 'Nỗi buồn neon hòa quyện cùng bầu trời giàu sắc độ',
    },
    description: {
      en: 'Drawn to visual storytelling where color grading, framing, and needle-drop music carry the emotional weight of every scene.',
      vi: 'Yêu thích những tác phẩm mà bảng màu, khung hình và âm nhạc đúng khoảnh khắc truyền tải trọn vẹn cảm xúc của từng phân cảnh.',
    },
    badge: '4K / OST',
  },
  {
    id: 'bento-game',
    kind: 'game',
    tag: {
      en: 'Interactive Worlds',
      vi: 'Thế giới Game',
    },
    title: {
      en: 'Persona 5 Royal · Hollow Knight · Elden Ring',
      vi: 'Persona 5 Royal · Hollow Knight · Elden Ring',
    },
    subtitle: {
      en: 'Unapologetic UI craft & atmospheric worldbuilding',
      vi: 'Nghệ thuật UI táo bạo & thế giới giàu khí chất',
    },
    description: {
      en: 'From Persona’s kinetic menus to Hollow Knight’s haunting soundscapes — games remain my favorite laboratory for UI boldness.',
      vi: 'Từ menu đầy năng lượng của Persona đến âm thanh u tịch của Hollow Knight — game luôn là nguồn cảm hứng lớn nhất về UI.',
    },
    badge: 'UI / LORE',
  },
  {
    id: 'bento-vibe',
    kind: 'vibe',
    tag: {
      en: 'Late-Night Ritual',
      vi: 'Nhịp Đêm Khuya',
    },
    title: {
      en: 'Pour-over coffee, late-night mixtapes & 1px borders',
      vi: 'Cà phê pour-over, mixtape đêm khuya & viền sáng 1px',
    },
    subtitle: {
      en: '“Build interfaces that feel like your favorite album.”',
      vi: '“Hãy tạo nên giao diện mang cảm xúc như album bạn yêu nhất.”',
    },
    description: {
      en: 'Best creative breakthroughs happen after midnight with warm indie tracks, dark obsidian canvases, and clean TypeScript.',
      vi: 'Những ý tưởng tốt nhất thường đến sau nửa đêm cùng giai điệu indie ấm áp, nền đen sâu và những dòng TypeScript chỉn chu.',
    },
    badge: '02:00 AM',
  },
];
