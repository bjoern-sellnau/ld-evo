'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useT } from '../i18n/LocaleProvider';
import { useSite } from '../settings/SiteProvider';
import { useMotionOk } from '../story/motion';
import {
  APPEAR_DIGITS_MS,
  COUNTDOWN_ANCHOR,
  COUNTDOWN_MODES,
  COUNTDOWN_REPLAY_EVENT,
  DIGIT,
  SEGMENTS,
  SEGMENT_POINTS,
  TEXT_CODE_MS,
  appearGroups,
  clockLayout,
  clockWidth,
  countdownCfg,
  countdownParts,
  pickAppear,
  pickTextAppear,
  scrambleText,
  type COUNTDOWN_APPEAR_RANDOM,
  type CountdownAppear,
  type CountdownKind,
  type CountdownMode,
  type CountdownTextAppear,
} from './countdown';
import styles from './countdown.module.css';
import { heroCfgOf } from './palettes';

/** Neigung der Anzeige wie im Trailer (kDigit: 0,07 je Höhe). */
const SKEW = 0.07;
const UNITS = ['cd.days', 'cd.hours', 'cd.minutes', 'cd.seconds'] as const;

/**
 * Für die Einblendungen (countdown.module.css): Reihenfolge, in der die Segmente einer Ziffer aufleuchten (--s), und
 * von wo sie beim „Zusammenbau“ heranfliegen (--fx/--fy in Trailer-Pixeln, --fr Drehung in Grad).
 */
const SEG_VARS: Record<string, CSSProperties> = Object.fromEntries(
  (
    [
      ['f', 0, -190, -70, -50],
      ['a', 1, 0, -210, 35],
      ['b', 2, 190, -70, 60],
      ['g', 3, 0, 0, 90],
      ['e', 4, -190, 80, 45],
      ['d', 5, 0, 220, -30],
      ['c', 6, 190, 80, -55],
    ] as const
  ).map(([k, s, fx, fy, fr]) => [k, { '--s': s, '--fx': fx, '--fy': fy, '--fr': fr } as CSSProperties]),
);

/**
 * Aktuelle Zeit, auf ganze Sekunden getaktet — erst im Browser (Server-HTML ohne Uhrzeit → keine Hydration-Abweichung).
 * first = Zeit des ersten Takts (bleibt stehen): Saat für die Einblendung „Zufall“.
 */
