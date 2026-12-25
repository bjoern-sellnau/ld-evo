/* „Zunehmend seit 2001.“ — Trailer für loona! designs und Bjoern Sellnau, 96 Sekunden, 32 Takte bei 80 BPM (ein Takt = 3 s).
   Der Mond ist der rote Faden: Sichel im Logo von 2006, Kugel auf der neuen Startseite, Halbmond im heutigen Zeichen.
   Alle Aussagen stammen von loona-designs.de, aus dem Brand-Handbuch, aus content/ von ld-evo oder aus der Preisliste von Best of Swiss Web
   (Belege in ../README.md). Im Browser: index.html?lang=de|en&t=<Sekunde>. */
'use strict';
const W = 1920, H = 1080, FPS = 30, BAR = 3, DUR = 96;
const Q = new URLSearchParams(location.search), LANG = Q.get('lang') === 'en' ? 'en' : 'de';
const cv = document.getElementById('c'); let g = cv.getContext('2d');
const MAN = 'Manrope', SER = '"Instrument Serif"', MONO = '"JetBrains Mono"';
const CREME = '#F6F1E8', ORANGE = '#FF7816', TINTE = '#171310';

/* ---------- Texte ---------- */
const T = {
  de: {
    dunkel: 'Jeder Mond fängt dunkel an.', ort: 'September 2000', erste: 'Die ersten Webseiten.', ld: '2001: loona! designs.',
    zitat: ['Im Lauf der Zeit ist', 'aus dem Designen das', 'Entwickeln geworden.'], zitatQ: 'loona-designs.de, 2006', rolle: 'Web Engineer aus Berlin.',
    mottoQ: 'Kopfzeile von loona-designs.de', beruf: ['2007 wird daraus', 'ein Beruf.'], goldK: ['Best of Swiss Web 2017', 'Kategorie Mobile Web', 'MySwitzerland.com mobil, mit PIXELTEX'],
    licht: 'Licht gibt man weiter.', lichtK: 'Seit 2019 Ausbilder für Fachinformatik', voll: 'Über 300 Vollmonde später.',
    labor: ['Experimente in Arbeit.', 'Zuschauen erlaubt.'], flash: '2003 in Flash.', wieder: '2026 im Browser.', berlin: ['Berlin, begehbar', 'im Browser.'], karte: 'Kartendaten © OpenStreetMap-Mitwirkende, ODbL',
    selbe: 'Derselbe Mond. Derselbe Satz.', spaeter: '20 Jahre später.', jahre: ['Mehr als', '25 Jahre.'], halb: 'Halb voll.', zu: 'Zunehmend', seit: 'seit 2001.', neu: 'Neue Website 2027',
  },
  en: {
    dunkel: 'Every moon starts out dark.', ort: 'September 2000', erste: 'The first websites.', ld: '2001: loona! designs.',
    zitat: ['Over time,', 'designing turned', 'into developing.'], zitatQ: 'loona-designs.de, 2006 (translated)', rolle: 'Web engineer from Berlin.',
    mottoQ: 'Header of loona-designs.de', beruf: ['In 2007 it becomes', 'a profession.'], goldK: ['Best of Swiss Web 2017', 'Category Mobile Web', 'MySwitzerland.com mobile, with PIXELTEX'],
    licht: 'Light is for passing on.', lichtK: 'Qualified trainer for developers since 2019', voll: 'More than 300 full moons later.',
    labor: ['Experiments in progress.', 'Watching allowed.'], flash: '2003 in Flash.', wieder: '2026 in the browser.', berlin: ['Berlin, walkable', 'in the browser.'], karte: 'Map data © OpenStreetMap contributors, ODbL',
    selbe: 'Same moon. Same words.', spaeter: '20 years later.', jahre: ['More than', '25 years.'], halb: 'Half full.', zu: 'Waxing', seit: 'since 2001.', neu: 'New website 2027',
  },
}[LANG];

/* ---------- Helfer ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = (x) => 1 - (1 - x) ** 3, eIn = (x) => x ** 3, eIO = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), sanft = (x) => x * x * (3 - 2 * x);
function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return (x) => { x = clamp(x); let t = x; for (let i = 0; i < 8; i++) { const f = ((ax * t + bx) * t + cx) * t - x, d = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(d) < 1e-6) break; t -= f / d; } t = clamp(t); return ((ay * t + by) * t + cy) * t; };
}
const E_REVEAL = bez(0.2, 0.8, 0.2, 1);
const rnd = (n) => { const s = Math.sin(n * 127.1 + 0.3) * 43758.5453; return s - Math.floor(s); };
const lage = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
const malIn = (ctx, fn) => { const k = g; g = ctx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); fn(); g.restore(); g = k; };
const LA = lage(), LB = lage(), LM = lage(), B1 = lage(480, 270), B2 = lage(480, 270), B3 = lage(240, 135);

/* ---------- Schrift ---------- */
const schrift = (size, weight = 700, fam = MAN, ital = false) => { g.font = `${ital ? 'italic ' : ''}${weight} ${size}px ${fam}`; };
function breite(s, size, o = {}) { g.save(); schrift(size, o.w ?? 700, o.fam ?? MAN, o.ital); g.letterSpacing = (o.ls ?? -0.03) * size + 'px'; const b = g.measureText(s).width; g.restore(); return b; }
/* Satz: Wörter kommen gestaffelt aus der Unschärfe, stehen, gehen gemeinsam. t0 = Beginn, t1 = weg (null = bleibt). */
function satz(s, x, y, size, t, t0, t1, o = {}) {
  if (t < t0 || (t1 != null && t > t1)) return;
  const ls = o.ls ?? (o.fam === MONO ? 0.02 : o.ital ? -0.01 : -0.035), w = o.w ?? (o.ital ? 400 : 700), fam = o.fam ?? (o.ital ? SER : MAN), aus = t1 == null ? 0 : sanft(seg(t, t1 - 0.34, t1));
  g.save(); schrift(size, w, fam, o.ital); g.letterSpacing = ls * size + 'px'; g.textBaseline = 'alphabetic'; g.fillStyle = o.farbe ?? CREME;
  const wo = s.split(' '), sp = g.measureText(' ').width, bs = wo.map((v) => g.measureText(v).width), ges = bs.reduce((a, b) => a + b, 0) + sp * (wo.length - 1);
  let cx = o.align === 'center' ? x - ges / 2 : o.align === 'right' ? x - ges : x;
  if (o.schatten) { g.shadowColor = `rgba(0,0,0,${o.schatten})`; g.shadowBlur = 34; }
  wo.forEach((v, i) => {
    const p = seg(t, t0 + i * (o.st ?? 0.06), t0 + i * (o.st ?? 0.06) + (o.d ?? 0.6)), a = eOut(p) * (1 - aus) * (o.a ?? 1);
    if (a > 0.004) { g.globalAlpha = a; const bl = (1 - eOut(p)) * size * 0.11 + aus * size * 0.05; g.filter = bl > 0.35 ? `blur(${bl.toFixed(1)}px)` : 'none'; g.fillText(v, cx, y + (1 - eOut(p)) * size * 0.2 - aus * size * 0.07); }
    cx += bs[i] + sp;
  });
  g.restore();
}
const marke = (s, x, y, t, t0, t1, o = {}) => satz(s, x, y, o.size ?? 35, t, t0, t1, { fam: MONO, w: 500, farbe: 'rgba(246,241,232,.74)', st: 0.022, d: 0.5, ...o });

