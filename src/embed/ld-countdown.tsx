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
import { useCallback, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { CountdownFrame } from '@/site/hero/CountdownFrame';
import { countdownWidgetCfg } from '@/site/hero/countdown';
import { cdT, type CdLang } from '@/site/hero/countdownText';
import './ld-countdown.css';

/** Styles der Uhr als Text — setzt der Build ein (scripts/build-embed.mjs). */
declare const __LDCD_CSS__: string;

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

const RM = '(prefers-reduced-motion: reduce)';
const subscribeRm = (cb: () => void) => {
  const m = window.matchMedia?.(RM);
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
};

/** Adressen für Video und Vorschaubild: relativ, http(s) oder blob — keine anderen Schemata (javascript:, data: …). */
export function safeUrl(u: string | undefined): string | undefined {
  const s = u?.trim();
  if (!s) return undefined;
  return /^(https?:|blob:)/i.test(s) || !/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : undefined;
}

/** Ziel als Augenblick, wenn es eine ISO-Zeit mit Zone oder ein Date ist — sonst null (dann gilt deutsche Zeit). */
export function absoluteTarget(date: string | Date | undefined): number | null {
  if (date instanceof Date) return Number.isNaN(date.getTime()) ? null : date.getTime();
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/i.test(date.trim())) return null;
  const ms = Date.parse(date.trim());
  return Number.isNaN(ms) ? null : ms;
}

const pageLang = (): CdLang =>
  typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'de';

/**
 * Die Uhr als React-Komponente. Rendert ein Element mit Shadow DOM; der Inhalt entsteht erst im Browser (kein
 * Server-Markup, also auch keine Abweichung beim Hydrieren).
 */
export function LdCountdown(p: LdCountdownProps) {
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const attach = useCallback((el: HTMLDivElement | null) => {
    if (el) setRoot(el.shadowRoot ?? el.attachShadow({ mode: 'open' }));
  }, []);
  const reduce = useSyncExternalStore(
    subscribeRm,
    () => !!window.matchMedia?.(RM).matches,
    () => true,
  );
  const lang = p.lang ?? pageLang();
  const abs = absoluteTarget(p.date);
  const base = countdownWidgetCfg({ ...p, date: abs === null && typeof p.date === 'string' ? p.date : undefined });
  const cfg = abs === null ? base : { ...base, target: abs };
  return (
    <div ref={attach} className={p.className} style={{ display: 'block', ...p.style }}>
      {root &&
        createPortal(
          <>
            <style>{__LDCD_CSS__}</style>
            <div className="ldcd-app" lang={lang}>
              <CountdownFrame
                cfg={cfg}
                tick={p.tick !== false}
                round={p.round !== false}
                videoSrc={safeUrl(p.video)}
                posterSrc={safeUrl(p.poster)}
                videoLabel={p.videoLabel}
                // ein nicht lesbares Ziel ist ein Fehler beim Einbauen: sichtbar melden, statt still auf die Vorgabe zu zählen
                hint
                t={cdT(lang)}
                motionOk={p.animations !== false && !reduce}
              />
            </div>
          </>,
          root,
        )}
    </div>
  );
}

export interface LdCountdownHandle {
  /** Eigenschaften ändern (nur die genannten; die übrigen bleiben). */
  update(next: Partial<LdCountdownProps>): void;
  /** Uhr entfernen. */
  unmount(): void;
}

/** Die Uhr in ein Element einer beliebigen Seite setzen. */
export function mount(el: Element, props: LdCountdownProps = {}): LdCountdownHandle {
  const root = createRoot(el);
  let cur = props;
  root.render(<LdCountdown {...cur} />);
  return {
    update(next) {
      cur = { ...cur, ...next };
      root.render(<LdCountdown {...cur} />);
    },
    unmount() {
      root.unmount();
    },
  };
}
