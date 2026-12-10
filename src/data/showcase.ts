import type {
  ImpactMetricItem,
  LabExperimentItem,
  RecognitionItem,
  ServicePillarItem,
  TestimonialItem,
} from '@/types/portfolio';

export const IMPACT_METRICS: ImpactMetricItem[] = [
  {
    id: 'shipped-products',
    value: 24,
    suffix: '+',
    label: {
      en: 'Shipped Products',
      vi: 'Sản phẩm Triển khai',
    },
    detail: {
      en: 'Editorial web & interactive apps',
      vi: 'Web editorial & ứng dụng tương tác',
    },
  },
  {
    id: 'years-craft',
    value: 4,
    suffix: '+',
    label: {
      en: 'Years Craft',
      vi: 'Năm Kinh nghiệm',
    },
    detail: {
      en: 'Frontend & motion architecture',
      vi: 'Kiến trúc frontend & chuyển động',
    },
  },
  {
    id: 'core-web-vitals',
    value: 99,
    suffix: '/100',
    label: {
      en: 'Core Web Vitals',
      vi: 'Chỉ số Core Web Vitals',
    },
    detail: {
      en: 'Lighthouse performance target',
      vi: 'Chuẩn hiệu năng Lighthouse',
    },
  },
  {
    id: 'motion-budget',
    value: 60,
    suffix: 'fps',
    label: {
      en: 'Motion Budget',
      vi: 'Chuẩn Chuyển động',
    },
    detail: {
      en: 'GPU-composited CSS 3D',
      vi: 'Biến đổi CSS 3D tối ưu GPU',
    },
  },
];

