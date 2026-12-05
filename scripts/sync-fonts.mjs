#!/usr/bin/env node
/**
 * Holt die Schriftdateien der Site ins Repo (src/fonts/) — einmalig bzw. wenn eine Schrift dazukommt oder aktualisiert
 * werden soll. Der Build lädt danach nichts mehr von Google Fonts: Bisher holte `next/font/google` die Dateien bei jedem
 * Build neu; schlug ein Download fehl, brach der Build ab („Module not found … font/google/font“ — das traf CI,
 * Docker-Build und die Pages-Vorschau immer wieder).
 *
 * Es sind dieselben Dateien, die `next/font/google` bisher geladen hat: Das Skript stellt je Einbindung dieselbe Anfrage
 * an die CSS-Schnittstelle von Google Fonts und speichert alle dort genannten WOFF2-Dateien (alle Zeichensätze), dazu
 * den Lizenztext (SIL Open Font License) aus dem Repository google/fonts.
 *
 *   npm run fonts            Dateien, Lizenzen, CSS und src/fonts/README.md schreiben
 *
 * Aufteilung wie bisher:
 * - Zeichensatz „latin“ (Deutsch, Englisch, westeuropäisch): eingebunden mit `next/font/local` in src/site/fonts.ts,
 *   src/lib/fonts.ts und src/app/(orbit)/layout.tsx — mit denselben Schnitten wie in der Liste unten. Wer hier eine
 *   Schrift oder ein Gewicht ändert, ändert es auch dort.
 * - Alle weiteren Zeichensätze (latin-ext, kyrillisch, griechisch …): als Familie „<Name> Ext“ in den generierten
 *   CSS-Dateien src/fonts/{site,lib,orbit}.css, mit den Zeichenbereichen von Google — der Browser lädt eine dieser
 *   Dateien erst, wenn ein Zeichen daraus auf der Seite steht (so war es vorher auch). Die Einbindung nennt
 *   „<Name> Ext“ als erste Ersatzschrift.
 * - Wo next/font/google eine an die Schrift angeglichene Ersatzschrift erzeugt hat (Arial mit angepassten Maßen,
 *   damit beim Nachladen nichts springt), steht sie als „<Name> Fallback“ mit denselben Werten im generierten CSS.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'src/fonts');

/**
 * Einbindungen der Site — je Zeile eine Anfrage, wie sie der Code vorher an next/font/google gestellt hat:
 * css      generierte CSS-Datei (site → src/site/fonts.ts, lib → src/lib/fonts.ts, orbit → src/app/(orbit)/layout.tsx)
 * family   Familie bei Google, dir = Ordner in google/fonts (Lizenztext)
 * weights  Liste = einzelne Schnitte; 'variabel' = ganze Achse 100–900
 * italic   auch die Kursive
 * tag      Zusatz im Dateinamen, wenn Google für diese Anfrage andere Dateien liefert als für die Familie sonst
 *          (JetBrains Mono nur in 400 ist eine eigene, kleinere Datei)
 * arial    angeglichene Ersatzschrift [Oberlänge %, Unterlänge %, Größe %] — die Werte, die next/font/google aus seinen
 *          Schriftmaßen berechnet hat (next/dist/compiled/@next/font/dist/google/get-fallback-font-override-metrics.js,
 *          Next 16.3.6). Ohne Angabe gab es keine (dort nennt die Einbindung eigene Ersatzschriften).
 */
const FONTS = [
  {
    css: 'site',
    family: 'Instrument Sans',
    dir: 'instrumentsans',
    weights: [400, 500, 600, 700],
    italic: true,
    arial: [94.42, 24.33, 102.74],
  },
  { css: 'site', family: 'JetBrains Mono', dir: 'jetbrainsmono', weights: [400, 500, 600, 700], arial: [75.79, 22.29, 134.59] },
  { css: 'site', family: 'Unbounded', dir: 'unbounded', weights: [500, 600, 700] },
  { css: 'site', family: 'Geist', dir: 'geist', weights: 'variabel' },
  { css: 'site', family: 'Geist Mono', dir: 'geistmono', weights: 'variabel' },
  { css: 'lib', family: 'Space Grotesk', dir: 'spacegrotesk', weights: [500, 700] },
  { css: 'lib', family: 'Manrope', dir: 'manrope', weights: [500, 800] },
  { css: 'orbit', family: 'Inter', dir: 'inter', weights: [200, 300, 400, 500, 900], arial: [90.44, 22.52, 107.12] },
  { css: 'orbit', family: 'JetBrains Mono', dir: 'jetbrainsmono', weights: [400], tag: '400', arial: [75.79, 22.29, 134.59] },
];
const USED_BY = { site: 'src/site/fonts.ts', lib: 'src/lib/fonts.ts', orbit: 'src/app/(orbit)/layout.tsx' };

