import type { Language } from '@/types/portfolio';

export const TRANSLATIONS = {
  portal: {
    eyebrow: {
      en: 'CREATIVE DEVELOPER · HCMC · 2026',
      vi: 'LẬP TRÌNH VIÊN SÁNG TẠO · TP.HCM · 2026',
    },
    monolithName: {
      en: 'DUC ANH',
      vi: 'ĐỨC ANH',
    },
    subtitle: {
      en: 'Nocturnal Editorial Web · Pure CSS 3D · Synced Audio Craft',
      vi: 'Web Editorial Ban Đêm · CSS 3D Thuần Túy · Âm Thanh Đồng Bộ',
    },
    scrollToEnter: {
      en: 'Scroll to Enter',
      vi: 'Cuộn để Bước vào',
    },
    scrollToEnterAria: {
      en: 'Scroll down to enter portfolio hero section',
      vi: 'Cuộn xuống để vào phần giới thiệu chính',
    },
    audioPlay: {
      en: 'Play Soundtrack · Earrings',
      vi: 'Phát Nhạc Nền · Earrings',
    },
    audioPause: {
      en: 'Pause · Earrings',
      vi: 'Tạm Dừng · Earrings',
    },
    stageAria: {
      en: '3D Orbital Entrance Portal',
      vi: 'Cổng Không Gian 3D Mở Đầu',
    },
  },
  nav: {
    work: { en: 'Work', vi: 'Dự án' },
    services: { en: 'Services', vi: 'Dịch vụ' },
    lab: { en: 'Lab', vi: 'Thử nghiệm' },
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
    flip3d: { en: 'Flip 3D', vi: 'Lật 3D' },
    flipFront: { en: 'Front View', vi: 'Mặt Trước' },
    prevSlide: { en: 'Previous project', vi: 'Dự án trước' },
    nextSlide: { en: 'Next project', vi: 'Dự án tiếp theo' },
    autoPlay: { en: 'Auto-Play', vi: 'Tự động phát' },
    paused: { en: 'Paused', vi: 'Đang tạm dừng' },
    focusDialAria: { en: 'Project focus dial', vi: 'Vòng xoay chọn dự án' },
    coverflowAria: {
      en: 'Selected projects 3D coverflow',
      vi: 'Trình diễn 3D các dự án chọn lọc',
    },
    dragHint: {
      en: 'Drag, click side cards, or use arrow keys',
      vi: 'Kéo, chạm thẻ bên cạnh hoặc dùng phím mũi tên',
    },
  },
  services: {
    eyebrow: { en: '02 / Services & Capabilities', vi: '02 / Dịch vụ & Năng lực' },
    heading: {
      en: 'Precision craft across every layer.',
      vi: 'Kỹ nghệ chuẩn xác trên từng lớp giao diện.',
    },
    subtitle: {
      en: 'Hover or select a capability pillar to orbit the 3D architectural stage.',
      vi: 'Rê chuột hoặc chọn từng trụ cột năng lực để xoay sân khấu kiến trúc 3D.',
    },
    deliverablesLabel: { en: 'Core Deliverables', vi: 'Hạng mục Bàn giao' },
    autoPlay: { en: 'Auto-Orbit', vi: 'Tự động xoay' },
    paused: { en: 'Paused', vi: 'Đang tạm dừng' },
    prevSlide: { en: 'Previous capability', vi: 'Dịch vụ trước' },
    nextSlide: { en: 'Next capability', vi: 'Dịch vụ tiếp theo' },
    stageAria: {
      en: '3D Orbital Service Prism Showcase',
      vi: 'Trình diễn Khối lăng kính Dịch vụ 3D',
    },
  },
  lab: {
    eyebrow: { en: '03 / Process & Interactive Lab', vi: '03 / Quy trình & Phòng Lab Tương tác' },
    heading: {
      en: 'From wireframe thesis to 60fps reality.',
      vi: 'Từ giả thuyết khung lưới đến thực tại 60fps.',
    },
    subtitle: {
      en: 'Explore the 5-card interactive process deck — hover, drag, or click any card to inspect its telemetry.',
      vi: 'Khám phá bộ bài quy trình 5 thẻ — rê chuột, kéo hoặc chạm để phóng to thông số từng bước.',
    },
    hypothesisLabel: { en: 'Engineering Thesis', vi: 'Giả thuyết Kỹ thuật' },
    benchmarkLabel: { en: 'Measured Result', vi: 'Kết quả Đo lường' },
    autoPlay: { en: 'Auto-Spotlight', vi: 'Tự động chiếu điểm' },
    paused: { en: 'Paused', vi: 'Đang tạm dừng' },
    prevSlide: { en: 'Previous experiment', vi: 'Thử nghiệm trước' },
    nextSlide: { en: 'Next experiment', vi: 'Thử nghiệm tiếp theo' },
    deckAria: {
      en: '3D Fanned Lab Process Deck',
      vi: 'Bộ bài Quy trình Lab 3D',
    },
  },
  about: {
    eyebrow: { en: '04 / About & Craft', vi: '04 / Giới thiệu & Tay nghề' },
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
  testimonials: {
    eyebrow: {
      en: '05 / Testimonials & Recognition',
      vi: '05 / Đánh giá & Ghi nhận',
    },
    heading: {
      en: 'Trusted by founders & creative teams.',
      vi: 'Được tin tưởng bởi nhà sáng lập & đội ngũ sáng tạo.',
    },
    subtitle: {
      en: 'Collaborations measured in craft quality, speed, and lasting product impact.',
      vi: 'Những dự án hợp tác được đo bằng độ tinh xảo, tốc độ và giá trị sản phẩm bền vững.',
    },
    recognitionTitle: {
      en: 'Recognition & Honors',
      vi: 'Ghi nhận & Giải thưởng',
    },
    autoPlay: { en: 'Auto-Cycle', vi: 'Tự động chuyển' },
    paused: { en: 'Paused', vi: 'Đang tạm dừng' },
    prevSlide: { en: 'Previous testimonial', vi: 'Đánh giá trước' },
    nextSlide: { en: 'Next testimonial', vi: 'Đánh giá tiếp theo' },
    deckAria: {
      en: '3D Stacked Testimonials Deck',
      vi: 'Chồng thẻ Đánh giá 3D',
    },
  },
  entertainment: {
    eyebrow: { en: '06 / Entertainment', vi: '06 / Góc Giải trí' },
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
    chillMode: { en: 'Chill', vi: 'Nhạc Chill' },
    remixMode: { en: 'Remix', vi: 'Nhạc Remix' },
    remixBeatEngine: {
      en: 'Real-Time Beat Reactive LED',
      vi: 'Đồ thị LED nhảy theo Beat thực',
    },
    beatLedTab: { en: 'Beat LED', vi: 'Beat LED' },
    upNextTab: { en: 'Up Next', vi: 'Danh sách' },
    remixPlaylistLabel: { en: 'Remix Queue', vi: 'Danh sách Remix' },
    bentoTitle: {
      en: 'Beyond the codebase',
      vi: 'Ngoài những dòng code',
    },
  },
  contact: {
    eyebrow: { en: '07 / Contact', vi: '07 / Liên hệ' },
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
