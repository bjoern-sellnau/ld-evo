/**
 * Countdown-Hero (neu, nicht im Prototyp — Wunsch vom 28.11.2026): die Uhr aus den beiden Countdown-Teasern als Hero
 * der Startseite. Quelle der Form: Trailer-Quelle im Branch `reel`, quelle-trailer/kino.js → KS.clock / kDigit
 * (Sieben-Segment-Ziffern, Titelzeile darüber, Einheiten darunter; Zieltage und Farben wie dort).
 *
 * Zwei Fassungen als Hero-Modi: „LD Beyond. · Die neue Website“ (blau, 06.09.2027) und „Bjoern Sellnau · 20 Jahre
 * Erfahrung“ (orange, 03.09.2027). Titel und Zeile, Zieldatum, Farbe, Ticken und Darstellung sind je Modus frei wählbar
 * (Einstellungen → heroCfg[modus]: title, sub, date, color, tick, solo, appear, appearTitle, appearSub). Hier nur die reine Logik (ohne React/DOM) — testbar.
 */

export const COUNTDOWN_MODES = {
  countdownbeyond: { kind: 'beyond', date: '2027-09-06T00:00', color: '#19A7FF' },
  countdownjahre: { kind: 'jahre', date: '2027-09-03T00:00', color: '#FF7816' },
} as const;

export type CountdownMode = keyof typeof COUNTDOWN_MODES;
export type CountdownKind = (typeof COUNTDOWN_MODES)[CountdownMode]['kind'];

export const isCountdownMode = (mode: string): mode is CountdownMode => Object.hasOwn(COUNTDOWN_MODES, mode);

/** id der Ziffernzeile im Markup — daran richtet der gezeichnete Grund (extra/countdown.ts) seinen Schein aus. */
export const COUNTDOWN_ANCHOR = 'ld-countdown-digits';

/** Das Zieldatum gilt in deutscher Zeit — für alle Besucher derselbe Augenblick, egal wo sie sitzen. */
const TZ = 'Europe/Berlin';

/** Abstand der Zone zu UTC in Millisekunden zum Zeitpunkt ms (Sommerzeit eingerechnet). */
function zoneOffset(ms: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(ms);
  const v = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(v('year'), v('month') - 1, v('day'), v('hour'), v('minute'), v('second')) - Math.floor(ms / 1000) * 1000;
}

/**
 * „2027-09-06T00:00“ (Wert eines datetime-local-Felds, Uhrzeit optional) als Augenblick in deutscher Zeit.
 * Ungültige Angaben → null.
 */
export function berlinInstant(local: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(local);
  if (!m) return null;
  const [y, mo, d, h, mi] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4] ?? 0), Number(m[5] ?? 0)];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  // Tage, die es nicht gibt (31.02.), würde Date.UTC stillschweigend verschieben
  if (new Date(wall).getUTCDate() !== d) return null;
  // zweimal annähern: an Umstellungstagen stimmt der erste Versatz noch nicht
  const first = wall - zoneOffset(wall);
  return wall - zoneOffset(first);
}

/* ------------------------------------------------------------------------------------- Einblendungen ----------- */

/**
 * Einblendungen der Uhr (Wunsch vom 28.11.2026: „20 Stück, sei kreativ“): wie die Anzeige erscheint, wenn die Seite
 * lädt. „Einschlag“ ist die bisherige aus der Uhr-Szene der Teaser, dazu 20 weitere. Die Abläufe stehen in
 * countdown.module.css (Selektor [data-appear='…']); „Durchrattern“ und „Hochzählen“ zeigen zusätzlich für einen
 * Moment andere Ziffern (appearGroups). Reihenfolge = Reihenfolge in den Einstellungen.
 */
