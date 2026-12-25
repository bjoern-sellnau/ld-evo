/* Aufnahmen für den Film „Zunehmend seit 2001.“: nimmt die Spiele und die neue Startseite Bild für Bild auf.
   Die Seite bekommt eine künstliche Uhr (performance.now, Date.now, requestAnimationFrame): Zeit läuft nur, wenn schritt() gerufen wird.
   So ist jedes Bild fertig gerechnet und die Aufnahme ruckelfrei — auch ohne Grafikkarte.

     node aufnahme.mjs corefall <Ordner>        Titelbild von Corefall            (Server: core-fall,         npx vite --port 5181)
     node aufnahme.mjs covert <Ordner>          Covert Operations, Welle 6        (Server: covert-operations, npx vite --port 5182)
     node aufnahme.mjs spreefall <Ordner>       SPREE|FALL, Pariser Platz abends  (Server: ld-spreefall,      node tools/serve.mjs → 8080)
     node aufnahme.mjs seite <Ordner> <de|en>   neue Startseite                   (Server: ld-evo,            npx next start -p 3123)
     node aufnahme.mjs seite-gross <Datei.png> <de|en>   dieselbe Seite dreifach groß (für die Fahrt auf die Mondkugel)

   Danach je Ordner: ffmpeg -framerate 30 -i <Ordner>/%04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p ../clips/<cft|co|sf|site-de|site-en>.mp4
   Umgebungsvariablen: PLAYWRIGHT (Pfad des Playwright-Moduls), CHROMIUM (Pfad zum Browser), URL (andere Serveradresse), BILDER (Anzahl, zum Testen) */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [was, ziel, sprache = 'de'] = process.argv.slice(2); if (!was || !ziel) { console.error('Aufruf siehe Dateikopf'); process.exit(1); }
const pw = process.env.PLAYWRIGHT ?? 'playwright'; const { chromium } = await import(pw.startsWith('/') ? pathToFileURL(pw).href : pw).then((m) => m.default ?? m);