/**
 * Google liefert je nach Browser-Kennung andere Dateien (Format, Aufbereitung). Hier steht deshalb genau die Kennung,
 * mit der next/font/google anfragt (node_modules/next/dist/compiled/@next/font/dist/google/fetch-resource.js) — so sind
 * es Byte für Byte die Dateien, die der Build bisher bekam.
 */
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36';
const slug = (font) => font.family.toLowerCase().replaceAll(' ', '-') + (font.tag ? `-${font.tag}` : '');

async function get(url, as = 'text') {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA } });
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      return as === 'text' ? await r.text() : Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i === 3) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
    }
  }
}

/** Dieselbe Anfrage, die next/font/google stellt: einzelne Gewichte bzw. die ganze Achse, mit Kursive als ital-Achse. */
function cssUrl({ family, weights, italic }) {
  const w = weights === 'variabel' ? ['100..900'] : weights.map(String);
  const axes = italic ? `ital,wght@${[0, 1].flatMap((i) => w.map((x) => `${i},${x}`)).join(';')}` : `wght@${w.join(';')}`;
  return `https://fonts.googleapis.com/css2?family=${family.replaceAll(' ', '+')}:${axes}&display=swap`;
}

/** Alle @font-face-Blöcke der Antwort: Zeichensatz (steht als Kommentar davor), Stil, Gewicht, Adresse, Zeichenbereich. */
function faces(css) {
  const list = [];
  for (const m of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face\s*\{([^}]+)\}/g)) {
    const prop = (p) => new RegExp(`${p}:\\s*([^;]+);`).exec(m[2])?.[1].trim();
    const face = {
      subset: m[1],
      style: prop('font-style'),
      weight: prop('font-weight'),
      url: /url\(([^)]+)\)/.exec(m[2])?.[1],
      range: prop('unicode-range'),
    };
    if (!face.style || !face.weight || !face.url || !face.range) throw new Error(`Unerwarteter @font-face-Block (${m[1]})`);
    list.push(face);
  }
  return list;
}

mkdirSync(out, { recursive: true });
const written = new Set();
const save = (name, data) => {
  writeFileSync(path.join(out, name), data);
  written.add(name);
};

const fileRows = [];
const useRows = [];
const cssParts = { site: [], lib: [], orbit: [] };
const latinRanges = new Set();
for (const font of FONTS) {
  const all = faces(await get(cssUrl(font)));
  const styles = font.italic ? ['normal', 'italic'] : ['normal'];
  const subsets = [...new Set(all.map((f) => f.subset))];
  if (!subsets.includes('latin')) throw new Error(`${font.family}: Zeichensatz „latin“ fehlt in der Antwort`);
  const version = /\/s\/[^/]+\/(v\d+)\//.exec(all[0].url)?.[1] ?? '?';
  // Dateien: je Zeichensatz und Stil genau eine (Google liefert für alle Gewichte dieselbe variable Datei)
  const fileOf = new Map();
  let bytes = 0;
  for (const subset of subsets) {
    for (const style of styles) {
      const urls = [...new Set(all.filter((f) => f.subset === subset && f.style === style).map((f) => f.url))];
      if (urls.length !== 1) throw new Error(`${font.family} ${subset} ${style}: ${urls.length} Dateien statt einer — Einbindung prüfen`);
      const data = await get(urls[0], 'buffer');
      const file = `${slug(font)}-${subset}-${style}.woff2`;
      save(file, data);
      fileOf.set(urls[0], file);
      bytes += data.length;
      fileRows.push({
        file,
        family: font.family,
        subset,
        style,
        kb: (data.length / 1024).toFixed(1),
        sha: createHash('sha256').update(data).digest('hex').slice(0, 16),
      });
    }
  }
  for (const f of all) if (f.subset === 'latin') latinRanges.add(f.range);
  // CSS: alle Zeichensätze außer „latin“ als Familie „<Name> Ext“ — Blöcke wie von Google, nur Name und Adresse ersetzt
  const ext = all.filter((f) => f.subset !== 'latin');
  const blocks = ext.map(
    (f) =>
      `/* ${font.family} — ${f.subset} */\n@font-face {\n  font-family: '${font.family} Ext';\n  font-style: ${f.style};\n  font-weight: ${f.weight};\n  font-display: swap;\n  src: url('./${fileOf.get(f.url)}') format('woff2');\n  unicode-range: ${f.range};\n}`,
  );
  if (font.arial) {
    const [ascent, descent, size] = font.arial;
    blocks.push(
      `/* ${font.family} — angeglichene Ersatzschrift, solange die Schrift lädt (Werte wie next/font/google) */\n@font-face {\n  font-family: '${font.family} Fallback';\n  src: local('Arial');\n  ascent-override: ${ascent}%;\n  descent-override: ${descent}%;\n  line-gap-override: 0%;\n  size-adjust: ${size}%;\n}`,
    );
  }
  cssParts[font.css].push(...blocks);
  useRows.push({
    family: font.family,
    used: USED_BY[font.css],
    weights: (font.weights === 'variabel' ? '100–900 (variabel)' : font.weights.join(', ')) + (font.italic ? ', auch kursiv' : ''),
    subsets: subsets.length,
    version,
    files: subsets.length * styles.length,
    kb: (bytes / 1024).toFixed(0),
  });
  save(
    `OFL-${font.family.toLowerCase().replaceAll(' ', '-')}.txt`,
    await get(`https://raw.githubusercontent.com/google/fonts/main/ofl/${font.dir}/OFL.txt`),
  );
}

