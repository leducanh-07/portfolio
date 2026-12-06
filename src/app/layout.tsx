import type { Metadata, Viewport } from 'next';
import {
  Anton,
  Barlow_Condensed,
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from 'next/font/google';
import { AudioProvider } from '@/context/AudioContext';
import { LanguageProvider } from '@/context/LanguageContext';
import './globals.css';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  'https://ducanh-portfolio.vercel.app';

const anton = Anton({
  subsets: ['latin', 'vietnamese'],
  weight: ['400'],
  variable: '--font-anton',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const syne = Syne({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#050408',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Duc Anh — Creative Developer & UI Engineer',
    template: '%s | Duc Anh',
  },
  description:
    'Personal portfolio of Duc Anh — dark mystical editorial web experiences, interactive motion, and synced-lyrics audio craft.',
  keywords: [
    'Duc Anh',
    'Creative Developer',
    'UI Engineer',
    'Next.js',
    'Portfolio',
    'Frontend Engineer',
    'Vietnam',
  ],
  authors: [{ name: 'Duc Anh' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['vi_VN'],
    url: siteUrl,
    siteName: 'Duc Anh Portfolio',
    title: 'Duc Anh — Creative Developer & UI Engineer',
    description:
      'Dark mystical editorial web experiences, interactive motion, and synced-lyrics audio craft.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Duc Anh — Creative Developer & UI Engineer',
    description:
      'Dark mystical editorial web experiences, interactive motion, and synced-lyrics audio craft.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${anton.variable} ${barlowCondensed.variable} ${cormorantGaramond.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} ${syne.variable}`}
    >
      <body className="bg-[#050408] text-slate-100 antialiased selection:bg-purple-500/30 selection:text-fuchsia-100">
        <LanguageProvider>
          <AudioProvider>{children}</AudioProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
