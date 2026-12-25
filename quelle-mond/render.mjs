/* Trailer „Zunehmend seit 2001.“ rendern: Bilder aus dem Canvas (FILM.bild) in mehreren Browsern gleichzeitig, dann mit ffmpeg zu MP4.

   node render.mjs <de|en> [Ausgabeordner]          → ../trailer/loona-trailer-96s-zunehmend-<sprache>.mp4 (+ Titelbild)

   Umgebungsvariablen (optional):
     PLAYWRIGHT  Pfad des Playwright-Moduls (Standard: "playwright"), CHROMIUM Pfad zum Browser
     TEILE       gleichzeitige Browser (Standard 4) · CRF (18) · MAXRATE (6500k) · PRESET (slow)
     TMP_BILDER  Ordner für die Einzelbilder (Standard: Temp-Ordner; vorhandene Bilder werden weiterverwendet — nach einer
                 Änderung die betroffenen Bildnummern dort löschen, Bildnummer = Sekunde × 30)
     NUR_BILD=1  nur das Titelbild erneuern

   Die Musik liegt fertig in musik/zunehmend-seit-2001.flac (erzeugt mit musik/partitur.py). Lautheit −14 LUFS, wahre Spitze ≤ −1 dBTP.
   Die Aufnahmen liegen als MP4 in clips/ und werden beim ersten Lauf in Einzelbilder zerlegt (bilder/, nicht im Repo). */
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)); const [lang = 'de', outArg] = process.argv.slice(2);
if (!['de', 'en'].includes(lang)) { console.error('Aufruf: node render.mjs <de|en> [Ausgabeordner]'); process.exit(1); }
const OUT = path.resolve(outArg ?? path.join(ROOT, '..', 'trailer')), base = `loona-trailer-96s-zunehmend-${lang}`, mp4 = path.join(OUT, `${base}.mp4`); fs.mkdirSync(OUT, { recursive: true });
const TMP = path.resolve(process.env.TMP_BILDER ?? path.join(os.tmpdir(), base)); fs.mkdirSync(TMP, { recursive: true });
const TEILE = +(process.env.TEILE ?? 4), CRF = process.env.CRF ?? '18', MAXRATE = process.env.MAXRATE ?? '6500k', FPS = 30, WAV = path.join(ROOT, 'musik', 'zunehmend-seit-2001.flac');
const ff = (args, o = {}) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, ...o }); if (r.status !== 0) { console.error(r.stderr?.slice(-1500)); process.exit(1); } return r.stderr; };

/* Aufnahmen in Einzelbilder zerlegen */
for (const f of fs.readdirSync(path.join(ROOT, 'clips')).filter((f) => f.endsWith('.mp4'))) { const d = path.join(ROOT, 'bilder', f.slice(0, -4)); if (!fs.existsSync(d)) { fs.mkdirSync(d, { recursive: true }); ff(['-i', path.join(ROOT, 'clips', f), '-q:v', '2', '-start_number', '0', path.join(d, '%04d.jpg')]); console.log('Aufnahme zerlegt:', f); } }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); } }); }).listen(0, '127.0.0.1');
await new Promise((ok) => srv.once('listening', ok));
const pw = process.env.PLAYWRIGHT ?? 'playwright'; const { chromium } = await import(pw.startsWith('/') ? pathToFileURL(pw).href : pw).then((m) => m.default ?? m);
const seite = async () => { const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.fehler = []; p.on('pageerror', (e) => p.fehler.push(String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${lang}`); await p.evaluate(() => FILM.bereit); return { b, p }; };
const N = 96 * FPS, datei = (i) => path.join(TMP, `${String(i).padStart(5, '0')}.jpg`), t0 = Date.now(); let fertig = 0;
/* Szenen sind verschieden teuer: Arbeit in kleinen Blöcken verteilen (zusammenhängend, damit die Aufnahmen im Speicher bleiben) */
const BLOCK = 45, warte = []; if (!process.env.NUR_BILD) for (let i = 0; i < N; i += BLOCK) warte.push(i);
await Promise.all(Array.from({ length: TEILE }, async () => {
  const { b, p } = await seite();
  while (warte.length) {
    const a = warte.shift();
    for (let i = a; i < Math.min(N, a + BLOCK); i++) { fertig++; if (fs.existsSync(datei(i))) continue; const d = await p.evaluate(async (t) => { await FILM.bild(t); return document.getElementById('c').toDataURL('image/jpeg', 0.96).slice(23); }, i / FPS); fs.writeFileSync(datei(i) + '.t', Buffer.from(d, 'base64')); fs.renameSync(datei(i) + '.t', datei(i)); }
    if (p.fehler.length) { console.error('Fehler in der Seite:', p.fehler.slice(0, 3)); process.exit(1); } console.log(`  ${base}: ${fertig}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  await b.close();
}));

