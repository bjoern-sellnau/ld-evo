/**
 * Texte der Countdown-Uhr (Hero, Widget „Countdown“ und die eigenständige App unter src/embed) — bewusst ohne
 * Abhängigkeiten: Die App außerhalb der Site (ohne LD Flow, ohne das große Wörterbuch) nutzt dieselben Zeilen.
 * dict.ts übernimmt sie unverändert in die UI-Texte der Site (Schlüssel `cd.*`).
 */
const de = {
  'cd.beyond.title': 'LD Beyond.',
  'cd.beyond.sub': 'Die neue Website',
  'cd.jahre.title': 'Bjoern Sellnau',
  'cd.jahre.sub': '20 Jahre Erfahrung',
  'cd.days': 'Tage',
  'cd.hours': 'Stunden',
  'cd.minutes': 'Minuten',
  'cd.seconds': 'Sekunden',
  'cd.timer': 'Countdown: noch {d} Tage, {h} Stunden und {m} Minuten.',
  'cd.done': 'Der Countdown ist abgelaufen.',
  'cd.soundOn': 'Ton an',
  'cd.soundOff': 'Ton aus',
  'cd.mute': 'Ticken stummschalten',
  'cd.unmute': 'Ticken einschalten',
  'cd.again': 'Trailer noch einmal',
  'cd.trailer': 'Countdown-Teaser',
  'cd.dateHint': 'Ziel nicht erkannt — Beispiele: 06.09.2027 oder 2027-09-06 18:30. Bis dahin zählt die Uhr auf das Ziel der Fassung.',
} as const;

export type CdKey = keyof typeof de;

const en: Record<CdKey, string> = {
  'cd.beyond.title': 'LD Beyond.',
  'cd.beyond.sub': 'The new website',
  'cd.jahre.title': 'Bjoern Sellnau',
  'cd.jahre.sub': '20 years of experience',
  'cd.days': 'Days',
  'cd.hours': 'Hours',
  'cd.minutes': 'Minutes',
  'cd.seconds': 'Seconds',
  'cd.timer': 'Countdown: {d} days, {h} hours and {m} minutes to go.',
  'cd.done': 'The countdown has ended.',
  'cd.soundOn': 'Sound on',
  'cd.soundOff': 'Sound off',
  'cd.mute': 'Mute ticking',
  'cd.unmute': 'Turn ticking on',
  'cd.again': 'Play trailer again',
  'cd.trailer': 'Countdown teaser',
  'cd.dateHint': 'Target not recognised — examples: 06.09.2027 or 2027-09-06 18:30. Until then the clock counts to the default target.',
};

export const CD_TEXT = { de, en };
export type CdLang = keyof typeof CD_TEXT;

/** Übersetzer der Uhr: Text zum Schlüssel, Platzhalter {name} ersetzt. Die Site reicht hier ihr eigenes `useT()` durch. */
export type CdT = (key: CdKey, vars?: Record<string, string | number>) => string;

export const cdT =
  (lang: CdLang): CdT =>
  (key, vars) => {
    const s = CD_TEXT[lang][key] ?? CD_TEXT.de[key];
    return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
  };
