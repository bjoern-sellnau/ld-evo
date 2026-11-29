'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CountdownClock } from './CountdownClock';
import type { CountdownWidgetCfg } from './countdown';
import styles from './countdown.module.css';
import type { CdT } from './countdownText';

/** So lange blendet das Video nach seinem Ende aus (ms) — darunter steht schon die echte Uhr. */
const FADE_MS = 450;

export interface CountdownFrameProps {
  /** Fassung, Texte, Ziel und Farbe (countdownWidgetCfg) */
  cfg: CountdownWidgetCfg;
  tick: boolean;
  round: boolean;
  /** Teaser davor (Fassung „Uhr bleibt“, endet auf der Uhr) — bereits geprüfte Adressen */
  videoSrc?: string;
  posterSrc?: string;
  /** Beschriftung des Videos für Screenreader; leer = „Countdown-Teaser“ */
  videoLabel?: string;
  /** Hinweis, dass sich das Ziel nicht als Datum lesen ließ (nur im Editor bzw. auf Wunsch) */
  hint?: boolean;
  t: CdT;
  motionOk: boolean;
}

/**
 * Rahmen der Countdown-Uhr im Format des Films: die Uhr so, wie sie im letzten Bild der Teaser-Fassung „Uhr bleibt“ steht
 * (Branch `reel`, quelle-trailer/kino.js → KS.clock, ?uhr=bleibt), live zählend. Mit Video davor läuft der Teaser im
 * selben Rahmen; die echte Uhr steht von Anfang an deckungsgleich darunter. Endet das Video auf seiner Uhr, blendet es
 * aus und die echte Uhr übernimmt — die Ziffern springen dabei vom festen Stand des Films auf die wirkliche Restzeit
 * (kurze „Störung“, ohne Bewegung ein schlichter Wechsel). Kein Autoplay: Das Video hat Ton und startet erst auf
 * Wunsch (Steuerleiste des Browsers).
 * Ohne Abhängigkeit zur Site — genutzt vom Widget „Countdown“ (CountdownStage) und der eigenständigen App (src/embed).
 */
export function CountdownFrame({ cfg, tick, round, videoSrc, posterSrc, videoLabel, hint, t, motionOk }: CountdownFrameProps) {
  const [phase, setPhase] = useState<'video' | 'fade' | 'clock'>('video');
  // Zähler der Übergaben: jede spielt die Einblendung der Uhr („Störung“) einmal
  const [handover, setHandover] = useState(0);
  const again = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const showVideo = !!videoSrc && phase !== 'clock';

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
      className={`${styles.frame} ${round ? styles.frameRound : ''}`}
      style={{ '--cd': cfg.color, '--cd-sub': cfg.subColor ?? undefined } as CSSProperties}
      data-crop={videoSrc ? undefined : 'kino'}
      data-phase={videoSrc ? phase : 'clock'}
    >
      <CountdownClock
        kind={cfg.kind}
        title={cfg.title}
        sub={cfg.sub}
        target={cfg.target}
        color={cfg.color}
        // solange das Video läuft, tickt nur der Film
        tick={tick && !showVideo}
        appear={handover ? 'stoerung' : null}
        appearTitle={null}
        appearSub={null}
        layout="stage"
        replay={handover}
        t={t}
        motionOk={motionOk}
      />
      {showVideo && (
        <video
          ref={videoRef}
          className={styles.frameVideo}
          src={videoSrc}
          poster={posterSrc}
          aria-label={videoLabel || t('cd.trailer')}
          controls={phase === 'video'}
          playsInline
          preload="metadata"
          onEnded={onEnded}
        />
      )}
      {videoSrc && phase === 'clock' && (
        <button type="button" className={styles.again} onClick={replayVideo}>
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden fill="currentColor">
            <path d="M7 5l12 7-12 7z" />
          </svg>
          <span>{t('cd.again')}</span>
        </button>
      )}
      {hint && !cfg.dateOk && <p className={styles.frameHint}>{t('cd.dateHint')}</p>}
    </div>
  );
}
