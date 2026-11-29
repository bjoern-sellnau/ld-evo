import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { absoluteTarget, safeUrl } from '@/embed/ld-countdown';
import { propsFromData } from '@/embed/ld-countdown.auto';
import { CD_TEXT, cdT } from '@/site/hero/countdownText';
import { UI } from '@/site/i18n/dict';

const root = path.resolve(import.meta.dirname, '../..');
const file = (f: string) => readFileSync(path.join(root, f), 'utf8');

/** Eigenständige Countdown-Uhr (Wunsch 29.11.2026): React-App ohne LD Flow zum Einbauen in andere Seiten. */
describe('Eigenständige Countdown-Uhr (public/embed)', () => {
  it('das Bündel ist aktuell (Prüfsumme der Quelldateien — sonst: npm run embed)', () => {
    const meta = JSON.parse(file('public/embed/ld-countdown.meta.json')) as { quelle: string; dateien: string[] };
    const h = createHash('sha256');
    for (const f of [...meta.dateien].sort())
      h.update(`${f}\n`)
        .update(readFileSync(path.join(root, f)))
        .update('\n');
    expect(h.digest('hex').slice(0, 16), 'Quelldateien der Uhr geändert — bitte `npm run embed` ausführen').toBe(meta.quelle);
    expect(meta.dateien).toContain('src/site/hero/CountdownFrame.tsx');
    expect(meta.dateien).toContain('src/site/hero/countdown.module.css');
    for (const f of ['ld-countdown.js', 'ld-countdown.esm.js', 'ld-countdown.d.ts'])
      expect(file(`public/embed/${f}`)).toContain(`Quelle ${meta.quelle}`);
  });

  it('kommt ohne die Site aus: kein LD Flow, kein Wörterbuch der Site, keine Einstellungen', () => {
    const { dateien } = JSON.parse(file('public/embed/ld-countdown.meta.json')) as { dateien: string[] };
    for (const f of dateien) expect(f, f).toMatch(/^src\/(embed|site\/hero)\//);
    expect(dateien.join(' ')).not.toMatch(/dict|SiteProvider|cms|LocaleProvider/);
  });

  it('Styles stecken im Script (Shadow DOM), Platzhalter ist ersetzt, React nur im Script für beliebige Seiten', () => {
    const iife = file('public/embed/ld-countdown.js');
    const esm = file('public/embed/ld-countdown.esm.js');
    for (const code of [iife, esm]) {
      expect(code).not.toContain('__LDCD_CSS__');
      expect(code).toContain('.ldcd-frame');
      expect(code).toContain('.ldcd-app');
      expect(code).toContain('attachShadow');
    }
    expect(iife.startsWith('/*! LD Countdown')).toBe(true);
    expect(iife).toContain('var LdCountdown=');
    expect(iife).toContain('[data-ld-countdown]');
    expect(esm).toMatch(/from\s*["']react["']/);
    expect(esm).toMatch(/from\s*["']react-dom\/client["']/);
    expect(esm.length).toBeLessThan(iife.length / 3);
    expect(file('public/embed/ld-countdown.d.ts')).not.toMatch(/from ['"]@\//);
  });

  it('das Modul für React-Projekte lässt sich laden und rendert auf dem Server nur die Hülle', async () => {
    const mod = (await import(path.join(root, 'public/embed/ld-countdown.esm.js'))) as typeof import('@/embed/ld-countdown');
    expect(typeof mod.LdCountdown).toBe('function');
    expect(typeof mod.mount).toBe('function');
    const html = renderToStaticMarkup(createElement(mod.LdCountdown, { kind: 'jahre', className: 'meine-uhr' }));
    expect(html).toBe('<div class="meine-uhr" style="display:block"></div>');
  });

  it('Adressen: relativ, http(s) und blob — keine anderen Schemata', () => {
    for (const ok of [
      'trailer.mp4',
      '/videos/a.mp4',
      './a.mp4',
      '../a.mp4',
      'https://example.org/a.mp4',
      'http://example.org/a.mp4',
      'blob:https://x/1',
      '//cdn.example.org/a.mp4',
    ])
      expect(safeUrl(ok), ok).toBe(ok);
    for (const bad of [
      'javascript:alert(1)',
      ' JavaScript:alert(1)',
      'data:video/mp4;base64,AAAA',
      'file:///etc/passwd',
      'vbscript:x',
      '',
      '   ',
      undefined,
    ])
      expect(safeUrl(bad), String(bad)).toBeUndefined();
  });

  it('Ziel: ISO-Zeit mit Zone und Date gelten als Augenblick, alles andere als deutsche Zeit', () => {
    expect(absoluteTarget('2027-09-06T00:00:00+02:00')).toBe(Date.UTC(2027, 8, 5, 22));
    expect(absoluteTarget('2027-09-05T22:00Z')).toBe(Date.UTC(2027, 8, 5, 22));
    expect(absoluteTarget(new Date(Date.UTC(2027, 0, 1)))).toBe(Date.UTC(2027, 0, 1));
    for (const local of ['06.09.2027', '2027-09-06', '2027-09-06 18:30', '2027-09-06T18:30', 'bald', undefined])
      expect(absoluteTarget(local)).toBeNull();
    expect(absoluteTarget(new Date(Number.NaN))).toBeNull();
  });

  it('data-Attribute werden zu Einstellungen; Schalter verstehen false, 0, nein, aus', () => {
    const el = (dataset: Record<string, string>) => ({ dataset }) as unknown as HTMLElement;
    expect(propsFromData(el({}))).toMatchObject({ kind: 'beyond', tick: true, round: true, animations: true, lang: undefined });
    expect(
      propsFromData(
        el({
          kind: 'jahre',
          title: 'Launch',
          date: '24.12.2027 18:00',
          color: '#00D08A',
          tick: 'false',
          round: 'aus',
          lang: 'en',
          video: 'a.mp4',
          videoLabel: 'Teaser',
        }),
      ),
    ).toMatchObject({
      kind: 'jahre',
      title: 'Launch',
      date: '24.12.2027 18:00',
      color: '#00D08A',
      tick: false,
      round: false,
      lang: 'en',
      video: 'a.mp4',
      videoLabel: 'Teaser',
    });
    expect(propsFromData(el({ kind: 'fremd', lang: 'fr', tick: '', animations: '0' }))).toMatchObject({
      kind: 'beyond',
      lang: undefined,
      tick: true,
      animations: false,
    });
  });

  it('Texte der Uhr: dieselben Zeilen in Site und eigenständiger App, in beiden Sprachen vollständig', () => {
    expect(Object.keys(CD_TEXT.en).sort()).toEqual(Object.keys(CD_TEXT.de).sort());
    for (const k of Object.keys(CD_TEXT.de) as (keyof typeof CD_TEXT.de)[]) {
      expect(UI.de[k]).toBe(CD_TEXT.de[k]);
      expect(UI.en[k]).toBe(CD_TEXT.en[k]);
    }
    expect(cdT('de')('cd.timer', { d: 3, h: 2, m: 1 })).toBe('Countdown: noch 3 Tage, 2 Stunden und 1 Minuten.');
    expect(cdT('en')('cd.again')).toBe('Play trailer again');
  });
});