for (const [name, parts] of Object.entries(cssParts)) {
  save(
    `${name}.css`,
    `/*\n * Generiert von scripts/sync-fonts.mjs (npm run fonts) — nicht von Hand ändern.\n * Weitere Zeichensätze („<Name> Ext“) und angeglichene Ersatzschriften („<Name> Fallback“) zu den Schriften in\n * ${USED_BY[name]}; der Zeichensatz „latin“ ist dort mit next/font/local eingebunden.\n */\n\n${parts.join('\n\n')}\n`,
  );
}

save(
  'README.md',
  `# Schriften der Site

Generiert von \`scripts/sync-fonts.mjs\` (\`npm run fonts\`) — nicht von Hand ändern.

Die Dateien stammen von Google Fonts und sind Byte für Byte dieselben, die \`next/font/google\` früher bei jedem Build
geladen hat. Sie liegen im Repo, damit der Build ohne Netz auskommt.

- Zeichensatz „latin“: eingebunden mit \`next/font/local\` in \`src/site/fonts.ts\`, \`src/lib/fonts.ts\` und
  \`src/app/(orbit)/layout.tsx\`.
- Alle weiteren Zeichensätze: als Familie „<Name> Ext“ in \`site.css\`, \`lib.css\` und \`orbit.css\` (generiert); der
  Browser lädt eine dieser Dateien erst, wenn ein Zeichen daraus auf der Seite steht.

| Familie | Eingebunden in | Schnitte | Zeichensätze | Stand bei Google | Dateien | Größe |
| --- | --- | --- | --- | --- | --- | --- |
${useRows.map((r) => `| ${r.family} | \`${r.used}\` | ${r.weights} | ${r.subsets} | ${r.version} | ${r.files} | ${r.kb} KB |`).join('\n')}

Lizenz: alle Schriften stehen unter der SIL Open Font License 1.1 — Urheber und Lizenztext je Familie in \`OFL-<familie>.txt\`
(aus github.com/google/fonts, Ordner \`ofl/\`).

Zeichenbereich von „latin“ laut Google: \`${[...latinRanges].join(' | ')}\`

## Dateien

| Datei | Familie | Zeichensatz | Stil | Größe | SHA-256 (Anfang) |
| --- | --- | --- | --- | --- | --- |
${fileRows.map((r) => `| \`${r.file}\` | ${r.family} | ${r.subset} | ${r.style} | ${r.kb} KB | \`${r.sha}\` |`).join('\n')}
`,
);

// Aufräumen: Was dieses Skript früher geschrieben hat und jetzt nicht mehr dazugehört, entfernen
for (const name of readdirSync(out)) {
  if (!written.has(name) && /\.(woff2|css|txt|md)$/.test(name)) unlinkSync(path.join(out, name));
}
console.log(`Schriften: ${fileRows.length} Dateien, ${(fileRows.reduce((a, r) => a + Number(r.kb), 0) / 1024).toFixed(2)} MB → src/fonts/`);
