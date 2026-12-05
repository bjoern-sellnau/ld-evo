import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import '@/fonts/orbit.css';
import '@/orbit/orbit.css';

// Eigenes Root-Layout: Die Wallpaper-Styles setzen html/body global (overflow hidden, schwarz) und dürfen die Site nicht berühren.
// Schriftdateien aus dem Repo (src/fonts/, `npm run fonts`); weitere Zeichensätze („<Name> Ext“) und die angeglichene
// Ersatzschrift („<Name> Fallback“) im generierten @/fonts/orbit.css — Näheres in src/site/fonts.ts.
const inter = localFont({
  src: [
    { path: '../../fonts/inter-latin-normal.woff2', weight: '200', style: 'normal' },
    { path: '../../fonts/inter-latin-normal.woff2', weight: '300', style: 'normal' },
    { path: '../../fonts/inter-latin-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/inter-latin-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../fonts/inter-latin-normal.woff2', weight: '900', style: 'normal' },
  ],
  adjustFontFallback: false,
  fallback: ["'Inter Ext'", "'Inter Fallback'"],
  variable: '--orbit-inter',
  display: 'swap',
});
// JetBrains Mono nur in 400: dafür liefert Google eine eigene, kleinere Datei
const mono = localFont({
  src: [{ path: '../../fonts/jetbrains-mono-400-latin-normal.woff2', weight: '400', style: 'normal' }],
  adjustFontFallback: false,
  fallback: ["'JetBrains Mono Ext'", "'JetBrains Mono Fallback'"],
  variable: '--orbit-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ORBIT OS · Wallpapers',
  description: 'Dreizehn interaktive GPU-Shader-Wallpapers, die auf Cursor und Klicks reagieren.',
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/favicon.svg` },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#000000' };

export default function OrbitLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
