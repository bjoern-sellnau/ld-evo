'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { MediaRef } from '@/cms/schema';
import { withBase } from '@/cms/media';
import { isSafeMediaSrc } from '@/cms/safe';
import { useEditing } from '../cms/editing';
import { useT } from '../i18n/LocaleProvider';
import { useMotionOk } from '../story/motion';
import { CountdownView } from './CountdownHero';
import { countdownWidgetCfg } from './countdown';
import styles from './countdown.module.css';

/** Nur geprüfte Quellen (eigene Medien, Dateien aus public/ mit Basispfad, https). */
const mediaSrc = (m: MediaRef | undefined): string | undefined => (m?.src && isSafeMediaSrc(m.src) ? withBase(m.src) : undefined);

/** So lange blendet das Video nach seinem Ende aus (ms) — darunter steht schon die echte Uhr. */
const FADE_MS = 450;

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
 * Widget „Countdown“ (neu, Wunsch vom 29.11.2026): die Uhr der Countdown-Teaser als Baustein für jede Seite — sie sieht
 * aus wie das letzte Bild der Teaser-Fassung „Uhr bleibt“ (Branch `reel`, quelle-trailer/kino.js → KS.clock, ?uhr=bleibt)
 * und zählt live. Mit Video davor: Der Teaser läuft im selben Rahmen; die echte Uhr steht von Anfang an deckungsgleich
 * darunter. Endet das Video auf seiner Uhr, blendet es aus und die echte Uhr übernimmt — die Ziffern springen dabei vom
 * festen Stand des Films auf die wirkliche Restzeit (kurze „Störung“, ohne Bewegung ein schlichter Wechsel).
 * Kein Autoplay: Das Video hat Ton und startet erst auf Wunsch (Steuerleiste des Browsers).
 */
export function CountdownStage(p: CountdownStageProps) {
  const t = useT();
  const editing = useEditing();
  const motionOk = useMotionOk();
  const cfg = countdownWidgetCfg(p);
  const src = mediaSrc(p.video);
  const [phase, setPhase] = useState<'video' | 'fade' | 'clock'>('video');
  // Zähler der Übergaben: jede spielt die Einblendung der Uhr („Störung“) einmal
  const [handover, setHandover] = useState(0);
  const again = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const showVideo = !!src && phase !== 'clock';

  // Video zu Ende: ausblenden, dann aushängen
  useEffect(() => {
    if (phase !== 'fade') return;
    const to = setTimeout(() => setPhase('clock'), motionOk ? FADE_MS : 0);
    return () => clearTimeout(to);
  }, [phase, motionOk]);
  // „Trailer noch einmal“: nach dem Klick sofort abspielen und die Steuerleiste erreichbar machen
  useEffect(() => {
    if (phase !== 'video' || !again.current) return;
    again.current = false;
    const v = videoRef.current;
    if (!v) return;
    v.focus();
    v.play().catch(() => {});
  }, [phase]);

  const onEnded = () => {
    setHandover((n) => n + 1);
    setPhase('fade');
  };
  const replayVideo = () => {
    again.current = true;
    setPhase('video');
  };

  return (
    <div
      className={`${styles.frame} ${p.round ? styles.frameRound : ''}`}
      style={{ '--cd': cfg.color, '--cd-sub': cfg.subColor ?? undefined } as CSSProperties}
      data-crop={src ? undefined : 'kino'}
      data-phase={src ? phase : 'clock'}
    >
      <CountdownView
        kind={cfg.kind}
        title={cfg.title}
        sub={cfg.sub}
        target={cfg.target}
        color={cfg.color}
        // solange das Video läuft, tickt nur der Film
        tick={p.tick && !showVideo}
        appear={handover ? 'stoerung' : null}
        appearTitle={null}
        appearSub={null}
        layout="stage"
        replay={handover}
      />
      {showVideo && (
        <video
          ref={videoRef}
          className={styles.frameVideo}
          src={src}
          poster={mediaSrc(p.poster)}
          aria-label={p.video?.alt || t('cd.trailer')}
          controls={phase === 'video'}
          playsInline
          preload="metadata"
          onEnded={onEnded}
        />
      )}
      {src && phase === 'clock' && (
        <button type="button" className={styles.again} onClick={replayVideo}>
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden fill="currentColor">
            <path d="M7 5l12 7-12 7z" />
          </svg>
          <span>{t('cd.again')}</span>
        </button>
      )}
      {/* nur im Editor: Das Feld „Ziel“ ließ sich nicht als Datum lesen */}
      {editing && !cfg.dateOk && <p className={styles.frameHint}>{t('cd.dateHint')}</p>}
    </div>
  );
}