function useNow(): { now: number; first: number } | null {
  const [state, setState] = useState<{ now: number; first: number } | null>(null);
  useEffect(() => {
    let to: ReturnType<typeof setTimeout>;
    const run = () => {
      const now = Date.now();
      setState((p) => ({ now, first: p?.first ?? now }));
      to = setTimeout(run, 1000 - (Date.now() % 1000) + 5);
    };
    to = setTimeout(run, 0);
    return () => clearTimeout(to);
  }, []);
  return state;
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
 * Laufzeit einer Einblendung mit eigenen Ziffern („Durchrattern“, „Hochzählen“) in Millisekunden, Bild für Bild;
 * null = vorbei bzw. keine solche Einblendung. key wechselt mit jeder neuen Einblendung. Solange noch kein Bild
 * gelaufen ist, gilt 0 — so blitzen die echten Ziffern nicht vor dem Start auf.
 */
function useAppearClock(key: string, dur: number | undefined): number | null {
  const [run, setRun] = useState<{ key: string; ms: number | null }>({ key: '', ms: null });
  useEffect(() => {
    if (!dur) return;
    let raf = 0;
    const t0 = performance.now();
    const step = () => {
      const ms = performance.now() - t0;
      if (ms >= dur) setRun({ key, ms: null });
      else {
        setRun({ key, ms });
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [key, dur]);
  if (!dur) return null;
  return run.key === key ? run.ms : 0;
}

/** Ob das Element gerade im Bild ist — außerhalb tickt nichts. */
function useInView<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

/** true ab dem Beginn einer Einblendung (key) für ms Millisekunden — solange liegt der Text in einzelnen Buchstaben vor. */
function useEntrance(key: string, active: boolean, ms: number): boolean {
  const [doneKey, setDoneKey] = useState('');
  useEffect(() => {
    if (!active) return;
    const to = setTimeout(() => setDoneKey(key), ms);
    return () => clearTimeout(to);
  }, [key, active, ms]);
  return active && doneKey !== key;
}

/** Zeile unter dem Titel beginnt etwas später (ms). */
const SUB_DELAY = 150;
/** So lange dauert die längste Text-Einblendung samt Staffelung — danach steht wieder schlichter Text im Markup. */
const TEXT_ENTRANCE_MS = 2600;

/**
 * Titel bzw. Zeile mit eigener Einblendung (COUNTDOWN_TEXT_APPEAR). Während des Ablaufs liegt der Text in einzelnen
 * Buchstaben vor (gestaffelt über --i; Wörter bleiben zusammen, damit nur zwischen Wörtern umbrochen wird); für
 * Screenreader steht er daneben am Stück. Danach — und ohne Bewegung — ist es wieder ein schlichter Absatz, damit die
 * Schrift ihre Unterschneidung behält. code = Text während „Entschlüsseln“ (scrambleText), sonst null.
 */
function AppearText({
  text,
  className,
  appear,
  delay,
  code,
}: {
  text: string;
  className: string;
  appear: CountdownTextAppear | null;
  delay: number;
  code: string | null;
}) {
  if (!appear) return <p className={className}>{text}</p>;
  const words = text.split(' ');
  const starts = words.map((_, wi) => words.slice(0, wi).reduce((a, w) => a + [...w].length + 1, 0));
  const n = [...text].length;
  const vars = { '--d0': `${delay}ms`, '--st': `${Math.min(42, 900 / Math.max(1, n)).toFixed(1)}ms` } as CSSProperties;
  return (
    <p className={`${className} ${styles.text}`} data-text={appear} style={vars}>
      <span className={`${styles.hidden} ${styles.srText}`}>{text}</span>
      <span aria-hidden>
        {appear === 'code'
          ? (code ?? text)
          : words.map((w, wi) => (
              <span key={wi}>
                {wi > 0 && ' '}
                <span className={styles.word}>
                  {[...w].map((ch, ci) => {
                    const i = starts[wi] + ci;
                    return (
                      <span
                        key={ci}
                        className={styles.ch}
                        style={{ '--i': i, '--c': i - (n - 1) / 2, '--n': (i * 137) % 420 } as CSSProperties}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              </span>
            ))}
      </span>
    </p>
  );
}

/**
 * Ein „Tick“ bzw. „Tack“ (hi): kurzer gefilterter Rauschstoß mit etwas Körper — dieselbe Machart wie das Ticken in
 * der Musik der Teaser (Branch `reel`, quelle-trailer/kino-musik.js → tick), hier live im Browser erzeugt.
 * Pegel: Spitze um −4 dBFS (offline gemessen) — die erste Fassung lag bei −13 dBFS und war auf Laptop- und
 * Telefonlautsprechern kaum zu hören.
 */
function playTick(ctx: AudioContext, hi: boolean) {
  const t = ctx.currentTime + 0.01;
  const out = ctx.createGain();
  out.gain.value = 0.65;
  out.connect(ctx.destination);
  const noise = (dur: number, f0: number, f1: number, gain: number, q: number) => {
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(out);
    src.start(t);
  };
  const tone = (dur: number, freq: number, type: OscillatorType, gain: number) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  };
  noise(0.052, hi ? 4200 : 2900, hi ? 3400 : 2300, 1.0, 4);
  noise(0.012, 7000, 5000, 0.32, 1);
  tone(0.09, hi ? 1900 : 1350, 'sine', 0.46);
  tone(0.12, hi ? 520 : 390, 'triangle', 0.37);
}

/** Eingaben, mit denen Browser Ton freigeben — Finger zählen erst beim Loslassen (pointerup/touchend/click). */
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const;

/**
 * Ticken im Sekundentakt. Browser geben Ton erst nach einer Eingabe frei: Der Klang beginnt mit dem ersten Klick,
 * Tippen oder Tastendruck auf der Seite. Der Audio-Kontext bleibt bestehen, solange die Uhr eingehängt ist — sonst
 * bräuchte es nach jedem Stummschalten oder Wegscrollen eine neue Eingabe. playing = gerade ticken (nicht stumm, im Bild).
 * Liefert, ob der Ton freigegeben ist, und eine Funktion, die ihn bei einer Eingabe freigibt.
 */
function useTicking(enabled: boolean, playing: boolean, sec: number | null) {
  const ctxRef = useRef<AudioContext | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const unlockRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (!enabled) return;
    const sync = () => setUnlocked(ctxRef.current?.state === 'running');
    const unlock = () => {
      if (ctxRef.current?.state === 'running') return;
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!ctxRef.current) {
        ctxRef.current = new AC();
        ctxRef.current.addEventListener('statechange', sync);
      }
      ctxRef.current.resume().then(sync, () => {});
    };
    unlockRef.current = unlock;
    if (navigator.userActivation?.isActive) unlock();
    for (const e of UNLOCK_EVENTS) window.addEventListener(e, unlock, { passive: true });
    return () => {
      for (const e of UNLOCK_EVENTS) window.removeEventListener(e, unlock);
      unlockRef.current = () => {};
      ctxRef.current?.removeEventListener('statechange', sync);
      void ctxRef.current?.close();
      ctxRef.current = null;
    };
  }, [enabled]);
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!enabled || !playing || sec === null || !ctx || ctx.state !== 'running' || document.hidden) return;
    playTick(ctx, sec % 2 === 0);
  }, [enabled, playing, sec]);
  return { unlocked: enabled && unlocked, unlock: () => unlockRef.current() };
}

export interface CountdownViewProps {
  /** Fassung: bestimmt die Vorgabetexte und die Schrift des Titels. */
  kind: CountdownKind;
  /** Eigener Titel bzw. eigene Zeile; null = Text der Fassung in der Sprache der Seite. */
  title: string | null;
  sub: string | null;
  /** Ziel als Augenblick (ms). */
  target: number;
  color: string;
  /** hörbares Ticken im Sekundentakt */
  tick: boolean;
  /** Einblendung der Uhr, des Titels und der Zeile; null = keine (steht sofort da). */
  appear: CountdownAppear | typeof COUNTDOWN_APPEAR_RANDOM | null;
  appearTitle: CountdownTextAppear | typeof COUNTDOWN_APPEAR_RANDOM | null;
  appearSub: CountdownTextAppear | typeof COUNTDOWN_APPEAR_RANDOM | null;
  /**
   * „solo“ = groß und mittig (wie im Trailer), „side“ = neben bzw. über dem Hero-Text, „stage“ = im Bild des Widgets
   * „Countdown“ (CountdownStage.tsx): Lage und Größe wie im letzten Bild der Teaser-Fassung „Uhr bleibt“.
   */
  layout: 'solo' | 'side' | 'stage';
  /** Zähler: Jede Erhöhung spielt die Einblendungen noch einmal ab. */
  replay?: number;
  /** id an der Ziffernzeile — nur der Hero: Daran richtet der gezeichnete Grund (extra/countdown.ts) seinen Schein aus. */
  anchor?: boolean;
  style?: CSSProperties;
}

/**
 * Die Countdown-Uhr: Titelzeile, Sieben-Segment-Anzeige (Tage : Stunden : Minuten : Sekunden), Einheiten.
 * Gemeinsame Darstellung für den Hero (CountdownHero) und das Widget „Countdown“ (CountdownStage).
 * Die Uhr zählt auch bei „Animationen aus“ weiter (Information), nur Puls, Einblendung und Blinken entfallen.
 * Einblendungen: 21 wählbare Abläufe für die Uhr (COUNTDOWN_APPEAR, data-appear) und 13 für Titel und Zeile
 * (COUNTDOWN_TEXT_APPEAR, data-text), alle drei getrennt wählbar.
 */
export function CountdownView(p: CountdownViewProps) {
  const { kind, layout, style } = p;
  const replay = p.replay ?? 0;
  const t = useT();
  const time = useNow();
  const now = time?.now ?? null;
  const [muted, setMuted] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>();
  const motionOk = useMotionOk();

  const left = now === null ? null : p.target - now;
  const sec = now === null ? null : Math.floor(now / 1000);
  const done = left !== null && left <= 0;
  // Einblendung: beginnt mit dem ersten Takt; ohne Bewegung („Animationen aus“, reduced motion) steht die Uhr sofort
  const seed = time ? Math.floor(time.first / 1000) + replay : 0;
  const appear = time && motionOk && p.appear ? pickAppear(p.appear, seed) : null;
  // Titel und Zeile haben ihre eigene Einblendung — getrennt wählbar, frei mit der der Uhr zu mischen
  const appearTitle = time && motionOk && p.appearTitle ? pickTextAppear(p.appearTitle, seed + 3) : null;
  const appearSub = time && motionOk && p.appearSub ? pickTextAppear(p.appearSub, seed + 7) : null;
  const appearKey = `${appear ?? 'ohne'}:${appearTitle ?? '-'}:${appearSub ?? '-'}:${replay}`;
  const textPlaying = useEntrance(appearKey, appearTitle !== null || appearSub !== null, TEXT_ENTRANCE_MS);
  // Bildtakt für alles, was während der Einblendung eigene Zeichen zeigt (Ziffern der Uhr, „Entschlüsseln“ im Text)
  const clockMs = Math.max(
    appear ? (APPEAR_DIGITS_MS[appear] ?? 0) : 0,
    appearTitle === 'code' ? TEXT_CODE_MS : 0,
    appearSub === 'code' ? TEXT_CODE_MS + SUB_DELAY : 0,
  );
  const appearMs = useAppearClock(appearKey, clockMs || undefined);
  // vor dem ersten Takt: alle Segmente dunkel („-“ kennt die Segmenttabelle nicht)
  const real = left === null ? ['---', '--', '--', '--'] : countdownParts(left);
  const groups = (appear && left !== null && appearMs !== null && appearGroups(appear, real, left, appearMs)) || real;
  const { unlocked, unlock } = useTicking(p.tick, !muted && inView && !done, sec);
  // hörbar = eingeschaltet, nicht stumm und vom Browser freigegeben — so zeigt der Knopf den wirklichen Zustand
  const audible = p.tick && !muted && unlocked;
  // Zustand zu Beginn der Eingabe: Der Klick selbst gibt den Ton frei — ohne diese Merke schaltete der erste Klick
  // auf den Knopf (Ton noch gesperrt) gleich wieder stumm.
  const press = useRef({ audible: false, at: 0 });
  const markPress = () => {
    press.current = { audible, at: performance.now() };
  };
  const toggleSound = () => {
    const was = performance.now() - press.current.at < 1500 ? press.current.audible : audible;
    if (was) setMuted(true);
    else {
      setMuted(false);
      unlock();
    }
  };

  const total = clockWidth(groups);
  // Lage der Gruppen und Doppelpunkte in Trailer-Pixeln
  const layoutX = clockLayout(groups);
  const pad = Math.ceil((SKEW * DIGIT.h) / 2) + 4;
  const [d, h, m] = real;
  const titleText = p.title ?? t(`cd.${kind}.title`);
  const subText = p.sub ?? t(`cd.${kind}.sub`);
  // laufende Nummer jeder Ziffer über alle Gruppen (für gestaffelte Einblendungen) und die Mitte der Anzeige
  const firstIdx = groups.map((_, gi) => groups.slice(0, gi).reduce((a, g) => a + g.length, 0));
  const mid = (groups.reduce((a, g) => a + g.length, 0) - 1) / 2;
  /** --i Nummer, --d Abstand zur Mitte, --dir Seite (links −1, rechts 1), --n unregelmäßige Verzögerung in ms */
  const digitVars = (i: number) =>
    ({ '--i': i, '--d': Math.abs(i - mid), '--dir': i < mid ? -1 : 1, '--n': (i * 137) % 420 }) as CSSProperties;

  return (
    <div
      ref={ref}
      className={`${styles.root} ${styles[layout]} ${kind === 'beyond' ? styles.beyond : ''}`}
      style={{ '--cd': p.color, ...style } as CSSProperties}
      data-beat={sec === null ? undefined : sec % 2}
      data-on={now === null ? undefined : ''}
      data-appear={appear ?? undefined}
      // erster Augenblick vor dem ersten Takt: Text noch verbergen, sonst stünde er kurz da und blendete dann erst ein
      data-wait={motionOk && !time && (p.appearTitle || p.appearSub) ? '' : undefined}
    >
      {/* eigener Text, sonst der Text der Fassung in der Sprache der Seite */}
      <AppearText
        key={`t:${appearKey}`}
        text={titleText}
        className={styles.title}
        appear={textPlaying ? appearTitle : null}
        delay={0}
        code={appearMs === null ? null : scrambleText(titleText, appearMs)}
      />
      <AppearText
        key={`s:${appearKey}`}
        text={subText}
        className={styles.sub}
        appear={textPlaying ? appearSub : null}
        delay={SUB_DELAY}
        code={appearMs === null ? null : scrambleText(subText, appearMs - SUB_DELAY)}
      />
      {/* für Screenreader: die Restzeit als Satz (role=timer meldet Änderungen nicht von selbst — kein Sekundengeplapper) */}
      <p role="timer" className={styles.hidden}>
        {left === null ? '' : done ? t('cd.done') : t('cd.timer', { d: Number(d), h: Number(h), m: Number(m) })}
      </p>
      {/* key: jede neue Einblendung (erste, andere Auswahl, „noch einmal“) hängt die Anzeige neu ein — die Abläufe starten von vorn */}
      <div key={appearKey} className={styles.clock} id={p.anchor ? COUNTDOWN_ANCHOR : undefined} aria-hidden>
        {/* data-live: läuft sekündlich weiter — die Seiten-Pixeltests maskieren solche Stellen */}
        <svg className={styles.svg} viewBox={`${-pad} 0 ${total + pad * 2} ${DIGIT.h}`} data-live>
          <g transform={`matrix(1 0 ${-SKEW} 1 ${(SKEW * DIGIT.h) / 2} 0)`}>
            {groups.map((g, gi) => (
              <g key={gi}>
                {[...g].map((ch, q) => (
                  // außen die Lage (Attribut), innen die Ziffer — CSS-Transforms der Einblendungen überschrieben sonst die Lage
                  <g key={q} transform={`translate(${layoutX[gi].x0 + q * (DIGIT.w + DIGIT.gap)} 0)`}>
                    <g className={styles.digit} style={digitVars(firstIdx[gi] + q)}>
                      {Object.entries(SEGMENT_POINTS).map(([k, pts]) => (
                        <polygon
                          key={k}
                          points={pts}
                          className={(SEGMENTS[ch] ?? '').includes(k) ? styles.segOn : styles.seg}
                          style={SEG_VARS[k]}
                        />
                      ))}
                    </g>
                  </g>
                ))}
                {gi < groups.length - 1 && (
                  <g className={styles.colons} style={digitVars(firstIdx[gi] + g.length - 0.5)}>
                    {[0.32, 0.68].map((f) => (
                      <circle
                        key={f}
                        className={styles.colon}
                        cx={layoutX[gi].x0 + layoutX[gi].w + DIGIT.colon / 2}
                        cy={DIGIT.h * f}
                        r={9.5}
                      />
                    ))}
                  </g>
                )}
              </g>
            ))}
          </g>
        </svg>
        <div className={styles.units}>
          {UNITS.map((key, i) => (
            <span
              key={key}
              className={styles.unit}
              style={{ left: `${((pad + layoutX[i].x0 + layoutX[i].w / 2) / (total + pad * 2)) * 100}%` }}
            >
              {t(key)}
            </span>
          ))}
        </div>
      </div>
      {p.tick && (
        <button
          type="button"
          className={`${styles.sound} ${audible ? '' : styles.soundOff}`}
          onPointerDown={markPress}
          onKeyDown={markPress}
          onClick={toggleSound}
          aria-label={t(audible ? 'cd.mute' : 'cd.unmute')}
          title={t(audible ? 'cd.mute' : 'cd.unmute')}
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none" />
            {audible ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
          </svg>
          <span>{t(audible ? 'cd.soundOn' : 'cd.soundOff')}</span>
        </button>
      )}
    </div>
  );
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