export const SERVICE_PILLARS: ServicePillarItem[] = [
  {
    id: 'editorial-web-architecture',
    indexLabel: '01',
    title: {
      en: 'Editorial Web Architecture',
      vi: 'Kiến trúc Web Editorial',
    },
    subtitle: {
      en: 'Next.js App Router, streaming SSR & sub-second speed',
      vi: 'Next.js App Router, streaming SSR & tốc độ dưới 1 giây',
    },
    description: {
      en: 'Full-stack React 19 & Next.js platforms crafted around crisp typographic hierarchy, structured SEO metadata, and sub-second first paint without sacrificing atmospheric depth.',
      vi: 'Xây dựng nền tảng React 19 & Next.js với phân cấp typography sắc nét, dữ liệu SEO chuẩn chỉnh và tốc độ hiển thị đầu tiên dưới 1 giây mà vẫn giữ trọn chiều sâu thẩm mỹ.',
    },
    deliverables: [
      { en: 'Next.js App Router', vi: 'Next.js App Router' },
      { en: 'Streaming SSR & RSC', vi: 'Streaming SSR & RSC' },
      { en: 'Sub-second LCP', vi: 'Tối ưu LCP < 1s' },
      { en: 'Structured SEO & i18n', vi: 'SEO & Đa ngôn ngữ' },
    ],
    slaTag: {
      en: '99/100 Core Web Vitals',
      vi: '99/100 Core Web Vitals',
    },
    wireframeVariant: 'architecture',
    accentFrom: '#a855f7',
    accentTo: '#ec4899',
  },
  {
    id: 'kinetic-3d-stages',
    indexLabel: '02',
    title: {
      en: '60fps Kinetic & 3D Stages',
      vi: 'Chuyển động 60fps & Sân khấu 3D',
    },
    subtitle: {
      en: 'Pure-CSS 3D perspective & spring choreography',
      vi: 'Phối cảnh CSS 3D thuần túy & biên đạo chuyển động lò xo',
    },
    description: {
      en: 'Expressive product showcases driven purely by GPU-composited CSS 3D transforms, spring physics, and touch-safe pointer interactions with strict reduced-motion parity.',
      vi: 'Trình diễn sản phẩm giàu cảm xúc bằng biến đổi CSS 3D tối ưu GPU, vật lý lò xo và tương tác vuốt chạm mượt mà, luôn tôn trọng tùy chọn giảm chuyển động.',
    },
    deliverables: [
      { en: 'CSS 3D Perspective', vi: 'Phối cảnh CSS 3D' },
      { en: 'Spring Physics UI', vi: 'Giao diện Vật lý Lò xo' },
      { en: 'GPU Layer Budgeting', vi: 'Tối ưu Tầng GPU' },
      { en: 'Reduced-Motion Parity', vi: 'Chuẩn Giảm Chuyển động' },
    ],
    slaTag: {
      en: '60fps Motion Budget',
      vi: 'Chuẩn Chuyển động 60fps',
    },
    wireframeVariant: 'motion',
    accentFrom: '#9333ea',
    accentTo: '#f472b6',
  },
  {
    id: 'interactive-web-audio',
    indexLabel: '03',
    title: {
      en: 'Interactive Web Audio & DSP',
      vi: 'Web Audio & Xử lý Âm thanh Tương tác',
    },
    subtitle: {
      en: 'Real-time FFT visualizers, LRC sync & synth rigs',
      vi: 'Phổ nhạc FFT thời gian thực, đồng bộ LRC & bộ tổng hợp âm',
    },
    description: {
      en: 'Bespoke browser soundstages combining Web Audio API synthesis, frame-accurate LRC lyric engines, and reactive LED spectrum canvases with zero-dependency fallbacks.',
      vi: 'Sân khấu âm thanh trình duyệt kết hợp tổng hợp Web Audio API, bộ đồng bộ lời LRC chính xác từng khung hình và phổ LED phản hồi theo tần số.',
    },
    deliverables: [
      { en: 'Real-Time FFT Spectrum', vi: 'Phổ FFT Thời gian thực' },
      { en: 'LRC Timestamp Engine', vi: 'Đồng bộ LRC Chính xác' },
      { en: 'Procedural Web Synth', vi: 'Synth Âm thanh Trực tiếp' },
      { en: 'Tactile UI Micro-Audio', vi: 'Vi Âm thanh Tương tác' },
    ],
    slaTag: {
      en: '< 16ms Sync Drift',
      vi: 'Độ lệch < 16ms',
    },
    wireframeVariant: 'audio',
    accentFrom: '#c084fc',
    accentTo: '#db2777',
  },
  {
    id: 'design-systems-tokens',
    indexLabel: '04',
    title: {
      en: 'Design Systems & Token Craft',
      vi: 'Hệ thống Thiết kế & Design Token',
    },
    subtitle: {
      en: 'Multi-layer tokens, WCAG primitives & strict types',
      vi: 'Token đa tầng, component chuẩn WCAG & TypeScript chặt chẽ',
    },
    description: {
      en: 'Scalable primitive-to-component token architectures, keyboard-accessible React UI kits, and living documentation built to keep engineering and brand voice aligned.',
      vi: 'Kiến trúc token đa tầng từ nền tảng đến component, bộ UI React hỗ trợ truy cập bàn phím và hợp đồng TypeScript nghiêm ngặt giúp đồng bộ kỹ thuật và nhận diện.',
    },
    deliverables: [
      { en: '3-Layer CSS Tokens', vi: 'Design Token 3 Tầng' },
      { en: 'WCAG AA Primitives', vi: 'Component chuẩn WCAG' },
      { en: 'Strict TypeScript API', vi: 'Hợp đồng TypeScript' },
      { en: 'Motion & Glass Specs', vi: 'Quy chuẩn Kính mờ & Motion' },
    ],
    slaTag: {
      en: 'Zero Runtime Drift',
      vi: 'Đồng bộ Thiết kế - Code',
    },
    wireframeVariant: 'system',
    accentFrom: '#7e22ce',
    accentTo: '#f43f5e',
  },
];

