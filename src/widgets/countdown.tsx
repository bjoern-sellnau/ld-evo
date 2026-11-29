import { CountdownStage } from '@/site/hero/CountdownStage';
import { COUNTDOWN_TEXT_MAX } from '@/site/hero/countdown';
import { color, defineWidget, media, segment, text, toggle } from './define';

/**
 * Countdown (neu, Wunsch vom 29.11.2026): die Uhr der Countdown-Teaser als Baustein — optional mit dem Teaser davor.
 * Gedacht für die Teaser-Fassung „Uhr bleibt“ (Dateiname …-countdown-uhr-…): Sie endet auf der Uhr, danach übernimmt
 * an derselben Stelle die echte Uhr. Darstellung und Ablauf: src/site/hero/CountdownStage.tsx.
 */
export default defineWidget({
  id: 'countdown',
  label: 'Countdown',
  icon: '⏱',
  group: 'Medien',
  description:
    'Digitale Countdown-Uhr wie am Ende der Countdown-Teaser, zählt live. Optional mit Teaser davor (Fassung „Uhr bleibt“): Endet das Video, übernimmt die echte Uhr.',
  fields: {
    title: text({ label: 'Titel', max: COUNTDOWN_TEXT_MAX.title, help: 'Leer = Titel der Fassung.' }),
    sub: text({ label: 'Zeile darunter', max: COUNTDOWN_TEXT_MAX.sub, help: 'Leer = Zeile der Fassung.' }),
    date: text({
      label: 'Ziel (deutsche Zeit)',
      max: 20,
      help: 'z. B. 06.09.2027 oder 2027-09-06 18:30. Leer = Ziel der Fassung.',
    }),
    color: color({ label: 'Farbe der Anzeige', help: 'Leer = Farbe der Fassung.' }),
    video: media({ label: 'Teaser davor (MP4, Fassung „Uhr bleibt“)' }),
    poster: media({ label: 'Vorschaubild des Teasers' }),
  },
  controls: {
    kind: segment(
      [
        ['beyond', 'LD Beyond'],
        ['jahre', '20 Jahre'],
      ],
      { label: 'Fassung' },
    ),
    tick: toggle('Ticken (Ton)', { default: true }),
    round: toggle('Abgerundet', { default: true }),
  },
  render: ({ title, sub, date, color: col, video, poster, controls }) => (
    <CountdownStage
      kind={controls.kind}
      title={title}
      sub={sub}
      date={date}
      color={col}
      tick={controls.tick}
      round={controls.round}
      video={video}
      poster={poster}
    />
  ),
});
