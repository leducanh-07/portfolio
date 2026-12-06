import type { Language } from '@/types/portfolio';

export const TRANSLATIONS = {
  nav: {
    work: { en: 'Work', vi: 'Dự án' },
    about: { en: 'About', vi: 'Giới thiệu' },
    entertainment: { en: 'Entertainment', vi: 'Giải trí' },
    contact: { en: 'Contact', vi: 'Liên hệ' },
    playing: { en: 'Playing', vi: 'Đang phát' },
    toggleLanguageAria: {
      en: 'Switch language to Vietnamese',
      vi: 'Chuyển ngôn ngữ sang Tiếng Anh',
    },
  },
  intro: {
    building: {
      en: 'Assembling Duc Anh’s space...',
      vi: 'Đang phác họa không gian của Đức Anh...',
    },
    skip: { en: 'Skip', vi: 'Bỏ qua' },
    skipAria: { en: 'Skip intro', vi: 'Bỏ qua phần mở đầu' },
  },
  hero: {
    exploreWork: { en: 'Explore Work', vi: 'Khám phá dự án' },
    listenWithMe: { en: 'Listen With Me', vi: 'Nghe nhạc cùng tôi' },
    printReceipt: { en: 'Print Dev Receipt', vi: 'In Hóa Đơn CV' },
    receiptTitle: { en: 'DUC ANH // DEV RECEIPT', vi: 'ĐỨC ANH // HÓA ĐƠN DEV' },
    receiptClose: { en: 'Close receipt', vi: 'Đóng hóa đơn' },
    receiptContactCta: { en: 'Jump to Contact', vi: 'Đi tới Liên hệ' },
    scrollHint: { en: 'Scroll to explore', vi: 'Cuộn để khám phá' },
    statusLabel: { en: 'Active Status', vi: 'Trạng thái' },
    focusLabel: { en: 'Current Focus', vi: 'Trọng tâm hiện tại' },
    focusValue: {
      en: 'Editorial Web & Audio Craft',
      vi: 'Web Editorial & Trải nghiệm Âm thanh',
    },
    basedInLabel: { en: 'Based in', vi: 'Địa điểm' },
    stackLabel: { en: 'Primary Stack', vi: 'Công nghệ chính' },
  },
  work: {
    eyebrow: { en: '01 / Selected Work', vi: '01 / Dự án Chọn lọc' },
    heading: {
      en: 'Crafted products & digital experiments.',
      vi: 'Sản phẩm tinh xảo & thử nghiệm số.',
    },
    subtitle: {
      en: 'Hover or select a chapter to expand its story, metrics, and technical architecture.',
      vi: 'Rê chuột hoặc chạm vào từng thẻ để mở rộng câu chuyện, chỉ số và kiến trúc kỹ thuật.',
    },
    filters: {
      all: { en: 'All', vi: 'Tất cả' },
      web: { en: 'Web', vi: 'Web' },
      creative: { en: 'Creative', vi: 'Sáng tạo' },
      audio: { en: 'Audio', vi: 'Âm thanh' },
    },
    viewCaseStudy: { en: 'View Case Study', vi: 'Xem Chi Tiết' },
    modalChallenge: { en: 'The Challenge', vi: 'Bài toán đặt ra' },
    modalSolution: { en: 'The Solution', vi: 'Giải pháp thực thi' },
    modalMetrics: { en: 'Key Outcomes', vi: 'Kết quả nổi bật' },
    modalTech: { en: 'Tech Stack', vi: 'Công nghệ sử dụng' },
    livePreview: { en: 'Live Preview', vi: 'Xem Trực Tiếp' },
    sourceCode: { en: 'Source Code', vi: 'Mã Nguồn' },
    closeModal: { en: 'Close modal', vi: 'Đóng hộp thoại' },
  },
  about: {
    eyebrow: { en: '02 / About & Craft', vi: '02 / Giới thiệu & Tay nghề' },
    heading: {
      en: 'Engineering with an editorial eye.',
      vi: 'Tư duy kỹ thuật qua lăng kính biên tập.',
    },
    timelineTitle: { en: 'Journey', vi: 'Hành trình' },
    skillsTitle: { en: 'Craft & Stack', vi: 'Công nghệ & Kỹ năng' },
    keyboardHint: {
      en: 'Click or press a key (N, T, R, W, F, A, J, U)',
      vi: 'Nhấn chuột hoặc gõ phím (N, T, R, W, F, A, J, U)',
    },
    keyboardSoundOn: { en: 'Sound On', vi: 'Bật tiếng' },
    keyboardSoundOff: { en: 'Muted', vi: 'Tắt tiếng' },
  },
  entertainment: {
    eyebrow: { en: '03 / Entertainment', vi: '03 / Góc Giải trí' },
    heading: {
      en: 'Music stage & late-night sanctuary.',
      vi: 'Sân khấu âm nhạc & không gian thư giãn.',
    },
    subtitle: {
      en: 'Press play and let the late-night soundtrack flow seamlessly with live synced lyrics.',
      vi: 'Nhấn phát và để giai điệu đêm khuya trôi mượt mà cùng từng câu hát đồng bộ theo nhịp.',
    },
    nowPlaying: { en: 'Now Playing', vi: 'Đang phát' },
    playlist: { en: 'Playlist', vi: 'Danh sách phát' },
    synthBadge: { en: 'Web Audio Synth', vi: 'Web Audio Synth' },
    hqBadge: { en: 'Audio', vi: 'Âm thanh' },
    syncedLyrics: { en: 'Synced Lyrics', vi: 'Lời bài hát đồng bộ' },
    clickToSeek: { en: 'Click any line to seek', vi: 'Chạm vào câu hát để tua' },
    pressPlayLyrics: {
      en: 'Press play to drift with the lyrics',
      vi: 'Nhấn phát để thả trôi cùng lời bài hát',
    },
    play: { en: 'Play', vi: 'Phát' },
    pause: { en: 'Pause', vi: 'Tạm dừng' },
    previous: { en: 'Previous track', vi: 'Bài trước' },
    next: { en: 'Next track', vi: 'Bài tiếp theo' },
    mute: { en: 'Mute', vi: 'Tắt tiếng' },
    unmute: { en: 'Unmute', vi: 'Bật tiếng' },
    jumpToStage: { en: 'Jump to music stage', vi: 'Đi tới trình phát nhạc' },
    lyricsTab: { en: 'Lyrics', vi: 'Lời hát' },
    spectrumTab: { en: 'Spectrum', vi: 'Phổ nhạc' },
    liveSpectrum: { en: 'Live Audio Spectrum', vi: 'Phổ nhạc trực tiếp' },
    paused: { en: 'Paused', vi: 'Tạm dừng' },
    bentoTitle: {
      en: 'Beyond the codebase',
      vi: 'Ngoài những dòng code',
    },
  },
  contact: {
    eyebrow: { en: '04 / Contact', vi: '04 / Liên hệ' },
    heading: {
      en: 'Let’s build something unforgettable.',
      vi: 'Cùng nhau tạo nên điều đáng nhớ.',
    },
    subtitle: {
      en: 'Open for freelance collaborations, creative engineering roles, and ambitious product launches.',
      vi: 'Luôn rộng mở cho các dự án hợp tác, vị trí kỹ sư sáng tạo và những sản phẩm giàu tham vọng.',
    },
    copyEmail: { en: 'Copy Email', vi: 'Sao chép Email' },
    copied: { en: 'Copied!', vi: 'Đã sao chép!' },
    formNameLabel: { en: 'Your Name', vi: 'Tên của bạn' },
    formNamePlaceholder: { en: 'Nguyen Van A', vi: 'Nguyễn Văn A' },
    formEmailLabel: { en: 'Email Address', vi: 'Địa chỉ Email' },
    formEmailPlaceholder: { en: 'you@domain.com', vi: 'ban@domain.com' },
    formMessageLabel: { en: 'Project Details', vi: 'Nội dung dự án' },
    formMessagePlaceholder: {
      en: 'Tell me about your vision, timeline, or idea...',
      vi: 'Chia sẻ về ý tưởng, mục tiêu hoặc thời gian dự kiến của bạn...',
    },
    sendMessage: { en: 'Send Message', vi: 'Gửi Tin Nhắn' },
    sending: { en: 'Sending...', vi: 'Đang gửi...' },
    sendError: {
      en: 'Could not send message. Please try again or email directly.',
      vi: 'Không thể gửi tin nhắn lúc này. Vui lòng thử lại hoặc gửi email trực tiếp.',
    },
    validationRequired: {
      en: 'Please fill in your name, email, and message.',
      vi: 'Vui lòng điền đầy đủ tên, email và nội dung tin nhắn.',
    },
    validationEmail: {
      en: 'Please enter a valid email address.',
      vi: 'Vui lòng nhập địa chỉ email hợp lệ.',
    },
    submittedTitle: {
      en: 'Message received!',
      vi: 'Đã nhận được tin nhắn!',
    },
    submittedBody: {
      en: 'Thanks for reaching out — Duc Anh will reply shortly.',
      vi: 'Cảm ơn bạn đã liên hệ — Đức Anh sẽ phản hồi trong thời gian sớm nhất.',
    },
    sendAnother: { en: 'Send another message', vi: 'Gửi tin nhắn khác' },
    copyright: {
      en: '© 2026 Duc Anh. Crafted with precision.',
      vi: '© 2026 Đức Anh. Chế tác với sự tỉ mỉ.',
    },
    replayIntro: { en: 'Replay Intro', vi: 'Xem lại Intro' },
  },
} as const;

export type TranslationsDictionary = typeof TRANSLATIONS;

export function getTranslation(
  entry: { en: string; vi: string },
  language: Language
): string {
  return entry[language];
}
