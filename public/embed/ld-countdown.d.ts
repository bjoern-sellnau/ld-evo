/*! LD Countdown — die Countdown-Uhr der loona!-designs-Teaser als eigenständige React-App. Gebaut aus ld-evo (src/embed), Quelle b564174652badf45. */
/**
 * LD Countdown — die Countdown-Uhr der Teaser als eigenständige React-App, ohne LD Flow und ohne die Site
 * (Wunsch vom 29.11.2026: „eine React-App ohne LD Flow, die ich in eine andere Seite einbauen kann“).
 *
 * Dieselbe Uhr wie Hero und Widget „Countdown“ (src/site/hero/CountdownFrame.tsx): sieht aus wie das letzte Bild der
 * Teaser-Fassung „Uhr bleibt“ und zählt live; optional läuft davor der Teaser, danach übernimmt die echte Uhr.
 * Gebaut wird daraus mit `npm run embed` (scripts/build-embed.mjs):
 *   public/embed/ld-countdown.js      ein Script für jede Seite (React ist enthalten), hängt sich an [data-ld-countdown]
 *   public/embed/ld-countdown.esm.js  Modul für React-Projekte (react und react-dom kommen vom Projekt)
 *   public/embed/ld-countdown.d.ts    Typen dazu
 * Anleitung und Beispiele: public/embed/countdown-demo.html und docs/LD-FLOW.md → „Countdown außerhalb der Site“.
 *
 * Die Uhr rendert in ein Shadow DOM: Die Styles der Gastseite greifen nicht hinein, die der Uhr nicht hinaus. Schriften
 * lassen sich über CSS-Variablen am Element setzen (--ldcd-font, --ldcd-font-display, --ldcd-font-mono).
 */
import { type CSSProperties } from 'react';
export interface LdCountdownProps {
    /** Fassung: „beyond“ (blau, Titel „LD Beyond.“) oder „jahre“ (orange, „20 Jahre Erfahrung“). Vorgabe: beyond. */
    kind?: 'beyond' | 'jahre';
    /** Eigener Titel und eigene Zeile darunter; leer = Texte der Fassung. */
    title?: string;
    sub?: string;
    /**
     * Ziel: als Text in deutscher Zeit („06.09.2027“, „2027-09-06 18:30“), als ISO-Zeit mit Zone („2027-09-06T00:00:00+02:00“)
     * oder als Date. Leer = Ziel der Fassung.
     */
    date?: string | Date;
    /** Farbe der Anzeige (#RRGGBB); leer = Farbe der Fassung. */
    color?: string;
    /** hörbares Ticken im Sekundentakt, mit Knopf „Ton an/aus“ (Vorgabe: an; Browser geben Ton erst nach einer Eingabe frei). */
    tick?: boolean;
    /** abgerundete Ecken (Vorgabe: ja) */
    round?: boolean;
    /** Teaser davor: Adresse der Videodatei (Fassung „Uhr bleibt“, …-countdown-uhr-…mp4) und ihr Vorschaubild. */
    video?: string;
    poster?: string;
    /** Beschriftung des Videos für Screenreader. */
    videoLabel?: string;
    /** Sprache der Beschriftungen; Vorgabe: Sprache der Seite (<html lang>), sonst Deutsch. */
    lang?: 'de' | 'en';
    /** false = ohne Puls, Blinken und Einblendung (bei „Bewegung reduzieren“ im System ohnehin). */
    animations?: boolean;
    className?: string;
    style?: CSSProperties;
}
/** Adressen für Video und Vorschaubild: relativ, http(s) oder blob — keine anderen Schemata (javascript:, data: …). */
export declare function safeUrl(u: string | undefined): string | undefined;
/** Ziel als Augenblick, wenn es eine ISO-Zeit mit Zone oder ein Date ist — sonst null (dann gilt deutsche Zeit). */
export declare function absoluteTarget(date: string | Date | undefined): number | null;
/**
 * Die Uhr als React-Komponente. Rendert ein Element mit Shadow DOM; der Inhalt entsteht erst im Browser (kein
 * Server-Markup, also auch keine Abweichung beim Hydrieren).
 */
export declare function LdCountdown(p: LdCountdownProps): import("react").JSX.Element;
export interface LdCountdownHandle {
    /** Eigenschaften ändern (nur die genannten; die übrigen bleiben). */
    update(next: Partial<LdCountdownProps>): void;
    /** Uhr entfernen. */
    unmount(): void;
}
/** Die Uhr in ein Element einer beliebigen Seite setzen. */
export declare function mount(el: Element, props?: LdCountdownProps): LdCountdownHandle;