/* Titelbild */
{ const { b, p } = await seite(); const d = await p.evaluate(() => { FILM.plakat(); return document.getElementById('c').toDataURL('image/jpeg', 0.92).slice(23); }); if (p.fehler.length) { console.error('Fehler in der Seite:', p.fehler.slice(0, 3)); process.exit(1); } fs.writeFileSync(path.join(OUT, `${base}-cover.jpg`), Buffer.from(d, 'base64')); await b.close(); }
srv.close(); if (process.env.NUR_BILD) process.exit(0);

/* Ton und Bild getrennt kodieren und erst zum Schluss zusammenlegen: So kostet ein Pegelversuch Sekunden statt eines ganzen Durchlaufs.
   Ton: auf −14 LUFS bringen, Begrenzer mit vierfacher Abtastung, Spitze nach der Kodierung nachmessen */
const messe = (f, af = '') => { const e = ff(['-i', f, '-map', '0:a', '-af', `${af}ebur128=peak=true`, '-f', 'null', '-']); const z = (re) => parseFloat(e.match(re)?.pop()?.match(/-?[\d.]+/)?.[0]); return [z(/I:\s+(-?[\d.]+) LUFS/g), z(/Peak:\s+(-?[\d.]+) dBFS/g)]; };
const tonDatei = path.join(TMP, 'ton.m4a'), bildDatei = path.join(TMP, 'bild.mp4');
const ton = () => {
  let lim = 0.76, gain = -14 - messe(WAV)[0]; const kette = () => `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${lim.toFixed(3)}:level=false:attack=6:release=90,aresample=48000`;
  for (let i = 0; i < 4; i++) { const [l] = messe(WAV, kette() + ','); if (Math.abs(l + 14) < 0.12) break; gain += -14 - l; }
  for (let n = 0; ; n++) { ff(['-i', WAV, '-af', kette(), '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-aac_pns', '0', '-t', '96', tonDatei]); const pk = messe(tonDatei)[1]; if (pk <= -1) return; if (n === 3) { console.error('Spitze zu hoch:', pk); process.exit(1); } lim *= 10 ** (-(pk + 1.4) / 20); }
};
ton(); console.log(`${base}: Ton fertig (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
ff(['-framerate', String(FPS), '-start_number', '0', '-i', path.join(TMP, '%05d.jpg'), '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-frames:v', String(N), '-c:v', 'libx264', '-preset', process.env.PRESET ?? 'slow', '-crf', CRF, '-maxrate', MAXRATE, '-bufsize', `${parseInt(MAXRATE, 10) * 2}k`, '-aq-mode', '3', '-profile:v', 'high', '-g', '60', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', bildDatei]);
ff(['-i', bildDatei, '-i', tonDatei, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', '-metadata', 'title=loona! designs — ' + (lang === 'de' ? 'Zunehmend seit 2001.' : 'Waxing since 2001.'), mp4]);
const [l, pk] = messe(mp4); console.log(`${base}: ${l} LUFS, Spitze ${pk} dBTP, ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB`);
console.log(`${base}: fertig in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
