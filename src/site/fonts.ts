import localFont from 'next/font/local';
import '../fonts/site.css';

/*
 * Die Schriftdateien liegen im Repo (src/fonts/, geholt mit `npm run fonts` — scripts/sync-fonts.mjs): Der Build lädt
 * nichts mehr von Google Fonts. Es sind dieselben Dateien wie vorher mit next/font/google, mit denselben Schnitten:
 * hier der Zeichensatz „latin“ (je Familie und Stil eine variable Datei), die weiteren Zeichensätze als Familie
 * „<Name> Ext“ und die angeglichene Ersatzschrift „<Name> Fallback“ im generierten ../fonts/site.css. Deshalb ist
 * `adjustFontFallback` aus und beide stehen als Ersatzschriften in der Liste — in dieser Reihenfolge.
 *
 * next/font vergibt eigene Familiennamen: nie „JetBrains Mono“ ins CSS oder in einen Canvas schreiben, sondern die
 * Variable (--ld-font-mono …) bzw. für Canvas-Text `monoCanvas` nehmen.
 */

/** Site-Schriften (Site-README §Typografie): Instrument Sans 400–700 inkl. italic, JetBrains Mono 400–700. */
export const instrumentSans = localFont({
  src: [
    { path: '../fonts/instrument-sans-latin-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/instrument-sans-latin-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/instrument-sans-latin-normal.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/instrument-sans-latin-normal.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/instrument-sans-latin-italic.woff2', weight: '400', style: 'italic' },
    { path: '../fonts/instrument-sans-latin-italic.woff2', weight: '500', style: 'italic' },
    { path: '../fonts/instrument-sans-latin-italic.woff2', weight: '600', style: 'italic' },
    { path: '../fonts/instrument-sans-latin-italic.woff2', weight: '700', style: 'italic' },
  ],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ["'Instrument Sans Ext'", "'Instrument Sans Fallback'"],
  variable: '--ld-font-sans',
});

export const jetbrainsMono = localFont({
  src: [
    { path: '../fonts/jetbrains-mono-latin-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/jetbrains-mono-latin-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jetbrains-mono-latin-normal.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/jetbrains-mono-latin-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ["'JetBrains Mono Ext'", "'JetBrains Mono Fallback'"],
  variable: '--ld-font-mono',
});

/**
 * JetBrains Mono für Canvas-Text (Hero-Engine): der Familienname von next/font samt den weiteren Zeichensätzen, ohne
 * die angeglichene Ersatzschrift — im Canvas folgt wie im Prototyp „monospace“.
 */
export const monoCanvas = jetbrainsMono.style.fontFamily
  .split(',')
  .map((family) => family.trim())
  .filter((family) => !family.includes('Fallback'))
  .join(', ');

/**
 * Design-Richtung „Beyond“ (Entwurf github.com/bjoern-sellnau/ld-path-to-beyond, src/app/layout.tsx): Unbounded für
 * Überschriften, Geist + Geist Mono für Text. Ohne Preload — geladen wird erst, wenn „Schrift & Verlauf“ an ist.
 */
export const bxDisplay = localFont({
  src: [
    { path: '../fonts/unbounded-latin-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/unbounded-latin-normal.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/unbounded-latin-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ["'Unbounded Ext'", 'system-ui', 'sans-serif'],
  variable: '--bx-font-display',
});

export const bxSans = localFont({
  src: [{ path: '../fonts/geist-latin-normal.woff2', weight: '100 900', style: 'normal' }],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ["'Geist Ext'", 'system-ui', 'sans-serif'],
  variable: '--bx-font-sans',
});

export const bxMono = localFont({
  src: [{ path: '../fonts/geist-mono-latin-normal.woff2', weight: '100 900', style: 'normal' }],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ["'Geist Mono Ext'", 'ui-monospace', 'monospace'],
  variable: '--bx-font-mono',
});