export const COUNTDOWN_APPEAR = [
  ['slam', 'Einschlag'],
  ['segmente', 'Segment für Segment'],
  ['rattern', 'Durchrattern'],
  ['hochzaehlen', 'Hochzählen'],
  ['fallen', 'Fallen'],
  ['tiefe', 'Aus der Tiefe'],
  ['fokus', 'Scharfstellen'],
  ['seiten', 'Von den Seiten'],
  ['klappe', 'Klapptafel'],
  ['blende', 'Blende'],
  ['neon', 'Neonröhre'],
  ['strahl', 'Abtaststrahl'],
  ['vorhang', 'Vorhang'],
  ['zeilen', 'Zeilenaufbau'],
  ['stoerung', 'Störung'],
  ['herz', 'Herzschlag'],
  ['bau', 'Zusammenbau'],
  ['tippen', 'Getippt'],
  ['welle', 'Welle'],
  ['pendel', 'Pendel'],
  ['zuendung', 'Zündung'],
] as const;
export type CountdownAppear = (typeof COUNTDOWN_APPEAR)[number][0];
/** „Zufall“: bei jedem Laden eine andere Einblendung. */
export const COUNTDOWN_APPEAR_RANDOM = 'zufall';
const APPEAR_KEYS: readonly string[] = COUNTDOWN_APPEAR.map(([k]) => k);

/** Ereignis, mit dem die Einstellungen die Einblendung noch einmal abspielen (Vorschau beim Auswählen). */
export const COUNTDOWN_REPLAY_EVENT = 'ld-countdown-replay';

/** Die Einblendung, die gespielt wird: die gewählte — oder bei „Zufall“ eine aus der Liste, bestimmt durch seed. */
export function pickAppear(appear: CountdownAppear | typeof COUNTDOWN_APPEAR_RANDOM, seed: number): CountdownAppear {
  if (appear !== COUNTDOWN_APPEAR_RANDOM) return appear;
  const n = COUNTDOWN_APPEAR.length;
  return COUNTDOWN_APPEAR[((Math.floor(seed) % n) + n) % n][0];
}

/** Dauer der beiden Einblendungen, die vorübergehend andere Ziffern zeigen (ms). */
export const APPEAR_DIGITS_MS: Partial<Record<CountdownAppear, number>> = { rattern: 1500, hochzaehlen: 1600 };