export const LAB_EXPERIMENTS: LabExperimentItem[] = [
  {
    id: 'editorial-wireframe-grid',
    indexLabel: '01',
    stepLabel: {
      en: 'Phase 01 · Blueprint',
      vi: 'Giai đoạn 01 · Phác thảo',
    },
    title: {
      en: 'Editorial Wireframe Grid',
      vi: 'Phác họa Lưới Editorial',
    },
    hypothesis: {
      en: 'Anchoring oversized display type to a 12-column rhythm unlocks magazine presence before any visual flourish.',
      vi: 'Neo giữ kiểu chữ display cỡ lớn trên nhịp lưới 12 cột tạo cảm giác tạp chí sắc sảo trước khi thêm hiệu ứng ánh sáng.',
    },
    description: {
      en: 'Every build begins with a strict typographic scale, hairline grid divisions, and semantic CSS custom properties so layout shifts stay at zero.',
      vi: 'Mỗi dự án khởi đầu với thang tỷ lệ chữ rõ ràng, đường chia lưới mảnh và biến CSS ngữ nghĩa để triệt tiêu hoàn toàn hiện tượng xô lệch bố cục.',
    },
    techChips: ['12-Col Grid', 'Fluid Type', 'Zero CLS'],
    metricLabel: {
      en: 'First Contentful Target',
      vi: 'Mục tiêu Hiển thị',
    },
    metricValue: 'LCP < 0.8s',
    accentFrom: '#a855f7',
    accentTo: '#ec4899',
  },
  {
    id: 'spring-pendulum-physics',
    indexLabel: '02',
    stepLabel: {
      en: 'Phase 02 · Tactile',
      vi: 'Giai đoạn 02 · Xúc giác',
    },
    title: {
      en: 'Spring Pendulum Physics',
      vi: 'Vật lý Lò xo & Dây đeo',
    },
    hypothesis: {
      en: 'Coupling pointer drag offsets to a quadratic Bezier cord turns static identity cards into tactile physical artifacts.',
      vi: 'Gắn độ lệch kéo thả con trỏ vào đường cong Bezier bậc hai biến thẻ thông tin tĩnh thành vật thể có trọng lượng.',
    },
    description: {
      en: 'Fine-pointer spring constraints pair with touch-pan-y safe drag thresholds so desktop visitors feel physical tension while mobile scrolling remains effortless.',
      vi: 'Ràng buộc lò xo trên chuột tinh kết hợp ngưỡng kéo an toàn touch-pan-y giúp máy tính có độ đàn hồi chân thực mà không cản trở cuộn trang di động.',
    },
    techChips: ['Bezier SVG', 'Spring Rig', 'touch-pan-y'],
    metricLabel: {
      en: 'Damped Harmonic Response',
      vi: 'Phản hồi Đàn hồi',
    },
    metricValue: '260Hz Spring',
    accentFrom: '#9333ea',
    accentTo: '#f472b6',
  },
  {
    id: 'dual-engine-lrc-synth',
    indexLabel: '03',
    stepLabel: {
      en: 'Phase 03 · Audio DSP',
      vi: 'Giai đoạn 03 · Âm thanh DSP',
    },
    title: {
      en: 'Dual-Engine LRC & Synth',
      vi: 'Đồng bộ LRC & Synth Kép',
    },
    hypothesis: {
      en: 'Pairing HTML5 Audio playback with a polyphonic Web Audio fallback guarantees uninterrupted lyric flow in any browser.',
      vi: 'Kết hợp trình phát HTML5 Audio cùng bộ tổng hợp Web Audio dự phòng đảm bảo dòng chảy lyric không bao giờ đứt đoạn.',
    },
    description: {
      en: 'Timestamped LRC indices synchronize lyric sweep progress and real-time AnalyserNode frequency bars inside a unified audio clock.',
      vi: 'Chỉ mục LRC theo mili-giây đồng bộ hiệu ứng quét từng chữ và cột phổ tần AnalyserNode trên cùng một đồng hồ thời gian thực.',
    },
    techChips: ['Web Audio API', 'LRC Parser', 'FFT 64-Bin'],
    metricLabel: {
      en: 'Clock Synchronization',
      vi: 'Độ chuẩn Đồng bộ',
    },
    metricValue: '< 16ms Drift',
    accentFrom: '#c084fc',
    accentTo: '#db2777',
  },
  {
    id: 'mechanical-keycap-rig',
    indexLabel: '04',
    stepLabel: {
      en: 'Phase 04 · Micro-Audio',
      vi: 'Giai đoạn 04 · Vi Âm thanh',
    },
    title: {
      en: '3D Mechanical Keycap Rig',
      vi: 'Bàn phím Cơ 3D Tương tác',
    },
    hypothesis: {
      en: 'Synthesizing procedural click-clack transients on keypress rewards exploration without shipping heavy audio samples.',
      vi: 'Tổng hợp âm thanh nhấn phím cơ bằng thuật toán mang lại phản hồi xúc giác tức thì mà không cần tải thêm tệp âm thanh nặng.',
    },
    description: {
      en: 'Layered CSS box-shadow keycap stems compress 5px on press while filtered noise bursts and pitch-tuned oscillators fire with zero network latency.',
      vi: 'Các phím nổi khối 3D lún xuống 5px khi nhấn đồng thời kích hoạt xung nhiễu lọc băng thông và dao động tần số không độ trễ.',
    },
    techChips: ['CSS 3D Keycap', 'Noise Synth', 'Keyboard Nav'],
    metricLabel: {
      en: 'External Audio Payload',
      vi: 'Dung lượng Tải thêm',
    },
    metricValue: 'Zero Assets',
    accentFrom: '#a855f7',
    accentTo: '#f43f5e',
  },
  {
    id: 'gpu-compositing-telemetry',
    indexLabel: '05',
    stepLabel: {
      en: 'Phase 05 · Ship Audit',
      vi: 'Giai đoạn 05 · Kiểm định',
    },
    title: {
      en: 'GPU Compositing Telemetry',
      vi: 'Kiểm định Tối ưu GPU 60fps',
    },
    hypothesis: {
      en: 'Restricting 3D stage transitions to transform and opacity preserves silky frame pacing across desktop and mobile GPUs.',
      vi: 'Giới hạn hiệu ứng sân khấu 3D trong transform và opacity giữ nhịp khung hình mượt mà trên cả GPU máy tính và di động.',
    },
    description: {
      en: 'Before shipping, every 3D deck is profiled for compositor-only layers, backface isolation, keyboard navigation, and prefers-reduced-motion compliance.',
      vi: 'Trước khi bàn giao, mọi sân khấu 3D đều được kiểm tra tầng compositor, cô lập mặt sau, điều hướng bàn phím và chế độ giảm chuyển động.',
    },
    techChips: ['preserve-3d', 'A11y Audit', 'Reduced Motion'],
    metricLabel: {
      en: 'Verified Frame Pacing',
      vi: 'Nhịp Khung hình',
    },
    metricValue: '60fps Locked',
    accentFrom: '#7e22ce',
    accentTo: '#ec4899',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-nocturne',
    indexLabel: '01',
    quote: {
      en: 'Duc Anh turned our luxury lookbook brief into an editorial flagship that felt effortless at 60fps. Our mobile conversion climbed immediately after launch.',
      vi: 'Đức Anh đã biến bản phác thảo lookbook cao cấp của chúng tôi thành một trang web chuẩn tạp chí mượt mà 60fps. Tỷ lệ chuyển đổi trên di động tăng rõ rệt ngay tuần đầu ra mắt.',
    },
    author: 'Minh Khanh Nguyen',
    role: {
      en: 'Creative Director',
      vi: 'Giám đốc Sáng tạo',
    },
    organization: 'Nocturne Interactive Studio',
    projectTag: {
      en: 'Nocturne Atelier · Flagship Launch',
      vi: 'Nocturne Atelier · Ra mắt Flagship',
    },
    highlightMetric: '99/100 Perf',
    accentFrom: '#a855f7',
    accentTo: '#ec4899',
  },
  {
    id: 'testi-lumen',
    indexLabel: '02',
    quote: {
      en: 'Few engineers bridge strict TypeScript design tokens with genuine visual soul. His component architecture cut our product handoff time nearly in half.',
      vi: 'Hiếm có kỹ sư nào kết hợp được hệ thống design token TypeScript chặt chẽ với cảm quan thị giác tinh tế như Đức Anh. Kiến trúc của bạn ấy rút ngắn gần một nửa thời gian bàn giao.',
    },
    author: 'Elena Tran',
    role: {
      en: 'Head of Product Design',
      vi: 'Trưởng nhóm Thiết kế Sản phẩm',
    },
    organization: 'Lumen Craft Lab',
    projectTag: {
      en: 'Lumen Multi-Brand Design System',
      vi: 'Hệ thống Design System Lumen',
    },
    highlightMetric: '+38% Conv',
    accentFrom: '#9333ea',
    accentTo: '#f472b6',
  },
  {
    id: 'testi-aurora',
    indexLabel: '03',
    quote: {
      en: 'The Web Audio LRC soundstage he engineered held sub-frame sync across every device we tested, even with custom procedural fallback synthesis.',
      vi: 'Sân khấu âm thanh Web Audio đồng bộ lời LRC mà Đức Anh xây dựng giữ độ chính xác từng khung hình trên mọi thiết bị, kể cả khi chuyển sang bộ synth dự phòng.',
    },
    author: 'Marcus Vance',
    role: {
      en: 'Audio Product Lead',
      vi: 'Trưởng nhóm Sản phẩm Âm thanh',
    },
    organization: 'Soundfield Collective',
    projectTag: {
      en: 'Aurora Soundstage · DSP Engine',
      vi: 'Aurora Soundstage · Bộ xử lý DSP',
    },
    highlightMetric: '< 16ms Sync',
    accentFrom: '#c084fc',
    accentTo: '#db2777',
  },
  {
    id: 'testi-velvet',
    indexLabel: '04',
    quote: {
      en: 'From tactile micro-interactions to keyboard-first telemetry views, every detail shipped clean, accessible, and noticeably faster than our legacy stack.',
      vi: 'Từ những tương tác vi mô giàu cảm xúc đến giao diện giám sát tối ưu bàn phím, mọi chi tiết đều sạch sẽ, chuẩn truy cập và nhanh vượt trội so với hệ thống cũ.',
    },
    author: 'Bao Chau Le',
    role: {
      en: 'Co-Founder & CTO',
      vi: 'Đồng sáng lập & CTO',
    },
    organization: 'Velvet Cloud Labs',
    projectTag: {
      en: 'Velvet Telemetry Cockpit',
      vi: 'Bảng điều khiển Velvet Telemetry',
    },
    highlightMetric: '60fps Craft',
    accentFrom: '#7e22ce',
    accentTo: '#f43f5e',
  },
];

