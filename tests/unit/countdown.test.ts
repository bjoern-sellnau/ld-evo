import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  APPEAR_DIGITS_MS,
  COUNTDOWN_APPEAR,
  COUNTDOWN_MODES,
  COUNTDOWN_TEXT_APPEAR,
  COUNTDOWN_TEXT_MAX,
  TEXT_CODE_MS,
  appearGroups,
  pickAppear,
  pickTextAppear,
  scrambleText,
  DIGIT,
  SEGMENTS,
  SEGMENT_POINTS,
  berlinInstant,
  clockLayout,
  clockWidth,
  countdownCfg,
  countdownParts,
  isCountdownMode,
} from '@/site/hero/countdown';
import { COUNTDOWN_2D } from '@/site/hero/extra/countdown';
import { EXTRA_MODES } from '@/site/hero/extra/meta';
import { UI } from '@/site/i18n/dict';

describe('Countdown-Hero', () => {
  it('beide Fassungen sind als Hero-Modus wählbar und haben einen Grund-Renderer', () => {
    expect(Object.keys(COUNTDOWN_MODES)).toEqual(['countdownbeyond', 'countdownjahre']);
    for (const k of Object.keys(COUNTDOWN_MODES)) {
      expect(isCountdownMode(k), k).toBe(true);
      expect(EXTRA_MODES[k]?.renderer, k).toBe('canvas2d');
      expect(EXTRA_MODES[k]?.bg, k).toBe('#000000');
      expect(typeof COUNTDOWN_2D[k], k).toBe('function');
    }
    expect(isCountdownMode('weather')).toBe(false);
    expect(isCountdownMode('toString')).toBe(false);
  });

  it('Zieldatum gilt in deutscher Zeit (Sommer- und Winterzeit)', () => {
    // Zieltage der Teaser: 06.09.2027 und 03.09.2027, 0 Uhr in Berlin = 22 Uhr UTC am Vortag (Sommerzeit)
    expect(berlinInstant('2027-09-06T00:00')).toBe(Date.UTC(2027, 8, 5, 22, 0));
    expect(berlinInstant('2027-09-03T00:00')).toBe(Date.UTC(2027, 8, 2, 22, 0));
    // Winterzeit: eine Stunde Abstand
    expect(berlinInstant('2027-01-01T00:00')).toBe(Date.UTC(2026, 11, 31, 23, 0));
    expect(berlinInstant('2027-12-24T18:30')).toBe(Date.UTC(2027, 11, 24, 17, 30));
    // nur Datum = 0 Uhr
    expect(berlinInstant('2027-09-06')).toBe(Date.UTC(2027, 8, 5, 22, 0));
  });

  it('ungültige Angaben werden abgelehnt', () => {
    for (const bad of ['', 'morgen', '2027-13-01T00:00', '2027-02-31T00:00', '2027-09-06T24:00', '06.09.2027'])
      expect(berlinInstant(bad), bad).toBeNull();
  });

  it('Vorgaben je Fassung: Zieltag und Farbe wie in den Teasern, mit Ticken, Uhr allein', () => {
    expect(countdownCfg('countdownbeyond', {})).toEqual({
      title: null,
      sub: null,
      local: '2027-09-06T00:00',
      target: Date.UTC(2027, 8, 5, 22, 0),
      color: '#19A7FF',
      tick: true,
      solo: true,
      appear: 'slam',
      appearTitle: 'ruhig',
      appearSub: 'ruhig',
    });
    const j = countdownCfg('countdownjahre', {});
    expect(j.target).toBe(Date.UTC(2027, 8, 2, 22, 0));
    expect(j.color).toBe('#FF7816');
  });

  it('Datum, Farbe, Ticken und Darstellung sind frei wählbar; Unsinn fällt auf die Vorgabe zurück', () => {
    const c = countdownCfg('countdownbeyond', { date: '2028-01-01T12:00', color: '#3ddc84', tick: false, solo: false });
    expect(c).toEqual({
      title: null,
      sub: null,
      local: '2028-01-01T12:00',
      target: Date.UTC(2028, 0, 1, 11, 0),
      color: '#3ddc84',
      tick: false,
      solo: false,
      appear: 'slam',
      appearTitle: 'ruhig',
      appearSub: 'ruhig',
    });
    const bad = countdownCfg('countdownjahre', { date: 'bald', color: 'rot', tick: 'ja', solo: 0 });
    expect(bad.local).toBe('2027-09-03T00:00');
    expect(bad.color).toBe('#FF7816');
    expect(bad.tick).toBe(true);
    expect(bad.solo).toBe(true);
  });

  it('Titel und Zeile über der Uhr sind frei wählbar; leer oder kein Text = Vorgabe der Fassung', () => {
    const c = countdownCfg('countdownjahre', { title: '  Launch   Day ', sub: 'Es geht los' });
    expect(c.title).toBe('Launch Day');
    expect(c.sub).toBe('Es geht los');
    // leer, nur Leerraum oder kein Text → Vorgabe (null); überlange Texte werden gekürzt
    expect(countdownCfg('countdownbeyond', { title: '', sub: '   ' })).toMatchObject({ title: null, sub: null });
    expect(countdownCfg('countdownbeyond', { title: 42, sub: ['x'] })).toMatchObject({ title: null, sub: null });
    const lang = countdownCfg('countdownbeyond', { title: 'x'.repeat(100), sub: 'y'.repeat(100) });
    expect(lang.title).toHaveLength(COUNTDOWN_TEXT_MAX.title);
    expect(lang.sub).toHaveLength(COUNTDOWN_TEXT_MAX.sub);
  });

  it('Einblendungen: die bisherige und 20 weitere, jede mit Namen und Ablauf im Stylesheet', () => {
    const keys = COUNTDOWN_APPEAR.map(([k]) => k);
    expect(keys).toHaveLength(21);
    expect(new Set(keys).size).toBe(21);
    expect(keys[0]).toBe('slam');
    expect(new Set(COUNTDOWN_APPEAR.map(([, name]) => name)).size).toBe(21);
    const css = readFileSync('src/site/hero/countdown.module.css', 'utf8');
    for (const k of keys) expect(css, k).toContain(`[data-appear='${k}']`);
    // nichts im Stylesheet, das es in der Liste nicht gibt
    for (const m of css.matchAll(/\[data-appear='([a-z]+)'\]/g)) expect(keys, m[1]).toContain(m[1]);
    // die Einstellungen kennen jeden Namen auf Englisch (EN_LABELS) — sonst stünde im englischen Panel Deutsch
    const panel = readFileSync('src/site/overlays/SettingsPanel.tsx', 'utf8');
    for (const [, name] of COUNTDOWN_APPEAR) expect(panel, name).toMatch(new RegExp(`\\n  '?${name}'?: '`));
  });

  it('Einblendung wählbar: gültiger Name, „zufall“ — sonst die Vorgabe „Einschlag“', () => {
    expect(countdownCfg('countdownbeyond', { appear: 'bau' }).appear).toBe('bau');
    expect(countdownCfg('countdownbeyond', { appear: 'zufall' }).appear).toBe('zufall');
    expect(countdownCfg('countdownbeyond', { appear: 'gibtsnicht' }).appear).toBe('slam');
    expect(countdownCfg('countdownbeyond', { appear: 7 }).appear).toBe('slam');
    // „Zufall“ wählt aus der Liste, abhängig von der Saat; eine feste Wahl bleibt
    expect(pickAppear('welle', 123)).toBe('welle');
    const picks = new Set(Array.from({ length: 21 }, (_, i) => pickAppear('zufall', 1000 + i)));
    expect(picks.size).toBe(21);
    expect(COUNTDOWN_APPEAR.map(([k]) => k)).toContain(pickAppear('zufall', -5));
  });

  it('Titel und Zeile: 13 eigene Einblendungen, getrennt wählbar und mit der Uhr zu mischen', () => {
    const keys = COUNTDOWN_TEXT_APPEAR.map(([k]) => k);
    expect(keys).toHaveLength(13);
    expect(new Set(keys).size).toBe(13);
    expect(keys[0]).toBe('ruhig');
    const css = readFileSync('src/site/hero/countdown.module.css', 'utf8');
    for (const k of keys) expect(css, k).toContain(`[data-text='${k}']`);
    for (const m of css.matchAll(/\[data-text='([a-z]+)'\]/g)) expect(keys, m[1]).toContain(m[1]);
    const panel = readFileSync('src/site/overlays/SettingsPanel.tsx', 'utf8');
    for (const [, name] of COUNTDOWN_TEXT_APPEAR) expect(panel, name).toMatch(new RegExp(`\\n  '?${name}'?: '`));
    // drei unabhängige Einstellungen
    const c = countdownCfg('countdownbeyond', { appear: 'bau', appearTitle: 'code', appearSub: 'welle' });
    expect([c.appear, c.appearTitle, c.appearSub]).toEqual(['bau', 'code', 'welle']);
    expect(countdownCfg('countdownbeyond', { appearTitle: 'bau', appearSub: 'zufall' })).toMatchObject({
      appearTitle: 'ruhig',
      appearSub: 'zufall',
    });
    expect(pickTextAppear('stempel', 5)).toBe('stempel');
    expect(new Set(Array.from({ length: 13 }, (_, i) => pickTextAppear('zufall', i))).size).toBe(13);
  });

  it('Entschlüsseln: Zeichen laufen und rasten von links ein, Leerzeichen bleiben, am Ende steht der Text', () => {
    const text = 'LD Beyond.';
    const a = scrambleText(text, 0)!;
    expect(a).toHaveLength(text.length);
    expect(a[2]).toBe(' ');
    expect(a).not.toBe(text);
    const mitte = scrambleText(text, TEXT_CODE_MS * 0.6)!;
    expect(mitte.startsWith('LD B')).toBe(true);
    expect(scrambleText(text, TEXT_CODE_MS - 1)).toBe(text);
    expect(scrambleText(text, TEXT_CODE_MS)).toBeNull();
    // negative Zeit (Zeile beginnt später) = Anfangszustand
    expect(scrambleText(text, -100)).toBe(a);
    // die Zeichen wechseln wirklich
    expect(new Set(Array.from({ length: 6 }, (_, f) => scrambleText(text, f * 50)![9])).size).toBeGreaterThan(2);
  });

  it('Durchrattern und Hochzählen: eigene Ziffern nur während der Einblendung, am Ende die echten', () => {
    const real = ['281', '22', '59', '57'];
    const ms = ((281 * 24 + 22) * 3600 + 59 * 60 + 57) * 1000;
    // andere Einblendungen und die Zeit danach: keine eigenen Ziffern
    expect(appearGroups('slam', real, ms, 100)).toBeNull();
    expect(appearGroups('rattern', real, ms, APPEAR_DIGITS_MS.rattern!)).toBeNull();
    expect(appearGroups('hochzaehlen', real, ms, 99999)).toBeNull();
    // Durchrattern: gleiche Form, Stellen rasten von links nach rechts ein
    const fruh = appearGroups('rattern', real, ms, 0)!;
    expect(fruh.map((g) => g.length)).toEqual([3, 2, 2, 2]);
    expect(fruh.join('')).toMatch(/^\d{9}$/);
    // die Stellen rattern wirklich: über die ersten Bilder kommen an jeder noch freien Stelle mehrere Ziffern vor
    const bilder = Array.from({ length: 9 }, (_, f) => appearGroups('rattern', real, ms, f * 45)!.join(''));
    for (let i = 0; i < 9; i++) expect(new Set(bilder.map((b) => b[i])).size, `Stelle ${i}`).toBeGreaterThan(3);
    expect(new Set(bilder).size).toBe(9);
    const mitte = appearGroups('rattern', real, ms, 900)!;
    expect(mitte[0]).toBe('281');
    const spaet = appearGroups('rattern', real, ms, APPEAR_DIGITS_MS.rattern! - 1)!;
    expect(spaet).toEqual(real);
    // Hochzählen: beginnt bei null, steigt, bleibt unter der Restzeit
    expect(appearGroups('hochzaehlen', real, ms, 0)).toEqual(['000', '00', '00', '00']);
    const a = Number(appearGroups('hochzaehlen', real, ms, 400)![0]);
    const b = Number(appearGroups('hochzaehlen', real, ms, 1200)![0]);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(b).toBeLessThanOrEqual(281);
    // vierstellige Tage behalten ihre Breite
    expect(appearGroups('hochzaehlen', ['1234', '00', '00', '00'], 1234 * 86400000, 0)![0]).toBe('0000');
  });

  it('Restzeit in Tagen, Stunden, Minuten, Sekunden — abgelaufen bleibt bei null', () => {
    const DAY = 86400000;
    expect(countdownParts(281 * DAY + 22 * 3600000 + 59 * 60000 + 59 * 1000 + 999)).toEqual(['281', '22', '59', '59']);
    expect(countdownParts(5 * DAY + 61000)).toEqual(['005', '00', '01', '01']);
    expect(countdownParts(1234 * DAY)).toEqual(['1234', '00', '00', '00']);
    expect(countdownParts(999)).toEqual(['000', '00', '00', '00']);
    expect(countdownParts(-5000)).toEqual(['000', '00', '00', '00']);
  });

  it('Sieben-Segment-Ziffern: zehn Ziffern, sieben Segmente mit je sechs Ecken im Ziffernfeld', () => {
    expect(Object.keys(SEGMENTS)).toHaveLength(10);
    expect(Object.keys(SEGMENT_POINTS).sort().join('')).toBe('abcdefg');
    expect(SEGMENTS[8]).toBe('abcdefg');
    for (const [k, pts] of Object.entries(SEGMENT_POINTS)) {
      const xy = pts.split(' ').map((p) => p.split(',').map(Number));
      expect(xy, k).toHaveLength(6);
      for (const [x, y] of xy) {
        expect(x, k).toBeGreaterThanOrEqual(0);
        expect(x, k).toBeLessThanOrEqual(DIGIT.w);
        expect(y, k).toBeGreaterThanOrEqual(0);
        expect(y, k).toBeLessThanOrEqual(DIGIT.h);
      }
    }
    // Breite der Anzeige wie im Trailer: 9 Ziffern, 5 Zwischenräume, 3 Doppelpunkte
    expect(clockWidth(['281', '22', '59', '59'])).toBe(9 * 112 + 5 * 22 + 3 * 80);
    const lay = clockLayout(['281', '22', '59', '59']);
    expect(lay[0]).toEqual({ x0: 0, w: 3 * 112 + 2 * 22 });
    expect(lay[3].x0 + lay[3].w).toBe(clockWidth(['281', '22', '59', '59']));
  });

  it('Texte der Uhr gibt es in beiden Sprachen', () => {
    for (const k of [
      'cd.beyond.title',
      'cd.beyond.sub',
      'cd.jahre.title',
      'cd.jahre.sub',
      'cd.days',
      'cd.seconds',
      'cd.timer',
      'cd.soundOn',
      'cd.soundOff',
    ] as const) {
      expect(UI.de[k].length, k).toBeGreaterThan(2);
      expect(UI.en[k].length, k).toBeGreaterThan(2);
    }
    expect(UI.de['cd.timer']).toContain('{d}');
    expect(UI.en['cd.timer']).toContain('{d}');
  });
});
