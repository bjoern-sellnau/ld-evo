import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { WIDGETS, validateDoc } from '@/cms/schema';
import { berlinInstant, countdownLocal, countdownWidgetCfg } from '@/site/hero/countdown';

// Die Uhr fragt „Bewegung erlaubt?“ über useSite() ab — hier ohne SiteProvider: Server-Zustand (noch nicht hydratisiert)
vi.mock(import('@/site/settings/SiteProvider'), async (orig) => ({
  ...(await orig()),
  useSite: () => ({ settings: { anim: true }, hydrated: false, mob: false }) as never,
}));

const defaults = () => Object.fromEntries(Object.entries(WIDGETS.countdown.controls).map(([k, c]) => [k, c.default]));
/** Widget wie auf der Site rendern (ohne Editor-Kontext). */
const render = (values: Record<string, unknown>, controls: Record<string, unknown> = {}) =>
  renderToStaticMarkup(
    createElement(WIDGETS.countdown.render, {
      ...values,
      controls: { ...defaults(), ...controls },
      slots: {},
      path: 'blocks.0',
      accent: '#F2C14E',
    }),
  );

/** Widget „Countdown“ (Wunsch 29.11.2026): die Uhr der Countdown-Teaser als Baustein, optional mit Teaser davor. */
describe('Widget „Countdown“', () => {
  it('Ziel aus dem Textfeld: ISO und deutsche Schreibweise, Unsinn wird abgelehnt', () => {
    expect(countdownLocal('2027-09-06')).toBe('2027-09-06');
    expect(countdownLocal('2027-09-06 18:30')).toBe('2027-09-06T18:30');
    expect(countdownLocal('2027-09-06T18:30')).toBe('2027-09-06T18:30');
    expect(countdownLocal('06.09.2027')).toBe('2027-09-06');
    expect(countdownLocal(' 6.9.2027, 8:05 Uhr ')).toBe('2027-09-06T08:05');
    expect(countdownLocal('6.9.2027 18.30')).toBe('2027-09-06T18:30');
    for (const bad of ['', 'bald', '31.02.2027', '2027-13-01', '06.09.27', '2027-09-06 25:00', 5, undefined])
      expect(countdownLocal(bad)).toBeNull();
  });

  it('Vorgaben der Fassung: Ziel und Farbe wie Hero-Modus und Teaser', () => {
    const b = countdownWidgetCfg({});
    expect(b).toMatchObject({ kind: 'beyond', title: null, sub: null, color: '#19A7FF', subColor: '#19A7FF', dateOk: true });
    expect(b.target).toBe(berlinInstant('2027-09-06T00:00'));
    const j = countdownWidgetCfg({ kind: 'jahre' });
    expect(j).toMatchObject({ kind: 'jahre', color: '#FF7816', subColor: '#FFB366' });
    expect(j.target).toBe(berlinInstant('2027-09-03T00:00'));
  });

  it('eigene Angaben gelten; ungültige fallen auf die Vorgabe zurück und werden gemeldet', () => {
    const own = countdownWidgetCfg({ kind: 'beyond', title: '  Mein   Titel ', sub: 'Zeile', date: '24.12.2026 18:00', color: '#00d08a' });
    expect(own).toMatchObject({ title: 'Mein Titel', sub: 'Zeile', color: '#00d08a', subColor: null, dateOk: true });
    expect(own.target).toBe(berlinInstant('2026-12-24T18:00'));
    const bad = countdownWidgetCfg({ date: 'irgendwann', color: 'rot' });
    expect(bad).toMatchObject({ color: '#19A7FF', dateOk: false });
    expect(bad.target).toBe(berlinInstant('2027-09-06T00:00'));
    // dieselbe Farbe in anderer Schreibweise bleibt die Farbe der Fassung
    expect(countdownWidgetCfg({ color: '#19a7ff' }).subColor).toBe('#19A7FF');
  });

  it('ohne Video: Kino-Ausschnitt mit Titel, Zeile, Uhr und Restzeit für Screenreader', () => {
    const html = render({});
    expect(html).toContain('data-crop="kino"');
    expect(html).toContain('data-phase="clock"');
    expect(html).not.toContain('<video');
    expect(html).toContain('LD Beyond.');
    expect(html).toContain('Die neue Website');
    expect(html).toContain('role="timer"');
    // 9 Ziffern mit je 7 Segmenten, 3 Doppelpunkte mit je 2 Punkten
    expect(html.match(/<polygon/g)).toHaveLength(63);
    expect(html.match(/<circle/g)).toHaveLength(6);
    // Ton-Knopf ist ein echter Knopf; ohne Video gibt es kein „Trailer noch einmal“
    expect(html).toMatch(/<button type="button"[^>]*aria-label="Ticken einschalten"/);
    expect(html).not.toContain('Trailer noch einmal');
    expect(render({}, { tick: false })).not.toContain('<button');
  });

  it('eigene Texte und Fassung „20 Jahre“', () => {
    const html = render({ title: 'Launch', sub: 'Es geht los' }, { kind: 'jahre' });
    expect(html).toContain('Launch');
    expect(html).toContain('Es geht los');
    expect(html).toContain('--cd:#FF7816');
    expect(render({}, { kind: 'jahre' })).toContain('20 Jahre Erfahrung');
  });

  it('mit Video: 16:9, Steuerleiste, kein Autoplay; die Uhr liegt schon darunter und tickt noch nicht', () => {
    const html = render({ video: { src: '/media/abcdEFGH1234', alt: 'Der Teaser' }, poster: { src: '/media/abcdEFGH5678', alt: '' } });
    expect(html).toContain('data-phase="video"');
    expect(html).not.toContain('data-crop');
    expect(html).toMatch(/<video[^>]*src="\/media\/abcdEFGH1234"/);
    expect(html).toMatch(/<video[^>]*poster="\/media\/abcdEFGH5678"/);
    expect(html).toMatch(/<video[^>]*aria-label="Der Teaser"/);
    expect(html).toMatch(/<video[^>]*controls=""/);
    expect(html).not.toMatch(/<video[^>]*autoplay/i);
    expect(html).toContain('role="timer"');
    expect(html).not.toContain('<button');
  });

  it('unsichere Quellen werden nicht ausgegeben', () => {
    const html = render({ video: { src: 'javascript:alert(1)', alt: '' } });
    expect(html).not.toContain('<video');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('data-crop="kino"');
  });

  it('besteht die Schema-Prüfung; fremde Fassungen und zu lange Texte werden abgelehnt', () => {
    const doc = (block: Record<string, unknown>) =>
      validateDoc('pages', { title: 'T', template: 'standard', blocks: [{ type: 'countdown', _id: 'abcdef12', ...block }] });
    expect(
      doc({ title: 'Launch', date: '06.09.2027', color: '#19A7FF', controls: { kind: 'jahre', tick: false, round: true } }).errors,
    ).toEqual({});
    expect(Object.keys(doc({ controls: { kind: 'fremd' } }).errors).length).toBeGreaterThan(0);
    expect(Object.keys(doc({ title: 'x'.repeat(41) }).errors).length).toBeGreaterThan(0);
  });
});