/** Zahl in [0, 1) für Bild frame an Stelle i — streut gleichmäßig, ohne erkennbares Muster (Sinus-Hash). */
function scatter(frame: number, i: number): number {
  const x = Math.sin(frame * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
}
/** Ziffer 0–9, die für Bild frame an Stelle i durchrattert. */
const rattle = (frame: number, i: number): number => Math.floor(scatter(frame, i) * 10);

/**
 * Ziffern während einer Einblendung, elapsed Millisekunden nach ihrem Beginn; null = die echten Ziffern gelten
 * (Einblendung ohne eigene Ziffern oder schon vorbei).
 * - rattern: jede Stelle rattert durch Zufallsziffern und rastet von links nach rechts ein (wie ein Spielautomat)
 * - hochzaehlen: die Uhr läuft von null auf die Restzeit hoch und bremst dabei ab (als würde sie gestellt)
 */
export function appearGroups(appear: CountdownAppear, groups: readonly string[], msLeft: number, elapsed: number): string[] | null {
  const dur = APPEAR_DIGITS_MS[appear];
  if (!dur || elapsed >= dur) return null;
  const e = Math.max(0, elapsed);
  if (appear === 'hochzaehlen') {
    const u = e / dur;
    const [d, ...rest] = countdownParts(Math.max(0, msLeft) * (1 - Math.pow(1 - u, 3)));
    return [d.padStart(groups[0]?.length ?? 3, '0'), ...rest];
  }
  const n = groups.reduce((a, g) => a + g.length, 0);
  const frame = Math.floor(e / 45);
  let i = -1;
  return groups.map((g) =>
    [...g]
      .map((ch) => {
        i++;
        const settle = dur * (0.3 + (0.7 * i) / Math.max(1, n - 1)) - 1;
        return e >= settle ? ch : String(rattle(frame, i));
      })
      .join(''),
  );
}

/**
 * Einblendungen von Titel und Zeile (Wunsch vom 28.11.2026): eigene Abläufe für die beiden Textzeilen, getrennt
 * wählbar und frei mit der Einblendung der Uhr zu mischen. „Ruhig“ ist die bisherige. Abläufe in countdown.module.css
 * (Selektor [data-text='…']); „Entschlüsseln“ zeigt für einen Moment andere Zeichen (scrambleText).
 */
export const COUNTDOWN_TEXT_APPEAR = [
  ['ruhig', 'Ruhig'],
  ['buchstaben', 'Buchstabe für Buchstabe'],
  ['getippt', 'Getippt'],
  ['sperrung', 'Sperrung'],
  ['scharf', 'Scharfstellen'],
  ['fallen', 'Fallen'],
  ['welle', 'Welle'],
  ['aufdecken', 'Aufdecken'],
  ['mitte', 'Aus der Mitte'],
  ['code', 'Entschlüsseln'],
  ['neon', 'Neonröhre'],
  ['stempel', 'Stempel'],
  ['stoerung', 'Störung'],
] as const;
export type CountdownTextAppear = (typeof COUNTDOWN_TEXT_APPEAR)[number][0];
const TEXT_APPEAR_KEYS: readonly string[] = COUNTDOWN_TEXT_APPEAR.map(([k]) => k);

/** Wie pickAppear, für Titel und Zeile. */
export function pickTextAppear(appear: CountdownTextAppear | typeof COUNTDOWN_APPEAR_RANDOM, seed: number): CountdownTextAppear {
  if (appear !== COUNTDOWN_APPEAR_RANDOM) return appear;
  const n = COUNTDOWN_TEXT_APPEAR.length;
  return COUNTDOWN_TEXT_APPEAR[((Math.floor(seed) % n) + n) % n][0];
}

/** Dauer von „Entschlüsseln“ (ms) und die Zeichen, durch die eine Stelle läuft, bevor sie einrastet. */
export const TEXT_CODE_MS = 1100;
const CODE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>';

/**
 * Text während „Entschlüsseln“, elapsed Millisekunden nach Beginn: jede Stelle zeigt wechselnde Zeichen und rastet
 * von links nach rechts ein; Leerzeichen bleiben stehen (Wortbild und Umbruch ändern sich nicht). null = vorbei.
 */
export function scrambleText(text: string, elapsed: number): string | null {
  if (elapsed >= TEXT_CODE_MS) return null;
  const e = Math.max(0, elapsed);
  const chars = [...text];
  const n = chars.filter((c) => c !== ' ').length;
  const frame = Math.floor(e / 50);
  let k = -1;
  return chars
    .map((ch) => {
      if (ch === ' ') return ch;
      k++;
      const settle = TEXT_CODE_MS * (0.2 + (0.8 * k) / Math.max(1, n - 1)) - 1;
      return e >= settle ? ch : CODE_GLYPHS[Math.floor(scatter(frame, k + 31) * CODE_GLYPHS.length)];
    })
    .join('');
}

/** Längste eigene Texte über der Uhr (Zeichen) — hält Titel und Zeile im Layout. */
export const COUNTDOWN_TEXT_MAX = { title: 40, sub: 60 } as const;

/** Eigener Text: Leerraum zusammengefasst und gekürzt; leer oder kein Text → null (dann gilt die Vorgabe der Fassung). */
function ownText(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const s = v.replace(/\s+/g, ' ').trim().slice(0, max).trim();
  return s || null;
}

export interface CountdownCfg {
  /** Eigener Titel bzw. eigene Zeile über der Uhr (Wunsch 28.11.2026); null = Text der Fassung in der Sprache der Seite. */
  title: string | null;
  sub: string | null;
  /** Zieldatum als Feldwert (deutsche Zeit) und als Augenblick. */
  local: string;
  target: number;
  color: string;
  /** hörbares Ticken im Sekundentakt (Vorgabe: an — wie in den Teasern; Wunsch 28.11.2026) */
  tick: boolean;
  /** true = die Uhr steht groß und allein im Hero (wie im Trailer); false = neben dem Hero-Text */
  solo: boolean;
  /** Einblendung der Uhr beim Laden (COUNTDOWN_APPEAR) oder „zufall“ */
  appear: CountdownAppear | typeof COUNTDOWN_APPEAR_RANDOM;
  /** Einblendung des Titels und der Zeile darunter (COUNTDOWN_TEXT_APPEAR) oder „zufall“ — getrennt wählbar */
  appearTitle: CountdownTextAppear | typeof COUNTDOWN_APPEAR_RANDOM;
  appearSub: CountdownTextAppear | typeof COUNTDOWN_APPEAR_RANDOM;
}

const textAppearOf = (v: unknown): CountdownTextAppear | typeof COUNTDOWN_APPEAR_RANDOM =>
  v === COUNTDOWN_APPEAR_RANDOM
    ? COUNTDOWN_APPEAR_RANDOM
    : typeof v === 'string' && TEXT_APPEAR_KEYS.includes(v)
      ? (v as CountdownTextAppear)
      : 'ruhig';

/** Einstellungen eines Countdown-Modus mit den Vorgaben der Fassung; ungültige Werte fallen auf die Vorgabe zurück. */
export function countdownCfg(mode: CountdownMode, cfg: Record<string, unknown>): CountdownCfg {
  const def = COUNTDOWN_MODES[mode];
  const local = typeof cfg.date === 'string' && berlinInstant(cfg.date) !== null ? cfg.date : def.date;
  const color = typeof cfg.color === 'string' && /^#[0-9a-f]{6}$/i.test(cfg.color) ? cfg.color : def.color;
  return {
    title: ownText(cfg.title, COUNTDOWN_TEXT_MAX.title),
    sub: ownText(cfg.sub, COUNTDOWN_TEXT_MAX.sub),
    local,
    target: berlinInstant(local) ?? 0,
    color,
    tick: cfg.tick !== false,
    solo: cfg.solo !== false,
    appear:
      cfg.appear === COUNTDOWN_APPEAR_RANDOM
        ? COUNTDOWN_APPEAR_RANDOM
        : typeof cfg.appear === 'string' && APPEAR_KEYS.includes(cfg.appear)
          ? (cfg.appear as CountdownAppear)
          : 'slam',
    appearTitle: textAppearOf(cfg.appearTitle),
    appearSub: textAppearOf(cfg.appearSub),
  };
}

/* ------------------------------------------------------------------------------------ Widget „Countdown“ -------- */

/**
 * Datum aus dem Formular des Widgets „Countdown“ (LD Flow kennt kein Datumsfeld — Textfeld) in die Form für
 * berlinInstant: erlaubt sind 2027-09-06, 2027-09-06 18:30, 2027-09-06T18:30 und die deutsche Schreibweise
 * 06.09.2027 bzw. 6.9.2027 18:30 (auch „18.30 Uhr“). Ungültig oder leer → null.
 */
export function countdownLocal(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const s = input.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?$/.exec(s);
  const de = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:,?\s+(\d{1,2})[:.](\d{2})(?:\s*Uhr)?)?$/.exec(s);
  const p = iso ? [iso[1], iso[2], iso[3], iso[4], iso[5]] : de ? [de[3], de[2], de[1], de[4], de[5]] : null;
  if (!p) return null;
  const local = `${p[0]}-${p[1].padStart(2, '0')}-${p[2].padStart(2, '0')}${p[3] === undefined ? '' : `T${p[3].padStart(2, '0')}:${p[4]}`}`;
  return berlinInstant(local) === null ? null : local;
}