const uhr = () => {
  const rn = performance.now.bind(performance), rr = window.requestAnimationFrame.bind(window), D0 = Date.now() - rn(); let v = false, t = 0, id = 1e6; const q = new Map();
  performance.now = () => (v ? t : rn()); const dn = Date.now.bind(Date); Date.now = () => (v ? D0 + t : dn());
  window.requestAnimationFrame = (cb) => { const k = ++id; if (!v) { rr((x) => { if (v) q.set(k, cb); else cb(x); }); return k; } q.set(k, cb); return k; };
  window.cancelAnimationFrame = (k) => q.delete(k);
  window.__uhr = { an() { t = rn(); v = true; }, schritt(ms) { t += ms; const c = [...q.values()]; q.clear(); for (const f of c) f(t); return c.length; } };
  /* Mausfang ohne echten Zeiger */
  Element.prototype.requestPointerLock = function () { const e = this; Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => e }); document.dispatchEvent(new Event('pointerlockchange')); return Promise.resolve(); };
};
const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const start = async (url, o = {}) => {
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: o.dpr ?? 1 }), p = await c.newPage(); p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('[Fehler in der Seite]', String(e).slice(0, 300))); await p.addInitScript(uhr); if (o.vor) await o.vor(p); await p.goto(process.env.URL ?? url, { waitUntil: o.warte ?? 'load' }); return p;
};
if (was !== 'seite-gross') fs.mkdirSync(ziel, { recursive: true });
const bild = (p, i) => p.screenshot({ path: path.join(ziel, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 94 });
const anzahl = (n) => Math.min(n, +(process.env.BILDER ?? n)), MS = 1000 / 30;

const AUFNAHMEN = {
  async corefall() {
    const p = await start('http://localhost:5181/'); await p.waitForTimeout(2600);
    await p.evaluate(() => { window.__uhr.an(); window.__a = document.getAnimations().map((a) => { const t = +a.currentTime || 0; a.pause(); return [a, t]; }); });
    for (let i = 0; i < anzahl(90); i++) { await p.evaluate(([ms, d]) => { window.__uhr.schritt(d); for (const [a, t] of window.__a) a.currentTime = t + ms; }, [(i + 1) * MS, MS]); await bild(p, i); }
  },
  async covert() {
    const p = await start('http://localhost:5182/'); await p.waitForTimeout(2500);
    await p.evaluate(async () => { const { useGameStore } = await import('/src/store/gameStore.ts'), es = await import('/src/game/entityStore.ts'); window.__gs = useGameStore; window.__es = es.entityStore; useGameStore.getState().setPhase('playing'); });
    await p.waitForTimeout(700); for (let i = 0; i < 2; i++) { await p.keyboard.press('KeyF'); await p.waitForTimeout(150); } await p.evaluate(() => window.__uhr.an()); await p.mouse.move(960, 540);
    await p.evaluate(async () => { const { spawnWave } = await import('/src/game/spawnWave.ts'); const e = window.__es; e.wave = 6; spawnWave(6, 1); window.__gs.getState().setEnemyIds([...e.enemies.keys()]); });
    /* Der Blick folgt weich dem nächsten Gegner */
    const schritt = () => p.evaluate((ms) => { const e = window.__es, P = e.player; P.health = 100; let n = null, bd = 1e9; for (const x of e.enemies.values()) { const q = Math.hypot(x.position.x - P.position.x, x.position.y - P.position.y); if (q < bd) { bd = q; n = x; } } if (n) { const z = Math.atan2(n.position.x - P.position.x, -(n.position.y - P.position.y)), d = Math.atan2(Math.sin(z - P.angle), Math.cos(z - P.angle)); P.angle += d * 0.09; } window.__uhr.schritt(ms); return bd; }, MS);
    let q = 99; for (let i = 0; i < 260 && q > 6.4; i++) q = await schritt();
    for (let i = 0; i < anzahl(105); i++) { if (i === 24 || i === 62) await p.mouse.down(); if (i === 44) await p.mouse.up(); await schritt(); await bild(p, i); }
  },
  async spreefall() {
    const p = await start('http://localhost:8080/'); await p.waitForFunction(() => !!window.spreefall);
    /* Hauptschleife anhalten und von Hand schalten; keine Waffe, keine Drohnen, keine Anzeigen im Bild */
    await p.evaluate(() => { const s = window.spreefall; s.loop.stop(); s.skipToWalk(); s.tiles.uploadsPerFrame = 500; s.renderer.dynamicEnabled = false; s.state.holstered = true; s.drones.enabled = false; s.drones.reset();
      window.__b = (n) => { for (let i = 0; i < n; i++) { s.fixedForTest(1 / 60); s.fixedForTest(1 / 60); s.loop.onRender(0, 1 / 30); } const gl = s.renderer.gl; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); };
      window.__k = (x, z, yaw, pitch, t) => { s.teleport(x, z); s.look(yaw, pitch); if (t != null) s.setTime(t); }; window.__k(78, 6, 88, 2.5, 21.62); });
    await p.addStyleTag({ content: 'body > *:not(canvas), body > canvas:not(#view), #hud canvas, #minimap, #compassbar{visibility:hidden!important} #view{visibility:visible!important}' }); await p.evaluate(() => window.__b(8));
    const N = 196; for (let i = 0; i < anzahl(N); i++) { const k = i / (N - 1), e = k * k * (3 - 2 * k) * 0.35 + k * 0.65; await p.evaluate(([x, z, y, pi]) => { window.__k(x, z, y, pi); window.__b(1); }, [78 - 30 * e, 6 - 5 * e, 88 + 2.2 * e, 2.5 + 5.5 * e]); await bild(p, i); }
  },
  async seite(gross) {
    const vor = (p) => p.addInitScript(() => { try { localStorage.setItem('ld-cookie', 'ok'); localStorage.setItem('ld-splash', 'off'); localStorage.setItem('ld-design', 'beyond'); } catch {} });
    const p = await start('http://localhost:3123' + (sprache === 'en' ? '/en' : '/'), { dpr: gross ? 3 : 1, vor, warte: 'networkidle' }); await p.waitForTimeout(3200);
    await p.evaluate(() => { window.__uhr.an(); window.__L = document.getAnimations().filter((a) => a.playState !== 'finished').map((a) => { a.pause(); return [a, a.effect.getComputedTiming().iterations === Infinity ? 1200 : +a.currentTime || 0]; }); });
    const setze = (ms) => p.evaluate(([ms, d]) => { window.__uhr.schritt(d); for (const [a, t] of window.__L) a.currentTime = t + ms; }, [ms, MS]); await setze(0);
    if (gross) return p.screenshot({ path: ziel });
    for (let i = 0; i < anzahl(150); i++) { await setze((i + 1) * MS); await bild(p, i); }
  },
  'seite-gross': () => AUFNAHMEN.seite(true),
};
if (!AUFNAHMEN[was]) { console.error('Unbekannt:', was, '— möglich:', Object.keys(AUFNAHMEN).join(', ')); process.exit(1); }
await AUFNAHMEN[was](); await b.close(); console.log(was, 'fertig →', ziel);
