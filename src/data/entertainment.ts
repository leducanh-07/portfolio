import type { EntertainmentBentoItem, TrackItem } from '@/types/portfolio';

export const TRACKS: TrackItem[] = [
  {
    id: 'earrings',
    category: 'chill',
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
  {
    id: 'em-oi-len-pho-remix',
    category: 'remix',
    title: 'Em Ơi Lên Phố (Remix)',
    artist: 'Night Drive Remix',
    album: 'Remix Club',
    duration: 231,
    audioUrl: encodeURI('/audio/EM OI LEN PHO REMIX.mp3'),
    accentColor: '#ec4899',
    coverGradient: 'from-fuchsia-600 via-pink-500 to-purple-600',
    moodTag: {
      en: 'Night Drive Remix',
      vi: 'Remix Đêm Khuya',
    },
    lrcLyrics: '',
  },
  {
    id: 'chu-tinh-chu-yeu-remix',
    category: 'remix',
    title: 'Chữ Tình Chữ Yêu (Remix)',
    artist: 'LUUTRILAM x BETA',
    album: 'Remix Club',
    duration: 138,
    audioUrl: encodeURI('/audio/Chữ Tình Chữ Yêu - LUUTRILAM x BETA REMIX.mp3'),
    accentColor: '#d946ef',
    coverGradient: 'from-purple-600 via-fuchsia-500 to-rose-500',
    moodTag: {
      en: 'Bassline Remix',
      vi: 'Remix Bassline',
    },
    lrcLyrics: '',
  },
  {
    id: 'neu-em-con-ton-tai-mashup',
    category: 'remix',
    title: 'Nếu Em Còn Tồn Tại x Cho Anh Quay Về',
    artist: 'Trịnh Đình Quang (Remix)',
    album: 'Mashup Mix',
    duration: 205,
    audioUrl: encodeURI(
      '/audio/NẾU EM CÒN TỒN TẠI x Cho Anh Quay Về - Trịnh Đình Quang.mp3'
    ),
    accentColor: '#a855f7',
    coverGradient: 'from-violet-600 via-purple-500 to-pink-500',
    moodTag: {
      en: 'Mashup Remix',
      vi: 'Mashup Remix',
    },
    lrcLyrics: '',
  },
  {
    id: 'moi-tinh-khong-ten-mashup',
    category: 'remix',
    title: 'Mối Tình Không Tên x Một Bước Yêu',
    artist: 'Night Drive Mashup',
    album: 'Mashup Mix',
    duration: 168,
    audioUrl: encodeURI(
      '/audio/moi tinh khong ten x mot buoc yeu van dam dau.mp3'
    ),
    accentColor: '#f472b6',
    coverGradient: 'from-pink-600 via-fuchsia-500 to-violet-600',
    moodTag: {
      en: 'Mashup Remix',
      vi: 'Mashup Remix',
    },
    lrcLyrics: '',
  },
  {
    id: 'tinh-ka-remix',
    category: 'remix',
    title: 'Tình Ka (Remix)',
    artist: 'Night Drive Remix',
    album: 'Remix Club',
    duration: 193,
    audioUrl: encodeURI('/audio/Tình Ka.mp3'),
    accentColor: '#c084fc',
    coverGradient: 'from-purple-500 via-pink-500 to-fuchsia-600',
    moodTag: {
      en: 'Club Remix',
      vi: 'Remix Sôi Động',
    },
    lrcLyrics: '',
  },
  {
    id: 'noi-tinh-yeu-bat-dau-remix',
    category: 'remix',
    title: 'Nơi Tình Yêu Bắt Đầu (Remix)',
    artist: 'Night Drive Remix',
    album: 'Remix Club',
    duration: 136,
    audioUrl: encodeURI('/audio/Nơi Tình Yêu Bắt Đầu.mp3'),
    accentColor: '#e879f9',
    coverGradient: 'from-fuchsia-500 via-purple-600 to-pink-500',
    moodTag: {
      en: 'Deep House Remix',
      vi: 'Deep House Remix',
    },
    lrcLyrics: '',
  },
  {
    id: 'loi-yeu-ngay-dai-remix',
    category: 'remix',
    title: 'Lời Yêu Ngây Dại (Remix)',
    artist: 'Night Drive Remix',
    album: 'Remix Club',
    duration: 128,
    audioUrl: encodeURI('/audio/Lời yêu ngây dại.mp3'),
    accentColor: '#f43f5e',
    coverGradient: 'from-rose-500 via-pink-500 to-purple-600',
    moodTag: {
      en: 'Electronic Remix',
      vi: 'Remix Điện Tử',
    },
    lrcLyrics: '',
  },
  {
    id: 'luu-so-em-di-remix',
    category: 'remix',
    title: 'Lưu Số Em Đi (Remix)',
    artist: 'Night Drive Remix',
    album: 'Remix Club',
    duration: 126,
    audioUrl: encodeURI('/audio/Lưu Số Em ĐI.mp3'),
    accentColor: '#d946ef',
    coverGradient: 'from-purple-600 via-pink-500 to-rose-500',
    moodTag: {
      en: 'Club Remix',
      vi: 'Remix Sôi Động',
    },
    lrcLyrics: '',
  },
  {
    id: 'nguoi-dung-bac-phan-mashup',
    category: 'remix',
    title: 'Người Dưng x Bạc Phận',
    artist: 'Night Drive Mashup',
    album: 'Mashup Mix',
    duration: 71,
    audioUrl: encodeURI('/audio/Người Dưng x Bạc Phận.mp3'),
    accentColor: '#a855f7',
    coverGradient: 'from-violet-600 via-fuchsia-500 to-pink-500',
    moodTag: {
      en: 'Mashup Remix',
      vi: 'Mashup Remix',
    },
    lrcLyrics: '',
  },
  {
    id: 'ben-nhau-ca-doi-remix',
    category: 'remix',
    title: 'Bên Nhau Cả Đời (Remix)',
    artist: 'Night Drive Remix',
    album: 'Remix Club',
    duration: 34,
    audioUrl: encodeURI('/audio/Bên Nhau Cả Đời.mp3'),
    accentColor: '#ec4899',
    coverGradient: 'from-pink-500 via-purple-500 to-fuchsia-600',
    moodTag: {
      en: 'Night Drive Remix',
      vi: 'Remix Đêm Khuya',
    },
    lrcLyrics: '',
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
