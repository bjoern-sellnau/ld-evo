# Schriften der Site

Generiert von `scripts/sync-fonts.mjs` (`npm run fonts`) — nicht von Hand ändern.

Die Dateien stammen von Google Fonts und sind Byte für Byte dieselben, die `next/font/google` früher bei jedem Build
geladen hat. Sie liegen im Repo, damit der Build ohne Netz auskommt.

- Zeichensatz „latin“: eingebunden mit `next/font/local` in `src/site/fonts.ts`, `src/lib/fonts.ts` und
  `src/app/(orbit)/layout.tsx`.
- Alle weiteren Zeichensätze: als Familie „<Name> Ext“ in `site.css`, `lib.css` und `orbit.css` (generiert); der
  Browser lädt eine dieser Dateien erst, wenn ein Zeichen daraus auf der Seite steht.

| Familie | Eingebunden in | Schnitte | Zeichensätze | Stand bei Google | Dateien | Größe |
| --- | --- | --- | --- | --- | --- | --- |
| Instrument Sans | `src/site/fonts.ts` | 400, 500, 600, 700, auch kursiv | 2 | v4 | 4 | 83 KB |
| JetBrains Mono | `src/site/fonts.ts` | 400, 500, 600, 700 | 6 | v24 | 6 | 65 KB |
| Unbounded | `src/site/fonts.ts` | 500, 600, 700 | 5 | v12 | 5 | 211 KB |
| Geist | `src/site/fonts.ts` | 100–900 (variabel) | 5 | v5 | 5 | 74 KB |
| Geist Mono | `src/site/fonts.ts` | 100–900 (variabel) | 6 | v6 | 6 | 69 KB |
| Space Grotesk | `src/lib/fonts.ts` | 500, 700 | 3 | v22 | 3 | 47 KB |
| Manrope | `src/lib/fonts.ts` | 500, 800 | 6 | v23 | 6 | 73 KB |
| Inter | `src/app/(orbit)/layout.tsx` | 200, 300, 400, 500, 900 | 7 | v20 | 7 | 214 KB |
| JetBrains Mono | `src/app/(orbit)/layout.tsx` | 400 | 6 | v24 | 6 | 42 KB |

Lizenz: alle Schriften stehen unter der SIL Open Font License 1.1 — Urheber und Lizenztext je Familie in `OFL-<familie>.txt`
(aus github.com/google/fonts, Ordner `ofl/`).