export const RECOGNITIONS: RecognitionItem[] = [
  {
    id: 'rec-awwwards-hm',
    year: '2026',
    title: {
      en: 'Site of the Day Nominee',
      vi: 'Đề cử Site of the Day',
    },
    issuer: 'Awwwards',
    category: {
      en: 'Editorial & Audio Craft',
      vi: 'Biên tập & Âm thanh Tương tác',
    },
    badge: 'SOTD · NOM',
  },
  {
    id: 'rec-fwa-spotlight',
    year: '2025',
    title: {
      en: 'Interactive Soundstage Pick',
      vi: 'Bình chọn Sân khấu Tương tác',
    },
    issuer: 'FWA Showcase',
    category: {
      en: 'Web Audio & Motion',
      vi: 'Web Audio & Chuyển động',
    },
    badge: 'FWA · PICK',
  },
  {
    id: 'rec-cssda-kudos',
    year: '2025',
    title: {
      en: 'UI / UX / Innovation Trio',
      vi: 'Bộ ba UI / UX / Sáng tạo',
    },
    issuer: 'CSS Design Awards',
    category: {
      en: 'Nocturne Atelier Commerce',
      vi: 'Thương mại điện tử Nocturne',
    },
    badge: 'CSSDA · 3X',
  },
  {
    id: 'rec-nextjs-showcase',
    year: '2024',
    title: {
      en: 'Featured Design Systems Craft',
      vi: 'Tiêu biểu Kiến trúc Design System',
    },
    issuer: 'Vietnam Frontend Guild',
    category: {
      en: 'Performance & Tokens',
      vi: 'Hiệu năng & Design Token',
    },
    badge: 'VFG · TOP',
  },
];