/** Die beiden Fassungen der Uhr im Widget — dieselben wie die Hero-Modi und die beiden Countdown-Teaser. */
export const COUNTDOWN_KINDS: Record<CountdownKind, CountdownMode> = { beyond: 'countdownbeyond', jahre: 'countdownjahre' };

/** Farbe der Zeile unter dem Titel im Film (kino.js → KS.clock: „LD Beyond“ KL.acc, „Über mich“ BR.apricot). */
const COUNTDOWN_FILM_SUB: Record<CountdownKind, string> = { beyond: '#19A7FF', jahre: '#FFB366' };

export interface CountdownWidgetCfg {
  kind: CountdownKind;
  /** Eigener Titel bzw. eigene Zeile; null = Text der Fassung in der Sprache der Seite. */
  title: string | null;
  sub: string | null;
  target: number;
  color: string;
  /** Farbe der Zeile wie im Film — nur mit der Farbe der Fassung; bei eigener Farbe null (dann die aufgehellte, sicher lesbare Mischung). */
  subColor: string | null;
  /** false: Im Feld „Ziel“ steht etwas, das kein Datum ist — die Uhr zählt dann auf das Ziel der Fassung (Hinweis im Editor). */
  dateOk: boolean;
}

/**
 * Werte des Widgets „Countdown“ mit den Vorgaben der gewählten Fassung (Ziel und Farbe wie Hero-Modus und Teaser);
 * leere oder ungültige Angaben fallen auf die Vorgabe zurück.
 */
