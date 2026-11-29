/**
 * Einstieg des Scripts für beliebige Seiten (public/embed/ld-countdown.js): hängt die Uhr an jedes Element mit dem
 * Attribut data-ld-countdown und liest die Einstellungen aus dessen data-Attributen:
 *   <div data-ld-countdown data-kind="beyond" data-video="trailer.mp4" data-poster="poster.jpg"></div>
 *   data-kind, data-title, data-sub, data-date, data-color, data-tick, data-round, data-video, data-poster,
 *   data-video-label, data-lang, data-animations
 * Später eingefügte Elemente: LdCountdown.scan(); von Hand: LdCountdown.mount(element, { … }).
 */
import { LdCountdown, mount, type LdCountdownHandle, type LdCountdownProps } from './ld-countdown';

const OFF = /^(false|0|no|nein|aus|off)$/i;
const flag = (v: string | undefined, def: boolean) => (v === undefined ? def : !OFF.test(v.trim()));

/** Einstellungen aus den data-Attributen eines Elements. */
export function propsFromData(el: HTMLElement): LdCountdownProps {
  const d = el.dataset;
  return {
    kind: d.kind === 'jahre' ? 'jahre' : 'beyond',
    title: d.title,
    sub: d.sub,
    date: d.date,
    color: d.color,
    tick: flag(d.tick, true),
    round: flag(d.round, true),
    video: d.video,
    poster: d.poster,
    videoLabel: d.videoLabel,
    lang: d.lang === 'en' || d.lang === 'de' ? d.lang : undefined,
    animations: flag(d.animations, true),
  };
}

const mounted = new WeakMap<Element, LdCountdownHandle>();

/** Alle noch nicht bestückten Elemente mit data-ld-countdown bestücken. */
export function scan(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-ld-countdown]').forEach((el) => {
    if (!mounted.has(el)) mounted.set(el, mount(el, propsFromData(el)));
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan(), { once: true });
  else scan();
}

export { LdCountdown, mount };
export type { LdCountdownHandle, LdCountdownProps };