Zeichenbereich von „latin“ laut Google: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`

## Dateien

| Datei | Familie | Zeichensatz | Stil | Größe | SHA-256 (Anfang) |
| --- | --- | --- | --- | --- | --- |
| `instrument-sans-latin-ext-normal.woff2` | Instrument Sans | latin-ext | normal | 10.8 KB | `21fac8da552a915e` |
| `instrument-sans-latin-ext-italic.woff2` | Instrument Sans | latin-ext | italic | 11.4 KB | `98a5ed52bd9f446c` |
| `instrument-sans-latin-normal.woff2` | Instrument Sans | latin | normal | 29.2 KB | `6219bc4bfdfc5d9b` |
| `instrument-sans-latin-italic.woff2` | Instrument Sans | latin | italic | 31.0 KB | `d228ca3e0dab07c7` |
| `jetbrains-mono-cyrillic-ext-normal.woff2` | JetBrains Mono | cyrillic-ext | normal | 1.6 KB | `9343de2ca5d9549f` |
| `jetbrains-mono-cyrillic-normal.woff2` | JetBrains Mono | cyrillic | normal | 8.7 KB | `4995a9a43ac659ec` |
| `jetbrains-mono-greek-normal.woff2` | JetBrains Mono | greek | normal | 6.6 KB | `49c3da6c9a2b279b` |
| `jetbrains-mono-vietnamese-normal.woff2` | JetBrains Mono | vietnamese | normal | 5.7 KB | `d44eb1936043a560` |
| `jetbrains-mono-latin-ext-normal.woff2` | JetBrains Mono | latin-ext | normal | 11.3 KB | `9c38cb2d0d2d93c1` |
| `jetbrains-mono-latin-normal.woff2` | JetBrains Mono | latin | normal | 30.6 KB | `2c32b9b3ee358c11` |
| `unbounded-cyrillic-ext-normal.woff2` | Unbounded | cyrillic-ext | normal | 1.8 KB | `5501f713602e4960` |
| `unbounded-cyrillic-normal.woff2` | Unbounded | cyrillic | normal | 30.7 KB | `c3880f0c5afb7890` |
| `unbounded-vietnamese-normal.woff2` | Unbounded | vietnamese | normal | 13.5 KB | `54a956ea5b2cfddf` |
| `unbounded-latin-ext-normal.woff2` | Unbounded | latin-ext | normal | 114.9 KB | `ed84482df7b95e6a` |
| `unbounded-latin-normal.woff2` | Unbounded | latin | normal | 49.7 KB | `d7f07f8a308ce0a7` |
| `geist-cyrillic-ext-normal.woff2` | Geist | cyrillic-ext | normal | 7.1 KB | `b7a545bbb08256bd` |
| `geist-cyrillic-normal.woff2` | Geist | cyrillic | normal | 14.6 KB | `6129fc8571c3e0cb` |
| `geist-vietnamese-normal.woff2` | Geist | vietnamese | normal | 7.8 KB | `f689f638f29fff46` |
| `geist-latin-ext-normal.woff2` | Geist | latin-ext | normal | 16.2 KB | `58a6b173d5ca1dec` |
| `geist-latin-normal.woff2` | Geist | latin | normal | 28.6 KB | `9b6f5ff45b278c74` |
| `geist-mono-cyrillic-ext-normal.woff2` | Geist Mono | cyrillic-ext | normal | 6.1 KB | `e27f657e38d52887` |
| `geist-mono-cyrillic-normal.woff2` | Geist Mono | cyrillic | normal | 12.6 KB | `75b3bedbebc35f34` |
| `geist-mono-symbols2-normal.woff2` | Geist Mono | symbols2 | normal | 5.8 KB | `d67e4a94ba498635` |
| `geist-mono-vietnamese-normal.woff2` | Geist Mono | vietnamese | normal | 7.5 KB | `16e1d48b6dd29eb2` |
| `geist-mono-latin-ext-normal.woff2` | Geist Mono | latin-ext | normal | 14.4 KB | `745994b5cd950ec2` |
| `geist-mono-latin-normal.woff2` | Geist Mono | latin | normal | 22.6 KB | `5f3d6ad60f29d6cb` |
| `space-grotesk-vietnamese-normal.woff2` | Space Grotesk | vietnamese | normal | 6.6 KB | `d699664b145bfeec` |
| `space-grotesk-latin-ext-normal.woff2` | Space Grotesk | latin-ext | normal | 18.5 KB | `054c266fbb441ee0` |
| `space-grotesk-latin-normal.woff2` | Space Grotesk | latin | normal | 21.8 KB | `a0d054c4af557de2` |
| `manrope-cyrillic-ext-normal.woff2` | Manrope | cyrillic-ext | normal | 2.5 KB | `347c589d57130c68` |
| `manrope-cyrillic-normal.woff2` | Manrope | cyrillic | normal | 14.0 KB | `93bef303b8220d2f` |
| `manrope-greek-normal.woff2` | Manrope | greek | normal | 9.1 KB | `6b478f45d63e1835` |
| `manrope-vietnamese-normal.woff2` | Manrope | vietnamese | normal | 8.2 KB | `ddbf28cebf2fbbf8` |
| `manrope-latin-ext-normal.woff2` | Manrope | latin-ext | normal | 14.9 KB | `27eccb1f8944bc26` |
| `manrope-latin-normal.woff2` | Manrope | latin | normal | 23.9 KB | `8bd97e6bbbc1f602` |
| `inter-cyrillic-ext-normal.woff2` | Inter | cyrillic-ext | normal | 25.2 KB | `fccca918fea40089` |
| `inter-cyrillic-normal.woff2` | Inter | cyrillic | normal | 18.3 KB | `aebf2ab4a4ce6810` |
| `inter-greek-ext-normal.woff2` | Inter | greek-ext | normal | 11.0 KB | `a2e2c783ca6f9c20` |
| `inter-greek-normal.woff2` | Inter | greek | normal | 18.6 KB | `46dd4cdca58c26ae` |
| `inter-vietnamese-normal.woff2` | Inter | vietnamese | normal | 10.0 KB | `8db00ff46c67b22c` |
| `inter-latin-ext-normal.woff2` | Inter | latin-ext | normal | 83.3 KB | `a28eb6d3ccb534ae` |
| `inter-latin-normal.woff2` | Inter | latin | normal | 47.3 KB | `c940764593d0fe5d` |
| `jetbrains-mono-400-cyrillic-ext-normal.woff2` | JetBrains Mono | cyrillic-ext | normal | 1.1 KB | `d2c25018631e0085` |
| `jetbrains-mono-400-cyrillic-normal.woff2` | JetBrains Mono | cyrillic | normal | 5.2 KB | `4188276a58108d04` |
| `jetbrains-mono-400-greek-normal.woff2` | JetBrains Mono | greek | normal | 4.2 KB | `0164d0c055dced93` |
| `jetbrains-mono-400-vietnamese-normal.woff2` | JetBrains Mono | vietnamese | normal | 3.8 KB | `61f80dfe8d21d3f7` |
| `jetbrains-mono-400-latin-ext-normal.woff2` | JetBrains Mono | latin-ext | normal | 7.2 KB | `d5f407e281857905` |
| `jetbrains-mono-400-latin-normal.woff2` | JetBrains Mono | latin | normal | 20.7 KB | `d3dcdccdaba31643` |
