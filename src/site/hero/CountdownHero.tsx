'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { useT } from '../i18n/LocaleProvider';
import { useSite } from '../settings/SiteProvider';
import { useMotionOk } from '../story/motion';
import { CountdownClock, type CountdownClockProps } from './CountdownClock';
import { COUNTDOWN_MODES, COUNTDOWN_REPLAY_EVENT, countdownCfg, type CountdownMode } from './countdown';
import { heroCfgOf } from './palettes';

export type CountdownViewProps = Omit<CountdownClockProps, 't' | 'motionOk'>;

/**
 * Die Countdown-Uhr auf der Site: dieselbe Darstellung wie überall (CountdownClock), mit den Texten der Site in der
 * Sprache der Seite und der Einstellung „Animationen“ des Besuchers.
 */
export function CountdownView(p: CountdownViewProps) {
  const t = useT();
  const motionOk = useMotionOk();
  return <CountdownClock {...p} t={t} motionOk={motionOk} />;
}

/** Zähler, der mit jedem Wunsch „Einblendung noch einmal abspielen“ (Einstellungen) steigt. */
function useReplay(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const on = () => setN((v) => v + 1);
    window.addEventListener(COUNTDOWN_REPLAY_EVENT, on);
    return () => window.removeEventListener(COUNTDOWN_REPLAY_EVENT, on);
  }, []);
  return n;
}

/**
 * Die Countdown-Uhr als Hero der Startseite: Werte aus den Einstellungen des Besuchers (heroCfg[modus]), der
 * gezeichnete Grund (Schein, Lichtstreifen, Staub) liegt im Hero-Canvas dahinter (extra/countdown.ts).
 * Die Einstellungen spielen die Einblendungen beim Auswählen noch einmal ab (useReplay).
 */
export function CountdownHero({ mode, layout, style }: { mode: CountdownMode; layout: 'solo' | 'side'; style?: CSSProperties }) {
  const { settings: s } = useSite();
  const cfg = countdownCfg(mode, heroCfgOf(s.heroCfg, mode));
  const replay = useReplay();
  return (
    <CountdownView
      kind={COUNTDOWN_MODES[mode].kind}
      title={cfg.title}
      sub={cfg.sub}
      target={cfg.target}
      color={cfg.color}
      tick={cfg.tick}
      appear={cfg.appear}
      appearTitle={cfg.appearTitle}
      appearSub={cfg.appearSub}
      layout={layout}
      replay={replay}
      anchor
      style={style}
    />
  );
}
