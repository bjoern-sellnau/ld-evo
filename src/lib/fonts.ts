import localFont from 'next/font/local';
import '../fonts/lib.css';

// Schriftdateien aus dem Repo (src/fonts/, `npm run fonts`); weitere Zeichensätze als „<Name> Ext“ im generierten
// ../fonts/lib.css — Näheres in src/site/fonts.ts.

/**
 * Space Grotesk 500/700 (Logo-Handoff README §2): nur noch Lockups der Produktfamilie (LD Flow., LD Nova. …),
 * selbst gehostet via next/font, swap. Ohne Preload — die Site-Seiten brauchen sie nicht mehr, geladen wird sie
 * erst, wo ein Produkt-Lockup steht.
 */
export const spaceGrotesk = localFont({
  src: [
    { path: '../fonts/space-grotesk-latin-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/space-grotesk-latin-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ["'Space Grotesk Ext'", 'system-ui', 'sans-serif'],
  variable: '--loona-font-space-grotesk',
});

/** Manrope 500/800 — Wortmarke „loona! designs“ (Brand-System 2026-10, README „Wortmarke“). */
export const manrope = localFont({
  src: [
    { path: '../fonts/manrope-latin-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/manrope-latin-normal.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ["'Manrope Ext'", 'system-ui', 'sans-serif'],
  variable: '--loona-font-manrope',
});