export function countdownWidgetCfg(v: {
  kind?: unknown;
  title?: unknown;
  sub?: unknown;
  date?: unknown;
  color?: unknown;
}): CountdownWidgetCfg {
  const kind: CountdownKind = v.kind === 'jahre' ? 'jahre' : 'beyond';
  const def = COUNTDOWN_MODES[COUNTDOWN_KINDS[kind]];
  const local = countdownLocal(v.date);
  const empty = typeof v.date !== 'string' || !v.date.trim();
  const color = typeof v.color === 'string' && /^#[0-9a-f]{6}$/i.test(v.color) ? v.color : def.color;
  return {
    kind,
    title: ownText(v.title, COUNTDOWN_TEXT_MAX.title),
    sub: ownText(v.sub, COUNTDOWN_TEXT_MAX.sub),
    target: berlinInstant(local ?? def.date) ?? 0,
    color,
    subColor: color.toLowerCase() === def.color.toLowerCase() ? COUNTDOWN_FILM_SUB[kind] : null,
    dateOk: empty || local !== null,
  };
}

/** Restzeit als vier Zifferngruppen: Tage (mindestens dreistellig), Stunden, Minuten, Sekunden. Abgelaufen = Nullen. */
export function countdownParts(msLeft: number): [string, string, string, string] {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  const p2 = (v: number) => String(v).padStart(2, '0');
  return [String(Math.floor(s / 86400)).padStart(3, '0'), p2(Math.floor(s / 3600) % 24), p2(Math.floor(s / 60) % 60), p2(s % 60)];
}

/* ------------------------------------------------------------------------------- Sieben-Segment-Ziffer ---------- */

/** Welche Segmente je Ziffer leuchten: a oben, b/c rechts, d unten, e/f links, g Mitte (wie KSEG im Trailer). */
export const SEGMENTS: Record<string, string> = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
};

/** Maße einer Ziffer im Trailer (1920 × 1080): Breite, Höhe, Abstand zwischen Ziffern, Breite des Doppelpunkts. */
export const DIGIT = { w: 112, h: 204, gap: 22, colon: 80 } as const;

/** Eckpunkte der sieben Segmente als SVG-Polygone im Feld DIGIT.w × DIGIT.h (Geometrie 1:1 aus kDigit). */
export const SEGMENT_POINTS: Record<string, string> = (() => {
  const { w, h } = DIGIT;
  const t = w * 0.17;
  const gp = t * 0.16;
  const fmt = (pts: [number, number][]) => pts.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(' ');
  const hz = (yy: number) =>
    fmt([
      [t * 0.5 + gp, yy],
      [t + gp, yy - t / 2],
      [w - t - gp, yy - t / 2],
      [w - t * 0.5 - gp, yy],
      [w - t - gp, yy + t / 2],
      [t + gp, yy + t / 2],
    ]);
  const vt = (xx: number, y0: number, y1: number) =>
    fmt([
      [xx, y0 + t * 0.5 + gp],
      [xx + t / 2, y0 + t + gp],
      [xx + t / 2, y1 - t - gp],
      [xx, y1 - t * 0.5 - gp],
      [xx - t / 2, y1 - t - gp],
      [xx - t / 2, y0 + t + gp],
    ]);
  return {
    a: hz(t / 2),
    g: hz(h / 2),
    d: hz(h - t / 2),
    f: vt(t / 2, 0, h / 2),
    b: vt(w - t / 2, 0, h / 2),
    e: vt(t / 2, h / 2, h),
    c: vt(w - t / 2, h / 2, h),
  };
})();

/** Gesamtbreite der Anzeige (Gruppen mit 3·2·2·2 Ziffern bzw. mehr Tagesziffern) in Trailer-Pixeln. */
export function clockWidth(groups: readonly string[]): number {
  const digits = groups.reduce((n, s) => n + s.length, 0);
  return digits * DIGIT.w + (digits - groups.length) * DIGIT.gap + (groups.length - 1) * DIGIT.colon;
}

/** Linke Kante und Breite jeder Zifferngruppe in Trailer-Pixeln (dazwischen je ein Doppelpunkt der Breite DIGIT.colon). */
export function clockLayout(groups: readonly string[]): { x0: number; w: number }[] {
  const out: { x0: number; w: number }[] = [];
  for (const g of groups) {
    const prev = out.at(-1);
    out.push({ x0: prev ? prev.x0 + prev.w + DIGIT.colon : 0, w: g.length * (DIGIT.w + DIGIT.gap) - DIGIT.gap });
  }
  return out;
}
