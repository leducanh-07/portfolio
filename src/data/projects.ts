import type { ProjectItem } from '@/types/portfolio';

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aurora-soundstage',
    indexLabel: '01',
    title: 'Aurora Soundstage',
    category: 'audio',
    categoryLabel: {
      en: 'Audio / Interactive',
      vi: 'Âm thanh / Tương tác',
    },
    year: '2026',
    tagline: {
      en: 'Real-time LRC lyric engine & Web Audio ambient synthesizer.',
      vi: 'Bộ đồng bộ lời bài hát LRC & synthesizer Web Audio thời gian thực.',
    },
    description: {
      en: 'An Apple Music-inspired listening stage engineered with millisecond LRC synchronization, smooth spring scroll centering, and zero-dependency Web Audio synth fallback.',
      vi: 'Sân khấu nghe nhạc lấy cảm hứng từ Apple Music với khả năng đồng bộ lyric từng mili-giây, tự động cuộn mượt vào tâm và bộ phát Web Audio dự phòng.',
    },
    challenge: {
      en: 'Keep lyric scroll centering silky at 60fps across audio seeks, track switches, and headless environments where native media codecs may fail.',
      vi: 'Giữ chuyển động cuộn lyric mượt 60fps khi tua nhanh, chuyển bài và đảm bảo phát ổn định ngay cả trên môi trường không hỗ trợ codec gốc.',
    },
    solution: {
      en: 'Built a dual-engine AudioContext with synchronous currentTime refs, binary-clean LRC timestamp indexing, and a polyphonic filtered Web Audio synth.',
      vi: 'Thiết kế AudioContext hai chế độ với tham chiếu thời gian đồng bộ tức thì, thuật toán tra cứu mốc LRC chính xác và synth đa âm qua bộ lọc lowpass.',
    },
    techStack: ['Next.js', 'TypeScript', 'Web Audio API', 'Framer Motion'],
    accentFrom: '#a855f7',
    accentTo: '#ec4899',
    metrics: [
      { label: { en: 'Sync Drift', vi: 'Độ lệch đồng bộ' }, value: '< 16ms' },
      { label: { en: 'Frame Budget', vi: 'Tốc độ khung hình' }, value: '60 fps' },
      { label: { en: 'Audio Engines', vi: 'Bộ phát âm thanh' }, value: 'Dual' },
    ],
    liveUrl: 'https://ducanh.dev/aurora-soundstage',
    repoUrl: 'https://github.com/ducanh-dev/aurora-soundstage',
  },
  {
    id: 'nocturne-commerce',
    indexLabel: '02',
    title: 'Nocturne Atelier',
    category: 'web',
    categoryLabel: {
      en: 'Web Platform',
      vi: 'Nền tảng Web',
    },
    year: '2025',
    tagline: {
      en: 'Editorial luxury lookbook & headless storefront architecture.',
      vi: 'Lookbook thời trang cao cấp & kiến trúc thương mại điện tử headless.',
    },
    description: {
      en: 'A dark-mode editorial commerce experience pairing oversized serif headlines, instant filter transitions, and fluid cart drawers with sub-second page loads.',
      vi: 'Trải nghiệm mua sắm phong cách tạp chí tối giản kết hợp tiêu đề serif cỡ lớn, bộ lọc tức thì và giỏ hàng chuyển động mượt mà dưới 1 giây.',
    },
    challenge: {
      en: 'Deliver rich full-bleed editorial media and complex layout animations without sacrificing Core Web Vitals on mobile devices.',
      vi: 'Hiển thị hình ảnh editorial tràn khung cùng animation phức tạp nhưng vẫn giữ chỉ số Core Web Vitals tối ưu trên thiết bị di động.',
    },
    solution: {
      en: 'Combined Next.js App Router streaming, CSS GPU-composited transforms, and shared layoutId pill transitions.',
      vi: 'Kết hợp streaming của Next.js App Router, biến đổi CSS tối ưu GPU và hiệu ứng chuyển tab shared layoutId.',
    },
    techStack: ['Next.js', 'React 19', 'Tailwind CSS v4', 'TypeScript'],
    accentFrom: '#9333ea',
    accentTo: '#f472b6',
    metrics: [
      { label: { en: 'Lighthouse Perf', vi: 'Điểm Lighthouse' }, value: '99 / 100' },
      { label: { en: 'Conversion Lift', vi: 'Tăng chuyển đổi' }, value: '+38%' },
      { label: { en: 'First Paint', vi: 'Hiển thị đầu tiên' }, value: '0.6s' },
    ],
    liveUrl: 'https://ducanh.dev/nocturne-atelier',
    repoUrl: 'https://github.com/ducanh-dev/nocturne-atelier',
  },
  {
    id: 'swarm-canvas',
    indexLabel: '03',
    title: 'Swarm Choreography',
    category: 'creative',
    categoryLabel: {
      en: 'Creative Coding',
      vi: 'Lập trình Sáng tạo',
    },
    year: '2025',
    tagline: {
      en: 'Multi-cursor collaborative wireframe choreography on Canvas.',
      vi: 'Hiệu ứng đàn con trỏ cộng tác vẽ khung giao diện trên Canvas.',
    },
    description: {
      en: 'An interactive storytelling intro where autonomous named cursors sketch editorial grids, glow layers, and kinetic typography before handing control to the visitor.',
      vi: 'Màn mở đầu tương tác nơi các con trỏ mang tên riêng phác họa lưới bố cục, lớp ánh sáng và typography động trước khi nhường quyền điều khiển cho người dùng.',
    },
    challenge: {
      en: 'Ensure zero hydration mismatch in SSR and instant accessibility escape routes via Skip and reduced-motion preferences.',
      vi: 'Đảm bảo không xảy ra lỗi hydration trên SSR và luôn có lối thoát tức thì qua nút Skip cũng như tôn trọng tùy chọn giảm chuyển động.',
    },
    solution: {
      en: 'Used useSyncExternalStore session gating with deterministic keyframe paths and immediate keyboard/button dismissal.',
      vi: 'Ứng dụng useSyncExternalStore quản lý session cùng quỹ đạo keyframe xác định và cơ chế bỏ qua tức thì bằng phím hoặc nút bấm.',
    },
    techStack: ['Framer Motion', 'HTML5 Canvas', 'React Hooks', 'CSS Glass'],
    accentFrom: '#c084fc',
    accentTo: '#db2777',
    metrics: [
      { label: { en: 'Sequence', vi: 'Thời lượng' }, value: '2.5s' },
      { label: { en: 'Hydration Errors', vi: 'Lỗi Hydration' }, value: '0' },
      { label: { en: 'Skip Latency', vi: 'Độ trễ Skip' }, value: 'Instant' },
    ],
    liveUrl: 'https://ducanh.dev/swarm-choreography',
    repoUrl: 'https://github.com/ducanh-dev/swarm-choreography',
  },
  {
    id: 'velvet-telemetry',
    indexLabel: '04',
    title: 'Velvet Telemetry',
    category: 'web',
    categoryLabel: {
      en: 'Web Application',
      vi: 'Ứng dụng Web',
    },
    year: '2024',
    tagline: {
      en: 'Observability cockpit with nocturnal glassmorphic data visualizations.',
      vi: 'Bảng điều khiển giám sát hệ thống với biểu đồ kính mờ ban đêm.',
    },
    description: {
      en: 'A developer-first analytics dashboard transforming noisy trace streams into calm, legible purple-and-rose spectral charts and keyboard-driven command palettes.',
      vi: 'Dashboard phân tích dành cho lập trình viên, biến luồng dữ liệu phức tạp thành biểu đồ phổ tím-hồng dễ đọc và bảng lệnh điều khiển bằng bàn phím.',
    },
    challenge: {
      en: 'Render tens of thousands of live metric points without locking the main thread or overwhelming visual hierarchy.',
      vi: 'Hiển thị hàng chục nghìn điểm dữ liệu thời gian thực mà không làm đứng luồng chính hoặc gây rối mắt.',
    },
    solution: {
      en: 'Implemented offscreen canvas sparklines, debounced WebSocket batching, and a strict typographic scale in JetBrains Mono.',
      vi: 'Triển khai biểu đồ canvas tối ưu, gom gói dữ liệu WebSocket theo nhịp và hệ thống cỡ chữ chuẩn xác với JetBrains Mono.',
    },
    techStack: ['TypeScript', 'Node.js', 'Canvas 2D', 'Tailwind CSS'],
    accentFrom: '#7e22ce',
    accentTo: '#f43f5e',
    metrics: [
      { label: { en: 'Throughput', vi: 'Lưu lượng xử lý' }, value: '45k/s' },
      { label: { en: 'Bundle Size', vi: 'Kích thước gói' }, value: '82 KB' },
      { label: { en: 'Uptime', vi: 'Độ ổn định' }, value: '99.98%' },
    ],
    liveUrl: 'https://ducanh.dev/velvet-telemetry',
    repoUrl: 'https://github.com/ducanh-dev/velvet-telemetry',
  },
];
