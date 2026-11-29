#!/usr/bin/env node
/**
 * Baut die eigenständige Countdown-Uhr (src/embed/ld-countdown.tsx) für den Einbau außerhalb der Site — ohne LD Flow:
 *   public/embed/ld-countdown.js       ein Script für jede Seite (React enthalten), hängt sich an [data-ld-countdown]
 *   public/embed/ld-countdown.esm.js   Modul für React-Projekte (react/react-dom kommen vom Projekt)
 *   public/embed/ld-countdown.d.ts     Typen dazu
 *   public/embed/ld-countdown.meta.json  Prüfsumme der Quelldateien — der Test „Bündel ist aktuell“ vergleicht sie
 * Die Styles (CSS-Module der Uhr + src/embed/ld-countdown.css) stecken als Text im Script: Die Uhr rendert in ein
 * Shadow DOM und bringt sie dort selbst mit. Aufruf: npm run embed — nach jeder Änderung an der Uhr.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import ts from 'typescript';
import { build } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/embed');
const NAME = 'ld-countdown';

/** Prüfsumme über Pfade und Inhalte der Quelldateien (sortiert) — dieselbe Rechnung wie im Test. */
export function sourceHash(files) {
  const h = createHash('sha256');
  for (const f of [...files].sort())
    h.update(`${f}\n`)
      .update(readFileSync(path.join(root, f)))
      .update('\n');
  return h.digest('hex').slice(0, 16);
}

/** Zieht das erzeugte CSS aus dem Bündel und setzt es als Text an die Stelle von __LDCD_CSS__. */
const cssInline = (seen) => ({
  name: 'ldcd-css-inline',
  enforce: 'post',
  generateBundle(_, bundle) {
    const css = Object.values(bundle).filter((f) => f.type === 'asset' && f.fileName.endsWith('.css'));
    const text = css.map((f) => String(f.source).trim()).join('\n');
    for (const f of css) delete bundle[f.fileName];
    for (const f of Object.values(bundle)) {
      if (f.type !== 'chunk') continue;
      if (!f.code.includes('__LDCD_CSS__')) throw new Error(`${f.fileName}: Platzhalter __LDCD_CSS__ fehlt`);
      if (!text) throw new Error('kein CSS im Bündel');
      f.code = f.code.replaceAll('__LDCD_CSS__', JSON.stringify(text));
      for (const id of Object.keys(f.modules)) {
        const file = id.split('?')[0];
        if (file.startsWith(path.join(root, 'src') + path.sep)) seen.add(path.relative(root, file).split(path.sep).join('/'));
      }
    }
  },
});

async function bundle({ entry, formats, fileName, external = [] }) {
  const dir = mkdtempSync(path.join(tmpdir(), 'ldcd-'));
  const seen = new Set();
  try {
    await build({
      configFile: false,
      root,
      logLevel: 'warn',
      publicDir: false,
      resolve: { alias: { '@': path.join(root, 'src') } },
      define: { 'process.env.NODE_ENV': '"production"' },
      css: { modules: { generateScopedName: 'ldcd-[local]' } },
      plugins: [cssInline(seen)],
      build: {
        outDir: dir,
        emptyOutDir: true,
        target: 'es2020',
        minify: true,
        cssCodeSplit: false,
        lib: { entry: path.join(root, entry), name: 'LdCountdown', formats, fileName: () => fileName },
        rollupOptions: {
          external,
          output: { exports: 'named' },
          // 'use client' gilt nur innerhalb von Next — im Bündel ohne Bedeutung
          onwarn(w, warn) {
            if (w.code !== 'MODULE_LEVEL_DIRECTIVE') warn(w);
          },
        },
      },
    });
    return { code: readFileSync(path.join(dir, fileName), 'utf8'), files: seen };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Typen des Moduls: nur die Deklaration des Einstiegs (seine Schnittstelle nennt keine internen Typen). */
function declarations(entry) {
  const cfg = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
  let text = '';
  const program = ts.createProgram([path.join(root, entry)], {
    ...options,
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
    incremental: false,
  });
  program.emit(undefined, (file, data) => {
    if (file.replaceAll('\\', '/').endsWith(`/embed/${NAME}.d.ts`)) text = data;
  });
  if (!text) throw new Error('keine Deklaration für den Einstieg erzeugt');
  // der Style-Import gehört nicht zur Schnittstelle (die Styles stecken im Script)
  text = text.replace(/^import '\.\/[\w.-]+\.css';\n/m, '');
  if (/from ['"]@\//.test(text)) throw new Error('die Typen des Einstiegs verweisen auf interne Module');
  return text;
}

const head = (hash) =>
  `/*! LD Countdown — die Countdown-Uhr der loona!-designs-Teaser als eigenständige React-App. Gebaut aus ld-evo (src/embed), Quelle ${hash}. */`;

const iife = await bundle({ entry: `src/embed/${NAME}.auto.ts`, formats: ['iife'], fileName: `${NAME}.js` });
const esm = await bundle({
  entry: `src/embed/${NAME}.tsx`,
  formats: ['es'],
  fileName: `${NAME}.esm.js`,
  external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
});
// Die Prüfsumme der Quelldateien steht in der Kopfzeile jeder Datei (der Minifier lässt keine eigene stehen).
const files = [...iife.files].sort();
const hash = sourceHash(files);

mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, `${NAME}.js`), `${head(hash)}\n${iife.code}`);
writeFileSync(path.join(out, `${NAME}.esm.js`), `${head(hash)}\n${esm.code}`);
writeFileSync(path.join(out, `${NAME}.d.ts`), `${head(hash)}\n${declarations(`src/embed/${NAME}.tsx`)}`);
writeFileSync(path.join(out, `${NAME}.meta.json`), `${JSON.stringify({ quelle: hash, dateien: files }, null, 2)}\n`);
const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(0)} KB`;
console.log(`Embed: ${NAME}.js ${kb(iife.code)}, ${NAME}.esm.js ${kb(esm.code)}, ${files.length} Quelldateien, Quelle ${hash}.`);
