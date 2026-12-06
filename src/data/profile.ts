import type { ProfileData } from '@/types/portfolio';

export const PROFILE: ProfileData = {
  name: 'Duc Anh',
  monogram: 'DA',
  role: {
    en: 'Creative Developer & UI Engineer',
    vi: 'Lập trình viên Sáng tạo & Kỹ sư Giao diện',
  },
  location: {
    en: 'Ho Chi Minh City, Vietnam',
    vi: 'TP. Hồ Chí Minh, Việt Nam',
  },
  availability: {
    en: 'Available for Select Projects · 2026',
    vi: 'Sẵn sàng cho Dự án Chọn lọc · 2026',
  },
  email: 'lducanh2707@gmail.com',
  heroHeadlinePrefix: {
    en: 'Crafting digital experiences with',
    vi: 'Kiến tạo trải nghiệm số mang',
  },
  heroHeadlineHighlight: {
    en: 'mystical precision.',
    vi: 'chiều sâu huyền ảo.',
  },
  heroSubtitle: {
    en: 'I blend editorial typography, fluid 60fps motion, and interactive Web Audio to build memorable web products that feel alive.',
    vi: 'Tôi kết hợp typography biên tập sắc nét, chuyển động mượt mà 60fps và Web Audio tương tác để tạo nên những sản phẩm web giàu cảm xúc.',
  },
  aboutLead: {
    en: 'Bridging engineering rigor with nocturnal editorial aesthetics.',
    vi: 'Kết nối tư duy kỹ thuật chặt chẽ với thẩm mỹ biên tập đương đại.',
  },
  aboutBio: [
    {
      en: "I'm Duc Anh — a creative developer and UI engineer obsessed with the space where clean architecture meets tactile, atmospheric interfaces. Every scroll, hover, and micro-sound is tuned so software feels intentional rather than generic.",
      vi: 'Mình là Đức Anh — một lập trình viên sáng tạo và kỹ sư giao diện bị cuốn hút bởi giao điểm giữa kiến trúc code sạch và những trải nghiệm thị giác giàu chất thơ. Từng nhịp cuộn, điểm chạm hay âm thanh nhỏ đều được tinh chỉnh để sản phẩm mang dấu ấn riêng.',
    },
    {
      en: 'Over the past four years, I have built design systems, WebGL/Canvas visualizers, and high-craft Next.js applications — pairing performance budgets with expressive motion.',
      vi: 'Trong bốn năm qua, mình tập trung xây dựng hệ thống thiết kế (Design System), trình diễn đồ họa Canvas/Web Audio và các ứng dụng Next.js hiệu năng cao — cân bằng giữa tốc độ thực thi và ngôn ngữ chuyển động tinh tế.',
    },
  ],
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/leducanh-07',
      handle: '@ducanh-dev',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/ducanh-dev',
      handle: 'in/ducanh-dev',
    },
    {
      id: 'x',
      label: 'X / Twitter',
      href: 'https://x.com/ducanh_ui',
      handle: '@ducanh_ui',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://instagram.com/ducanh.studio',
      handle: '@ducanh.studio',
    },
  ],
  timeline: [
    {
      id: 'tl-2026',
      period: '2025 — 2026',
      title: {
        en: 'Senior Creative Frontend Engineer',
        vi: 'Kỹ sư Frontend Sáng tạo Cấp cao',
      },
      organization: 'Nocturne Interactive Studio',
      description: {
        en: 'Leading motion architecture, editorial web experiences, and real-time audio-reactive interfaces in Next.js and React.',
        vi: 'Dẫn dắt kiến trúc chuyển động, trải nghiệm web phong cách editorial và giao diện tương tác âm thanh thời gian thực trên Next.js & React.',
      },
    },
    {
      id: 'tl-2024',
      period: '2023 — 2025',
      title: {
        en: 'UI Engineer & Design Systems Lead',
        vi: 'Kỹ sư Giao diện & Phụ trách Design System',
      },
      organization: 'Lumen Craft Lab',
      description: {
        en: 'Architected a multi-brand token system, accessible component primitives, and GPU-accelerated micro-interaction libraries.',
        vi: 'Xây dựng hệ thống design token đa thương hiệu, thư viện component chuẩn truy cập và bộ micro-interaction tối ưu GPU.',
      },
    },
    {
      id: 'tl-2022',
      period: '2022 — 2023',
      title: {
        en: 'Frontend & Creative Technologist',
        vi: 'Lập trình viên Frontend & Công nghệ Sáng tạo',
      },
      organization: 'Independent Studio',
      description: {
        en: 'Shipped interactive launch pages, custom audio players, and bilingual digital portfolios for founders and artists.',
        vi: 'Triển khai các trang ra mắt sản phẩm tương tác, trình phát nhạc tùy biến và portfolio song ngữ cho nhà sáng lập và nghệ sĩ.',
      },
    },
  ],
  skills: [
    { name: 'Next.js', category: 'frontend', level: 'Core' },
    { name: 'TypeScript', category: 'frontend', level: 'Strict' },
    { name: 'React', category: 'frontend', level: '19.x' },
    { name: 'Tailwind CSS', category: 'design', level: 'v4' },
    { name: 'Framer Motion', category: 'motion', level: '60fps' },
    { name: 'Web Audio API', category: 'motion', level: 'DSP / Synth' },
    { name: 'Node.js', category: 'backend', level: 'Runtime' },
    { name: 'UI/Motion Design', category: 'design', level: 'Editorial' },
  ],
};
