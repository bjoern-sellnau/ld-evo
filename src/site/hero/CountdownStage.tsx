'use client';

import { withBase } from '@/cms/media';
import { isSafeMediaSrc } from '@/cms/safe';
import type { MediaRef } from '@/cms/schema';
import { useEditing } from '../cms/editing';
import { useT } from '../i18n/LocaleProvider';
import { useMotionOk } from '../story/motion';
import { CountdownFrame } from './CountdownFrame';
import { countdownWidgetCfg } from './countdown';

/** Nur geprüfte Quellen (eigene Medien, Dateien aus public/ mit Basispfad, https). */
const mediaSrc = (m: MediaRef | undefined): string | undefined => (m?.src && isSafeMediaSrc(m.src) ? withBase(m.src) : undefined);

export interface CountdownStageProps {
  kind?: string;
  title?: string;
  sub?: string;
  date?: string;
  color?: string;
  tick: boolean;
  round: boolean;
  /** Trailer davor: die Teaser-Fassung „Uhr bleibt“ (endet auf der Uhr) */
  video?: MediaRef;
  poster?: MediaRef;
}

/**
 * Widget „Countdown“ (neu, Wunsch vom 29.11.2026): die Uhr der Countdown-Teaser als Baustein für jede Seite, optional mit
 * dem Teaser davor. Darstellung und Ablauf: CountdownFrame. Hier nur der Anschluss an die Site: Medien aus LD Flow
 * (geprüft), Texte in der Sprache der Seite, die Einstellung „Animationen“ und der Hinweis im Editor, wenn sich das Feld
 * „Ziel“ nicht als Datum lesen ließ.
 */
export function CountdownStage(p: CountdownStageProps) {
  const t = useT();
  const editing = useEditing();
  const motionOk = useMotionOk();
  return (
    <CountdownFrame
      cfg={countdownWidgetCfg(p)}
      tick={p.tick}
      round={p.round}
      videoSrc={mediaSrc(p.video)}
      posterSrc={mediaSrc(p.poster)}
      videoLabel={p.video?.alt}
      hint={editing}
      t={t}
      motionOk={motionOk}
    />
  );
}