/* ---------- Himmel und Mond ---------- */
const mond = new Mond(W, H); let NEBEL = null;
/* Die Nachtfarben haben alle denselben Rotanteil gegenüber der Helligkeit (Cr = 125): Im 8-Bit-Video ist eine Stufe davon im Dunkeln fast
   zwei Farbwerte groß — wechselt sie im Verlauf, entsteht ein lila Ring. So bleibt der Verlauf ruhig. */
function nacht(hell = 1) {
  g.fillStyle = '#00060C'; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W * 0.62, H * 0.42, 60, W * 0.62, H * 0.42, 1500); v.addColorStop(0, `rgba(20,24,58,${0.62 * hell})`); v.addColorStop(0.5, `rgba(11,16,38,${0.5 * hell})`); v.addColorStop(1, 'rgba(0,6,12,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
/* Mond (und Sterne) zeichnen, dazu der Lichthof, den eine Kamera sähe */
function himmel(monde, sterne, hof = 0.5, art = 'lighter') {
  mond.clear(); if (sterne) mond.sterne(sterne); for (const m of monde) if (m && m.r > 0.5) mond.mond(m);
  g.drawImage(mond.cv, 0, 0);
  if (hof > 0) {
    malIn(B1, () => g.drawImage(mond.cv, 0, 0, 480, 270)); malIn(B2, () => { g.filter = 'blur(7px)'; g.drawImage(B1.canvas, 0, 0); }); malIn(B3, () => { g.filter = 'blur(15px)'; g.drawImage(B1.canvas, 0, 0, 240, 135); });
    g.save(); g.globalCompositeOperation = art; g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.34 * hof; g.drawImage(B2.canvas, 0, 0, W, H); g.globalAlpha = 0.5 * hof; g.drawImage(B3.canvas, 0, 0, W, H); g.restore();
  }
}
/* Blende in der Form der Lichtgrenze: B liegt rechts der wandernden Halbellipse, k = 0…1 */
function grenze(k, R = 1220) { const c = Math.cos(k * Math.PI); return (y) => W / 2 + R * c * Math.sqrt(Math.max(0, 1 - ((y - H / 2) / R) ** 2)); }
function wische(fnB, k, weich = 46) {
  if (k <= 0) return; if (k >= 1) { fnB(); return; }
  const f = grenze(k); malIn(LB, fnB);
  malIn(LM, () => { g.filter = `blur(${weich}px)`; g.beginPath(); g.moveTo(W + 400, -300); g.lineTo(f(-300), -300); for (let y = -300; y <= H + 300; y += 30) g.lineTo(f(y), y); g.lineTo(W + 400, H + 300); g.closePath(); g.fillStyle = '#fff'; g.fill(); });
  LB.save(); LB.globalCompositeOperation = 'destination-in'; LB.drawImage(LM.canvas, 0, 0); LB.restore();
  g.save(); g.globalAlpha = 1; g.drawImage(LB.canvas, 0, 0); g.restore();
}
const BLENDE = (t, a, d) => sanft(seg(t, a, a + d));

/* ---------- Bilder und Clips ---------- */
const BILD = {}, CLIP = new Map();
const hole = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Bild fehlt: ' + src)); i.src = src; });
const CLIPS = { cft: 90, co: 105, sf: 196, [`site-${LANG}`]: 150 };
const clipBild = (n, i) => `bilder/${n}/${String(clamp(Math.floor(i), 0, CLIPS[n] - 1)).padStart(4, '0')}.jpg`;
const BRAUCHT = []; // Bilder, die der aktuelle Zeitpunkt braucht (erst sammeln, dann laden, dann malen)
function clip(n, i, o = {}) {
  const s = clipBild(n, i); if (!CLIP.has(s)) { BRAUCHT.push(s); return; } const im = CLIP.get(s), z = o.zoom ?? 1, w = W * z, h = H * z;
  g.drawImage(im, (W - w) * (o.px ?? 0.5), (H - h) * (o.py ?? 0.5), w, h);
}

/* ---------- Marke ---------- */
const ZP = { l: new Path2D('M8 12A1 1 0 0 1 9 11L15 11A1 1 0 0 1 16 12L16 27L19 27L22 35L9 35A1 1 0 0 1 8 34Z'), mond: new Path2D('M21 12A1 1 0 0 1 22 11H24A12 12 0 0 1 24 35L21 27Z') };
/* Zeichen nach Brand-Handbuch: h = Höhe der Kontur, Mitte bei (cx, cy); lx/la = Lage und Deckkraft des L (Reveal) */
function zeichen(cx, cy, h, o = {}) {
  const s = h / 24; g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-22, -23); g.fillStyle = ORANGE;
  if ((o.la ?? 1) > 0) { g.save(); g.globalAlpha *= o.la ?? 1; g.translate(o.lx ?? 0, 0); g.fill(ZP.l); g.restore(); }
  g.globalAlpha *= o.ma ?? 1; g.fill(ZP.mond); g.restore();
}
function wortmarke(x, y, size, p, farbe = CREME) {
  const ls = -0.035 * size; g.save(); g.fillStyle = farbe; g.textBaseline = 'alphabetic'; g.letterSpacing = ls + 'px'; schrift(size, 800); const w1 = g.measureText('loona!').width; schrift(size, 500); const w2 = g.measureText('designs').width, sp = size * 0.26;
  if (p > 0) { g.beginPath(); g.rect(x - 6, y - size * 1.1, (w1 + sp + w2 + 14) * E_REVEAL(p), size * 1.5); g.clip(); schrift(size, 800); g.fillText('loona!', x, y); schrift(size, 500); g.fillText('designs', x + w1 + sp, y); }
  g.restore(); return w1 + sp + w2;
}
/* Das Logo von 2006, nach dem Original vermessen (Auftaktseite: Rand r 49,5, weiße Scheibe 43,8, schwarze Kugel 33,7 um (7, −8) versetzt) */
function logo06(cx, cy, R, a, o = {}) {
  if (a <= 0) return;
  if (a < 1) { malIn(LA, () => logo06(cx, cy, R, 1, o)); g.save(); g.globalAlpha *= a; g.drawImage(LA.canvas, 0, 0); g.restore(); return; } // als Ganzes überblenden, sonst scheinen die Scheiben einzeln durch
  g.save(); g.translate(cx, cy);
  if ((o.schein ?? 1) > 0) { const q = g.createRadialGradient(0, 0, R * 0.96, 0, 0, R * 1.62); q.addColorStop(0, 'rgba(178,220,255,.98)'); q.addColorStop(0.16, 'rgba(74,163,240,.92)'); q.addColorStop(0.45, 'rgba(14,78,140,.6)'); q.addColorStop(1, 'rgba(4,20,44,0)'); g.save(); g.globalAlpha *= o.schein ?? 1; g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * 1.62, 0, 7); g.fill(); g.restore(); }
  if ((o.ring ?? 0) > 0) { g.save(); g.globalAlpha *= o.ring; const q = g.createRadialGradient(0, 0, R * 0.98, 0, 0, R * 1.24); q.addColorStop(0, '#1E9BFF'); q.addColorStop(0.45, '#8CCBFF'); q.addColorStop(1, 'rgba(232,240,248,.0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * 1.24, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  if ((o.scheibe ?? 1) > 0) {
    g.save(); g.globalAlpha *= o.scheibe ?? 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R * 0.885, 0, 7); g.fill();
    const kx = R * 0.1414, ky = -R * 0.1616, kr = R * 0.681; g.fillStyle = '#000'; g.beginPath(); g.arc(kx, ky, kr, 0, 7); g.fill();
    g.beginPath(); g.arc(kx, ky, kr, 0, 7); g.clip(); const q = g.createLinearGradient(0, ky - kr, 0, ky + kr * 0.1); q.addColorStop(0, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(kx, ky - kr * 0.55, kr * 0.95, kr * 0.62, 0, 0, 7); g.fill(); g.restore();
  }
  g.restore();
}
/* Seite von 2006 so zeichnen, dass der Seitenpunkt (sx, sy) bei (x, y) liegt; S = Pixel je Seitenpixel (Vorlagen sind dreifach) */
function seite(im, sx, sy, x, y, S) { g.drawImage(im, x - sx * S, y - sy * S, (im.width / 3) * S, (im.height / 3) * S); }
function zeiger(x, y, klick = 0) {
  g.save(); g.translate(x, y); g.scale(2.7 - klick * 0.3, 2.7 - klick * 0.3); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 5;
  const p = new Path2D('M0 0V16.2L3.8 12.6L6.3 18.4L8.8 17.3L6.3 11.7H11.5Z'); g.fillStyle = '#fff'; g.fill(p); g.shadowColor = 'transparent'; g.lineWidth = 1.05; g.strokeStyle = '#000'; g.stroke(p); g.restore();
}

