import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '../..');
const dir = path.join(root, 'src/fonts');
const file = (f: string) => readFileSync(path.join(root, f), 'utf8');

/** Die drei Stellen, an denen die Site Schriften einbindet. */
const USES = ['src/site/fonts.ts', 'src/lib/fonts.ts', 'src/app/(orbit)/layout.tsx'];
const CSS = ['site.css', 'lib.css', 'orbit.css'];

/**
 * Schriften liegen im Repo (Wunsch 30.11.2026 „baue lokal ein“): Der Build lädt nichts von Google Fonts — vorher brach
 * er ab, wenn ein Download fehlschlug. Geholt und beschrieben werden die Dateien von scripts/sync-fonts.mjs.
 */
describe('Schriften im Repo (src/fonts)', () => {
  const woff2 = readdirSync(dir).filter((f) => f.endsWith('.woff2'));

  it('kein next/font/google mehr — der Build braucht kein Netz', () => {
    for (const f of USES) {
      expect(file(f), f).not.toContain("from 'next/font/google'");
      expect(file(f), f).toContain("from 'next/font/local'");
    }
  });

  it('jede eingebundene Datei ist vorhanden, keine liegt ungenutzt herum', () => {
    const used = new Set<string>();
    for (const f of USES) {
      for (const m of file(f).matchAll(/path: '([^']+\.woff2)'/g)) {
        const abs = path.resolve(root, path.dirname(f), m[1]);
        expect(existsSync(abs), `${f} → ${m[1]}`).toBe(true);
        expect(path.dirname(abs)).toBe(dir);
        used.add(path.basename(abs));
      }
    }
    for (const css of CSS) {
      for (const m of file(`src/fonts/${css}`).matchAll(/url\('\.\/([^']+\.woff2)'\)/g)) {
        expect(existsSync(path.join(dir, m[1])), `${css} → ${m[1]}`).toBe(true);
        used.add(m[1]);
      }
    }
    expect([...used].sort()).toEqual([...woff2].sort());
  });

  it('die Dateien sind unverändert (Prüfsummen aus src/fonts/README.md — sonst: npm run fonts)', () => {
    const rows = [...file('src/fonts/README.md').matchAll(/^\| `([^`]+\.woff2)` \|.*\| `([0-9a-f]{16})` \|$/gm)];
    expect(rows.map((r) => r[1]).sort()).toEqual([...woff2].sort());
    for (const [, name, sha] of rows) {
      expect(
        createHash('sha256')
          .update(readFileSync(path.join(dir, name)))
          .digest('hex')
          .slice(0, 16),
        name,
      ).toBe(sha);
    }
  });

  it('weitere Zeichensätze und Ersatzschrift stehen in der Liste der Ersatzschriften — in dieser Reihenfolge', () => {
    // „<Name> Ext“ (generiertes CSS) muss vor der angeglichenen Arial-Ersatzschrift stehen, sonst gewinnt Arial
    const pairs: [string, string, string][] = [
      ['src/site/fonts.ts', 'site.css', 'Instrument Sans'],
      ['src/site/fonts.ts', 'site.css', 'JetBrains Mono'],
      ['src/site/fonts.ts', 'site.css', 'Unbounded'],
      ['src/site/fonts.ts', 'site.css', 'Geist'],
      ['src/site/fonts.ts', 'site.css', 'Geist Mono'],
      ['src/lib/fonts.ts', 'lib.css', 'Space Grotesk'],
      ['src/lib/fonts.ts', 'lib.css', 'Manrope'],
      ['src/app/(orbit)/layout.tsx', 'orbit.css', 'Inter'],
      ['src/app/(orbit)/layout.tsx', 'orbit.css', 'JetBrains Mono'],
    ];
    for (const [ts, css, family] of pairs) {
      expect(file(`src/fonts/${css}`), `${css}: ${family} Ext`).toContain(`font-family: '${family} Ext';`);
      expect(file(ts), `${ts}: ${family} Ext`).toContain(`fallback: ["'${family} Ext'", `);
      if (file(`src/fonts/${css}`).includes(`font-family: '${family} Fallback';`))
        expect(file(ts), `${ts}: ${family} Fallback`).toContain(`fallback: ["'${family} Ext'", "'${family} Fallback'"]`);
    }
    // next/font soll keine eigene Ersatzschrift davor setzen
    for (const f of USES) expect(file(f).match(/localFont\(/g)!.length, f).toBe(file(f).match(/adjustFontFallback: false/g)!.length);
  });

  it('die Hero-Engine nennt die Mono-Schrift nicht beim Namen (next/font vergibt eigene Familiennamen)', () => {
    const engine = file('src/site/hero/engine/heroEngine.js');
    expect(engine.match(/'px ' \+ LD_MONO_FAMILY \+ ', monospace'/g)).toHaveLength(6);
    expect(engine.replace(/^let LD_MONO_FAMILY = .*$/m, '').replace(/\/\*\*[\s\S]*?\*\//g, '')).not.toContain('JetBrains Mono');
    expect(file('src/site/hero/useHeroShader.ts')).toContain('{ mono: monoCanvas }');
  });

  it('zu jeder Familie liegt der Lizenztext (SIL Open Font License) bei', () => {
    for (const slug of ['instrument-sans', 'jetbrains-mono', 'unbounded', 'geist', 'geist-mono', 'space-grotesk', 'manrope', 'inter'])
      expect(file(`src/fonts/OFL-${slug}.txt`), slug).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });
});