/* ================= Szenen ================= */
const HIM = (t) => ({ ra: 69 + t * 0.12, dec: 5, lim: 5.0, px: 1.25, zoom: 1.6 });

/* 0–12,0 Dunkel: Neumond, die Sichel geht auf, wird zum Logo von 2006 */
function dunkel(t) {
  nacht(seg(t, 0, 4)); const f = eIO(seg(t, 8.5, 11.0)), x = lerp(1690 - t * 7, 960, f), y = lerp(650 - t * 5, 540, f), r = lerp(640 - t * 5, 265.5, f);
  const ph = t < 5.9 ? 0.012 : lerp(lerp(0.03, 0.105, sanft(seg(t, 5.9, 8.4))), 0.322, eIO(seg(t, 8.2, 11.0)));
  himmel([{ x, y, r, phase: ph, tilt: 229, erd: 0.085 * sanft(seg(t, 1.0, 4.2)), exp: 1.15 * sanft(seg(t, 5.7, 6.5)), lon: -6 + t * 0.35, lat: 3 }], { ...HIM(t), a: 0.95 * sanft(seg(t, 0.2, 2.6)) }, 0.8);
  satz(T.dunkel, 140, 575, 88, t, 2.0, 5.7); marke(T.ort, 144, 492, t, 5.8, 9.0); satz(T.erste, 140, 586, 88, t, 5.88, 9.0);
  logo06(960, 540, 300, sanft(seg(t, 10.7, 11.5)), { schein: sanft(seg(t, 10.5, 11.5)) });
  satz(T.ld, 960, 985, 62, t, 9.6, 12.0, { align: 'center', w: 600 });
}
/* 12,0–14,6 Die Kamera fährt zurück: Der Mond ist das Logo auf der Auftaktseite */
function auftakt(t) {
  if (t < 12.75) dunkel(Math.min(t, 11.99));
  const f = eIO(seg(t, 12.05, 13.75)), S = lerp(300 / 49.5, 3, f), x = lerp(960, 429, f), y = lerp(540, 401, f), flut = seg(t, 12.0, 12.7);
  g.save();
  if (flut < 1) { malIn(LB, () => { g.fillStyle = '#FCFCFC'; g.fillRect(0, 0, W, H); seite(BILD.auftakt, 401, 408.7, x, y, S); }); malIn(LM, () => { g.filter = 'blur(26px)'; g.fillStyle = '#fff'; g.beginPath(); g.arc(960, 540, 300 + eIn(flut) * 1250, 0, 7); g.fill(); }); LB.save(); LB.globalCompositeOperation = 'destination-in'; LB.drawImage(LM.canvas, 0, 0); LB.restore(); g.drawImage(LB.canvas, 0, 0); }
  else { g.fillStyle = '#FCFCFC'; g.fillRect(0, 0, W, H); seite(BILD.auftakt, 401, 408.7, x, y, S); }
  g.restore(); logo06(x, y, 49.5 * S, 1 - sanft(seg(t, 13.15, 13.75)), { schein: 1 - sanft(seg(t, 12.0, 12.35)), ring: sanft(seg(t, 12.05, 12.5)) });
  const zx = 429 + (577 - 401) * 3, zy = 401 + (545 - 408.7) * 3, m = eIO(seg(t, 13.35, 14.3)); if (t > 13.3) zeiger(lerp(1520, zx, m), lerp(1130, zy, m), seg(t, 14.46, 14.52) * (1 - seg(t, 14.56, 14.64)));
}
/* 14,6–17,8 Startseite von 2006: Fahrt auf den Satz */
const SATZ06 = { x0: 398, x1: 549, y: 118 };
function start06(t) {
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const f = eIO(seg(t, 14.75, 16.5)), S = lerp(2.05, 3.3, f), px = lerp(569, 470, f), py = lerp(262, 190, f), X = (sx) => 960 + (sx - px) * S, Y = (sy) => 540 + (sy - py) * S;
  /* Seitenaufbau von oben nach unten, wie damals */
  const lad = Math.ceil(seg(t, 14.6, 14.95) * 9) / 9; g.save(); g.beginPath(); g.rect(0, 0, W, H * lad); g.clip(); seite(BILD.start, px, py, 960, 540, S); g.restore();
  const m = eOut(seg(t, 16.05, 16.65)); if (m > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#FFC48A'; g.fillRect(X(SATZ06.x0) - 6, Y(SATZ06.y) - 10.5 * S, (SATZ06.x1 - SATZ06.x0) * S * m + 12 * m, 20 * S); g.restore(); }
  const z = eIO(seg(t, 16.85, 17.6)); if (t > 16.8) zeiger(lerp(1500, X(684), z), lerp(1130, Y(49), z), seg(t, 17.66, 17.71) * (1 - seg(t, 17.75, 17.82)));
}
/* 17,8–24 „über mich“ von 2006: der Satz, dann groß; das kleine Porträt wächst */
const PORT = { x: 249, y: 97, w: 160, h: 239 };
function portrait06(x, y, w, h, a = 1) { g.save(); g.globalAlpha *= a; g.drawImage(BILD.p06, x, y, w, h); g.restore(); }
function ueber06(t) {
  const S = 2.6 + 0.12 * seg(t, 17.8, 20.4), X = (sx) => 960 + (sx - 600) * S, Y = (sy) => 540 + (sy - 212) * S, weg = sanft(seg(t, 19.85, 20.55));
  nacht(weg); if (weg > 0) himmel([], { ...HIM(t), a: 0.8 * weg }, 0);
  if (weg < 1) {
    malIn(LA, () => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const lad = Math.ceil(seg(t, 17.8, 18.05) * 7) / 7; g.save(); g.beginPath(); g.rect(0, 0, W, H * lad); g.clip(); seite(BILD.ueber, 600, 212, 960, 540, S); g.restore();
      const m1 = eOut(seg(t, 18.45, 19.1)), m2 = eOut(seg(t, 18.95, 19.35)); g.globalCompositeOperation = 'lighten'; g.fillStyle = '#C85A08'; if (m1 > 0) g.fillRect(X(536), Y(219.5) - 10 * S, (828 - 536) * S * m1, 20 * S); if (m2 > 0) g.fillRect(X(406), Y(238.5) - 10 * S, (563 - 406) * S * m2, 20 * S);
    }); g.save(); g.globalAlpha = 1 - weg; g.drawImage(LA.canvas, 0, 0); g.restore();
  }
  const k = eIO(seg(t, 19.85, 21.45)); if (t > 19.75) portrait06(lerp(X(PORT.x), 0, k), lerp(Y(PORT.y), -40, k), lerp(PORT.w * S, 777, k), lerp(PORT.h * S, 1160, k), sanft(seg(t, 19.75, 20.05)));
  T.zitat.forEach((z, i) => satz(z, 860, 420 + i * 104, 100, t, 20.5 + i * 0.18, 24.05, { ital: true })); marke(T.zitatQ, 866, 712, t, 21.1, 24.05);
}
/* 24–30 Bjoern: halbes Gesicht, halber Mond. Auf Takt 10 wandert die Lichtgrenze über das Porträt: 2006 → 2009 */
function bjoern(t) {
  nacht(1); const p = eIO(seg(t, 24.0, 28.2)), w = seg(t, 26.75, 28.1);
  himmel([{ x: 1420, y: 420 - 6 * seg(t, 24, 30), r: 292, phase: lerp(0.2, 0.5, p), tilt: lerp(-24, -8, p), erd: 0.055, exp: 1.12 * sanft(seg(t, 23.9, 25.0)), lon: 2 + (t - 24) * 0.4, alpha: sanft(seg(t, 23.8, 24.6)) }], { ...HIM(t), a: 0.8 }, 0.75);
  /* Blende nur über dem Gesicht: Kreisbogen von rechts nach links */
  const xk = lerp(860, -240, sanft(w)), bogen = (g2) => { g2.beginPath(); g2.moveTo(xk + 0, -60); g2.quadraticCurveTo(xk + 150 * Math.cos(w * Math.PI), 540, xk, 1140); };
  if (w < 1) { malIn(LA, () => { portrait06(0, -40 - 6 * seg(t, 24, 28), 777, 1160); if (w > 0) { g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(20px)'; bogen(g); g.lineTo(1200, 1140); g.lineTo(1200, -60); g.closePath(); g.fill(); } }); g.drawImage(LA.canvas, 0, 0); }
  if (w > 0) { malIn(LA, () => { const h = 1180, b = (h * 1040) / 1860; g.drawImage(BILD.p09, 0, -34 - 8 * seg(t, 26.8, 30), b, h); g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(20px)'; bogen(g); g.lineTo(-600, 1140); g.lineTo(-600, -60); g.closePath(); if (w < 1) g.fill(); }); g.drawImage(LA.canvas, 0, 0); }
  satz('Bjoern Sellnau.', 820, 850, 116, t, 24.3, 31, { w: 800 }); satz(T.rolle, 826, 930, 62, t, 24.65, 31, { ital: true, farbe: 'rgba(246,241,232,.92)' });
  marke('<img alt="ein bild von mir."> 2006', 828, 1010, t, 24.75, 27.35, { size: 32 }); marke('2009', 828, 1010, t, 27.4, 31, { size: 32 });
}
/* 30–36 Beruf: Flug an der Lichtgrenze entlang */
function beruf(t) {
  nacht(0.6); const k = seg(t, 29.4, 36.2); himmel([{ x: 1120 - 60 * k, y: 1330 - 300 * k, r: 1560, phase: 0.5 + 0.02 * k, tilt: 5, lon: -3 + 2 * k, lat: 0, erd: 0.03, exp: 1.12 }], { ...HIM(t), a: 0.7 }, 0.35);
  schleier(0.72); satz('the web. my passion', 140, 560, 116, t, 29.4, 33.2, { ital: true }); marke(T.mottoQ, 146, 640, t, 29.5, 33.2);
  T.beruf.forEach((z, i) => satz(z, 140, 520 + i * 118, 112, t, 33.24 + i * 0.14, 36.1));
}
const schleier = (a) => { const v = g.createLinearGradient(0, 0, 1250, 0); v.addColorStop(0, `rgba(0,6,12,${a})`); v.addColorStop(1, 'rgba(0,6,12,0)'); g.fillStyle = v; g.fillRect(0, 0, 1250, H); };
/* 36–42 Gold */
function gold(t) {
  nacht(0.8); const k = seg(t, 36, 42.4), auf = eOut(seg(t, 36, 36.7)); himmel([{ x: 1390, y: 540, r: 400 + 26 * (1 - auf) + 12 * k, phase: lerp(0.52, 0.66, sanft(k)), tilt: lerp(18, 2, k), gold: 1, exp: 0.8 + 0.7 * (1 - eOut(seg(t, 36, 37.1))), erd: 0.04, lon: 8 - 14 * k, lat: 2 }], { ...HIM(t), a: 0.75 }, 0.7, 'screen');
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) { const a0 = rnd(i) * 6.283, v = 40 + rnd(i + 50) * 210, s = seg(t, 36, 42), R = 410 + v * eOut(s) * (0.5 + rnd(i + 9)), x = 1390 + Math.cos(a0) * R, y = 540 + Math.sin(a0) * R * 0.98 - 22 * s, a = (1 - s) * (0.35 + 0.65 * Math.abs(Math.sin(t * (1.5 + rnd(i + 3) * 2) + i))) * seg(t, 36, 36.3); g.fillStyle = `rgba(255,${190 + rnd(i) * 50 | 0},${95 + rnd(i + 7) * 60 | 0},${(a * 0.85).toFixed(3)})`; g.beginPath(); g.arc(x, y, 1.2 + rnd(i + 21) * 2.2, 0, 7); g.fill(); }
  g.restore(); satz('Gold.', 130, 580, 268, t, 36.02, 42.6, { w: 800, d: 0.55, farbe: '#FFD98A' }); T.goldK.forEach((z, i) => marke(z, 146, 686 + i * 56, t, 36.5 + i * 0.2, 42.6, { farbe: `rgba(246,241,232,${i ? 0.8 : 0.96})` }));
}
/* 42–48 Licht: Der große Mond gibt an einen kleinen weiter */
function licht(t) {
  nacht(1); const an = seg(t, 44.85, 46.2), k = seg(t, 41.6, 48.2); himmel([{ x: 640 + 20 * k, y: 430, r: 270, phase: lerp(0.46, 0.5, k), tilt: -6, erd: 0.05, exp: 1.1, lon: 4 * k }, { x: 1500 - 14 * k, y: 372, r: 108, phase: lerp(0.02, 0.5, eIO(an)), tilt: -6, erd: 0.07, exp: 1.12 * sanft(seg(an, 0, 0.3)), lon: 20, lat: -8 }], { ...HIM(t), a: 0.8 }, 0.8);
  const p = seg(t, 43.75, 44.95); if (p > 0 && p < 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const q = clamp(sanft(p) - i * 0.012), x = lerp(915, 1500, q), y = lerp(400, 372, q) - Math.sin(q * Math.PI) * 120, a = (1 - i / 26) * Math.sin(p * Math.PI), r = 34 - i; const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(255,246,226,${(0.5 * a).toFixed(3)})`); v.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  satz(T.licht, 960, 865, 104, t, 41.1, 47.95, { align: 'center' }); marke(T.lichtK, 960, 946, t, 42.3, 47.95, { align: 'center' });
}
/* 48–54 Über 300 Vollmonde: 26 Spalten (2001–2026) zu je 12 */
let WAND = null; const SP = 26, ZE = 12, ZELLE = 65;
function wand(t) {
  g.fillStyle = '#00060C'; g.fillRect(0, 0, W, H); const n = SP * ZE, voll = eIn(seg(t, 48.1, 51.9)) * 0.72 + seg(t, 48.1, 51.9) * 0.28, z = lerp(3.1, 1, eIO(seg(t, 48.0, 51.6))), rein = seg(t, 52.3, 53.8), gx = (W - SP * ZELLE) / 2 + ZELLE / 2, gy = 70 + ZELLE / 2;
  const sx = lerp(gx + 4.2 * ZELLE, 960, eIO(seg(t, 48.0, 51.6))), sy = lerp(gy + 2.2 * ZELLE, 540, eIO(seg(t, 48.0, 51.6))), lx = gx + (SP - 1) * ZELLE, ly = gy + (ZE - 1) * ZELLE, Z = z * 27 ** rein ** 1.6;
  /* Flug in den letzten Mond: Er gleitet in die Bildmitte, während die Kamera gleichmäßig schneller wird (ohne Ruck) */
  const q = eIO(seg(t, 52.3, 53.6)), cx = rein > 0 ? lx - (lerp(lx, 960, q) - 960) / Z : sx, cy = rein > 0 ? ly - (lerp(ly, 540, q) - 540) / Z : sy;
  g.save(); g.translate(960, 540); g.scale(Z, Z); g.translate(-cx, -cy); g.imageSmoothingQuality = 'high';
  for (let i = 0; i < n; i++) {
    const c = Math.floor(i / ZE), r = i % ZE, x = gx + c * ZELLE, y = gy + r * ZELLE, px = (x - cx) * Z + 960, py = (y - cy) * Z + 540; if (px < -90 * Z || px > W + 90 * Z || py < -90 * Z || py > H + 90 * Z) continue;
    const an = seg(voll * (n + 14) - i, 0, 14), s = Math.min(WAND.length - 1, Math.floor(an * WAND.length)); const d = 54, W0 = i === n - 1 ? BILD.wandGross ?? WAND[s] : WAND[s]; g.drawImage(an >= 1 && i === n - 1 ? W0 : WAND[s], x - d / 2, y - d / 2, d, d);
  }
  g.restore(); const jahr = 2001 + Math.min(25, Math.floor(voll * 26)), a = 1 - seg(t, 52.45, 52.95);
  const v = g.createLinearGradient(0, 780, 0, H); v.addColorStop(0, 'rgba(0,6,12,0)'); v.addColorStop(0.42, `rgba(0,6,12,${0.92 * a})`); v.addColorStop(1, `rgba(0,6,12,${0.98 * a})`); g.fillStyle = v; g.fillRect(0, 780, W, 300);
  satz(T.voll, 960, 1000, 92, t, 48.85, 52.9, { align: 'center' }); if (a > 0) { g.save(); g.globalAlpha = a * seg(t, 48.1, 48.5); schrift(36, 500, MONO); g.letterSpacing = '1px'; g.fillStyle = 'rgba(246,241,232,.86)'; g.textAlign = 'right'; g.fillText(String(jahr), W - 116, 996); g.restore(); }
  const s = seg(t, 53.62, 53.8); if (s > 0) { g.fillStyle = `rgba(0,0,0,${s})`; g.fillRect(0, 0, W, H); }
}
/* 54–69 Labor */
const fuss = (a = 0.8, h = 470) => { const v = g.createLinearGradient(0, H - h, 0, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = v; g.fillRect(0, H - h, W, h); };
function corefall(t) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); clip('cft', (t - 54) * FPS, { zoom: 1.0 + 0.055 * seg(t, 54, 57.4) }); }
function tournament(t) {
  const S = 3.1 + 0.16 * seg(t, 56.6, 60.4), y = 414; g.fillStyle = '#A6A9B0'; g.fillRect(0, 0, W, H); seite(BILD.start, 571, 716, 960, y, S); fuss(0.95, 560);
  /* Über dem Banner abdecken: Dort steht im alten Bildschirmfoto der Reiter eines Werbeblockers */
  g.fillStyle = '#060608'; g.fillRect(0, 0, W, y - (716 - 646.6) * S);
  satz(T.flash, 116, 965, 112, t, 56.3, 60.7, { schatten: 0.6 });
}
function covert(t) { clip('co', (t - 59.7) * FPS); fuss(); marke('Covert Operations', 120, 846, t, 59.4, 63.8, { farbe: CREME, size: 38 }); satz(T.wieder, 116, 965, 112, t, 59.3, 63.8, { schatten: 0.6 }); }
function spreefall(t) {
  clip('sf', (t - 62.6) * FPS, { zoom: 1.24, py: 0.1 }); fuss(0.88, 560); marke('SPREE|FALL', 120, 768, t, 62.4, 66.05, { farbe: CREME, size: 38 });
  T.berlin.forEach((z, i) => satz(z, 116, 878 + i * 110, 106, t, 62.35 + i * 0.1, 66.05, { schatten: 0.55 })); T.labor.forEach((z, i) => satz(z, 116, 878 + i * 110, 106, t, 66.1 + i * 0.18, 69.4, { schatten: 0.55 }));
  marke(T.karte, 1804, 1000, t, 62.4, 69.4, { size: 22, align: 'right' });  /* gleiche Angabe wie im Fotomodus des Spiels */
}
/* 69–78 Derselbe Satz: Die Kamera fährt zurück wie 2006 — dieselbe Kugel, dieselbe Zeile */
const ORB = { x: 1285.66, y: 377.94, r: 114.83 };
function neueSeite(t) {
  const f = eIO(seg(t, 69.05, 70.95)), S = lerp(265.5 / ORB.r, 1, f), x = lerp(960, ORB.x, f), y = lerp(540, ORB.y, f), im = BILD.siteGross; g.fillStyle = '#020309'; g.fillRect(0, 0, W, H);
  if (t < 71.2) g.drawImage(im, x - ORB.x * S, y - ORB.y * S, W * S, H * S); const a = seg(t, 70.95, 71.2); if (a > 0) { g.save(); g.globalAlpha = a; clip(`site-${LANG}`, (t - 70.95) * FPS); g.restore(); }
}
function fenster(x, y, w, h, fn) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 70; g.shadowOffsetY = 26; g.fillStyle = '#000'; g.beginPath(); g.roundRect(x, y, w, h, 16); g.fill(); g.restore(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 16); g.clip(); g.translate(x, y); fn(w, h); g.restore();
  g.save(); g.strokeStyle = 'rgba(246,241,232,.2)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y, w, h, 16); g.stroke(); g.restore();
}
function selbe(t) {
  if (t < 71.7) { neueSeite(t); return; }
  const k = eIO(seg(t, 71.7, 72.75)), aus = sanft(seg(t, 77.35, 77.95)); nacht(1); himmel([], { ...HIM(t), a: 0.7 * k * (1 - aus) }, 0); g.save(); g.globalAlpha = 1 - aus;
  const w1 = 846, h1 = 560, y1 = 178, z = 1 + 0.025 * seg(t, 73, 78);
  /* links die Auftaktseite von 2006 */
  const lx = lerp(-900, 96, k); fenster(lx, y1, w1, h1, (w, h) => { g.fillStyle = '#FCFCFC'; g.fillRect(0, 0, w, h); const S = 1.62 * z; g.drawImage(BILD.auftakt, w / 2 - 582 * S, h / 2 - 446 * S, (BILD.auftakt.width / 3) * S, (BILD.auftakt.height / 3) * S); });
  /* rechts die neue Startseite, sie schrumpft aus dem Vollbild */
  const X = lerp(0, 978, k), Y = lerp(0, y1, k), Wf = lerp(W, w1, k), Hf = lerp(H, h1, k);
  fenster(X, Y, Wf, Hf, (w, h) => { const s = lerp(1, 0.712 * z, k), ox = lerp(0, 326, k), oy = lerp(0, 34, k); g.save(); g.scale(s, s); g.translate(-ox, -oy); clip(`site-${LANG}`, (t - 70.95) * FPS < 148 ? (t - 70.95) * FPS : 296 - Math.min(296, (t - 70.95) * FPS)); g.restore(); });
  g.restore();
  marke('2006', 100, 146, t, 72.45, 77.7, { size: 33, farbe: CREME }); marke('2026', 982, 146, t, 72.45, 77.7, { size: 33, farbe: CREME });
  satz(T.selbe, 960, 905, 98, t, 72.35, 75.35, { align: 'center' }); satz(T.spaeter, 960, 905, 98, t, 75.4, 77.95, { align: 'center' });
}
/* 78–87 Halb voll → der Mond nimmt zu, bis seine Lichtgrenze die Fuge des Zeichens ist */
const Z0 = { cx: 960, cy: 400, h: 400 }; // Zeichen beim Einrasten
function halb(t) {
  nacht(1 - 0.25 * seg(t, 85.5, 87)); const f = eIO(seg(t, 83.9, 85.9)), s = Z0.h / 24, r = lerp(392 - 6 * seg(t, 78, 84), Z0.h / 2, f), x = lerp(1404, Z0.cx + 2 * s, f), y = lerp(520, Z0.cy, f), or = sanft(seg(t, 86.0, 86.85));
  himmel([{ x, y, r, phase: lerp(0.5, 0.58, sanft(seg(t, 85.2, 86.8))), tilt: 0, erd: 0.05 * (1 - or), exp: lerp(1.12, 2.3, or) * sanft(seg(t, 77.9, 78.9)), lon: -4 + (t - 78) * 0.42 * (1 - f * 0.4), lat: 1, tint: [1, lerp(0.985, 0.36, or), lerp(0.95, 0.045, or)], kontrast: lerp(1.7, 0.12, or), rel: lerp(1, 0.12, or) }], { ...HIM(t), a: 0.85 * (1 - 0.65 * seg(t, 85.5, 87)) * seg(t, 77.8, 78.8) }, lerp(0.7, 0.15, or));
  T.jahre.forEach((z, i) => satz(z, 140, 500 + i * 166, 158, t, 78.1 + i * 0.16, 81.2, { w: 800 })); satz(T.halb, 140, 590, 190, t, 81.25, 84.35, { w: 800 });
}
/* Die Zeile unter dem Zeichen: „Zunehmend“ kommt mit dem wachsenden Mond, „seit 2001.“ mit dem Zeichen */
function zeile(t, y) {
  const size = 104, ls = -0.035 * size; g.save(); schrift(size, 700); g.letterSpacing = ls + 'px'; const a = g.measureText(T.zu).width, sp = g.measureText(' ').width, b = g.measureText(T.seit).width; g.restore(); const x = 960 - (a + sp + b) / 2;
  satz(T.zu, x, y, size, t, 85.15, null, { d: 0.9 }); satz(T.seit, x + a + sp, y, size, t, 87.35, null, { d: 0.8 });
}
/* 87–96 Zeichen: Der Mond ist da, das L kommt (Reveal), dann Lockup, Name und Adresse. Keine Effekte auf dem Zeichen. */
function schluss(t) {
  nacht(0.75); himmel([], { ...HIM(t), a: 0.3 * (1 - 0.4 * seg(t, 87, 90)) }, 0);
  const l = E_REVEAL(seg(t, 87.0, 88.2)), k = eIO(seg(t, 89.0, 90.2)), m = 168, size = 0.9275 * m, gap = 0.46 * m, mw = (m * 28) / 24, ww = wortmarke(0, 0, size, 0), ges = mw + gap + ww, x0 = 960 - ges / 2, h = lerp(Z0.h, m, k), cx = lerp(Z0.cx, x0 + mw / 2, k), cy = lerp(Z0.cy, 366, k);
  zeichen(cx, cy, h, { lx: -14 * (1 - l), la: l }); if (t > 89.75) wortmarke(x0 + mw + gap, 366 + size * 0.345, size, seg(t, 89.75, 90.8));
  satz('Bjoern Sellnau', 960, 838, 58, t, 91.0, null, { align: 'center', w: 600 }); marke(`loona-designs.de  ·  ${T.neu}`, 960, 912, t, 91.3, null, { align: 'center', size: 35, farbe: 'rgba(246,241,232,.9)' });
}

/* Titelbild: halbes Gesicht von 2006, halber Mond, Zeile und Lockup (kein Teil des Films) */
function plakat() {
  nacht(1); himmel([{ x: 1392, y: 384, r: 318, phase: 0.5, tilt: -8, erd: 0.055, exp: 1.12, lon: 3 }], { ...HIM(26), a: 0.85 }, 0.8); portrait06(0, -46, 777, 1160);
  const zeile = `${T.zu} ${T.seit}`; g.save(); schrift(100, 800, MAN); g.letterSpacing = '-3.5px'; const zw = g.measureText(zeile).width; g.restore(); satz(zeile, 820, 858, Math.min(112, (98400 / zw)), 99, 0, null, { w: 800 }); const m = 62, size = 0.9275 * m, gap = 0.46 * m, mw = (m * 28) / 24, ww = wortmarke(0, 0, size, 0), x = 826; zeichen(x + mw / 2, 952, m); wortmarke(x + mw + gap, 952 + size * 0.345, size, 1);
  const lx = x + mw + gap + ww + 44; g.fillStyle = 'rgba(246,241,232,.4)'; g.fillRect(lx, 924, 2, 56); satz('Bjoern Sellnau', lx + 42, 952 + size * 0.345, size, 99, 0, null, { w: 600 });
}

/* ---------- Ablauf ---------- */
function szene(t) {
  if (t < 12.0) dunkel(t);
  else if (t < 14.6) auftakt(t);
  else if (t < 17.8) start06(t);
  else if (t < 23.95) ueber06(t);
  else if (t < 29.4) bjoern(t);
  else if (t < 30.6) { bjoern(t); wische(() => beruf(t), BLENDE(t, 29.4, 1.2)); }
  else if (t < 36.0) beruf(t);
  else if (t < 41.05) gold(t);
  else if (t < 42.1) { gold(t); wische(() => licht(t), BLENDE(t, 41.05, 1.05)); }
  else if (t < 48.0) licht(t);
  else if (t < 54.0) wand(t);
  else if (t < 56.6) corefall(t);
  else if (t < 57.3) { corefall(t); wische(() => tournament(t), BLENDE(t, 56.6, 0.7)); }
  else if (t < 59.6) tournament(t);
  else if (t < 60.3) { tournament(t); wische(() => covert(t), BLENDE(t, 59.6, 0.7)); }
  else if (t < 62.65) covert(t);
  else if (t < 63.35) { covert(t); wische(() => spreefall(t), BLENDE(t, 62.65, 0.7)); }
  else if (t < 69.0) spreefall(t);
  else if (t < 78.0) selbe(t);
  else if (t < 87.0) halb(t);
  else schluss(t);
  if (t >= 85) zeile(t, lerp(812, 636, eIO(seg(t, 89.0, 90.2))));
}
/* Korn (hält dunkle Verläufe frei von Stufen) und Randabdunklung */
let KORN = null;
function koernung(t) {
  const i = Math.floor(t * FPS), hell = (t > 12.7 && t < 19.85); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = hell ? 0.03 : 0.075; const ox = rnd(i) * 512, oy = rnd(i + 77) * 512; for (let x = -ox; x < W; x += 512) for (let y = -oy; y < H; y += 512) g.drawImage(KORN, x, y); g.restore();
  if (!hell && t < 86) { const v = g.createRadialGradient(960, 540, 700, 960, 540, 1180); [[0, 0], [0.35, 0.04], [0.7, 0.16], [1, 0.34]].forEach(([p, a]) => v.addColorStop(p, `rgba(0,5,10,${a})`)); g.fillStyle = v; g.fillRect(0, 0, W, H); }
}
function male(t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; szene(t); koernung(t);
  const b = seg(t, 0, 0.5), e = 1 - seg(t, 95.25, 95.95), a = Math.min(b, e); if (a < 1) { g.fillStyle = `rgba(0,0,0,${1 - a})`; g.fillRect(0, 0, W, H); } g.restore();
}
const FILM = {
  DUR, FPS, LANG,
  async bild(t) {
    BRAUCHT.length = 0; male(t);
    if (BRAUCHT.length) { await Promise.all([...new Set(BRAUCHT)].map(async (s) => CLIP.set(s, await hole(s)))); while (CLIP.size > 40) CLIP.delete(CLIP.keys().next().value); BRAUCHT.length = 0; male(t); }
    return t;
  },
  plakat() { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; plakat(); koernung(1); g.restore(); },
  bereit: (async () => {
    await Promise.all([mond.load('assets/'), document.fonts.load(`700 40px ${MAN}`), document.fonts.load(`400 italic 40px ${SER}`), document.fonts.load(`500 40px ${MONO}`), document.fonts.load(`800 40px ${MAN}`)]);
    const L = { auftakt: 'assets/2006-auftakt.jpg', start: 'assets/2006-start.jpg', ueber: 'assets/2006-ueber-mich.jpg', p06: 'assets/portrait-2006.png', p09: 'assets/portrait-2009.png', siteGross: `assets/neue-seite-${LANG}.jpg` };
    await Promise.all(Object.entries(L).map(async ([k, s]) => { BILD[k] = await hole(s); }));
    /* Kleine Monde für die Wand: 15 Phasen von neu bis voll */
    WAND = []; for (let i = 0; i < 15; i++) { const k = i / 14; mond.clear(); mond.mond({ x: 110, y: 110, r: 104, phase: 0.02 + 0.97 * k, tilt: 0, erd: 0.05, exp: 1.1 }); const c = lage(220, 220); c.drawImage(mond.cv, 0, 0, 220, 220, 0, 0, 220, 220); WAND.push(c.canvas); }
    mond.clear(); mond.mond({ x: 540, y: 540, r: 510, phase: 0.985, tilt: 0, erd: 0.05, exp: 1.1 }); const gr = lage(1080, 1080); gr.drawImage(mond.cv, 0, 0, 1080, 1080, 0, 0, 1080, 1080); BILD.wandGross = gr.canvas;
    const k = lage(512, 512), d = k.createImageData(512, 512); let s = 2001; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = 128 + ((s >>> 24) - 128) * 0.62; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } k.putImageData(d, 0, 0); KORN = k.canvas;
    return true;
  })(),
};
window.FILM = FILM;
FILM.bereit.then(() => { if (Q.has('t')) FILM.bild(+Q.get('t')); });
