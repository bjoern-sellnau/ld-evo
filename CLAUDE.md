# Projekt-Regeln für AI-Assistenten (loona! designs · ld-evo)

Diese Datei lesen Claude Code & Co. automatisch. Sie beschreibt, wie in diesem Repo gearbeitet wird.
Ausführlich und interaktiv: **LD Flow → Guide** (`/flow/guide`).

## Grundsätze

- **Quellen prüfen, nichts erfinden.** Formen, Farben, Maße, Texte kommen aus den Handoffs in `design/` und `docs/`
  (Prototypen `*.dc.html`, READMEs mit Nachträgen). Bei Widerspruch gilt der Prototyp; Abweichungen im Code kommentieren.
- Kommunikation und Kommentare auf **Deutsch**.
- Kleine, überprüfbare Schritte; nach jeder Änderung `npm run typecheck && npm test`
  (vor dem Push auch `npm run lint && npm run format:check` — die CI prüft alles, siehe `.github/workflows/ci.yml`).

## Architektur in einem Satz je Teil

- `src/app/(main)` Site (Next 16 App Router), `src/app/(flow)` CMS „LD Flow.“, `src/app/(orbit)` Shader-Wallpapers —
  drei getrennte Root-Layouts.
- `src/site/*` Client-Komponenten der Site (Einstellungen per localStorage, View Transitions, Glas, Hero-Engine).
- `src/cms/*` Schema, SQLite (`node:sqlite`), Auth, Datenzugriff (`repo.ts`), Server Actions (`actions.ts`).
- `src/widgets/*` Baukasten-Widgets (`defineWidget`), Registry wird generiert (`npm run widgets`).
- `content/*.ts` Startinhalte (1:1 aus den Prototypen), danach lebt der Inhalt in der Datenbank.

## Harte Regeln

1. **Generierte Dateien nie von Hand ändern**, sondern den Generator: `src/site/hero/engine/heroEngine.js`
   (`scripts/extract-hero-engine.mjs`), `src/orbit/*` (`scripts/extract-orbit.mjs`), `src/site/splash/sketchMarkup.ts`,
   `content/journey.ts`, `src/widgets/index.ts` (`scripts/gen-widgets.mjs`), `public/embed/ld-countdown.*`
   (`scripts/build-embed.mjs` — nach Änderungen an der Countdown-Uhr `npm run embed`), `src/fonts/*`
   (`scripts/sync-fonts.mjs` — Schriftdateien, CSS und README; `npm run fonts`).
2. **Widgets** (`src/widgets/*.tsx`): kein `'use client'`, kein `createContext`/`useState` direkt — Hooks nur aus
   Client-Modulen (`useSite`, `useContent`). Texte mit `<EText path={`${path}.feld`} …/>` für WYSIWYG.
3. **Sicherheit:** SQL nur mit Prepared Statements (`?`), nie String-Verkettung. Jede Funktion in `src/cms/repo.ts`
   prüft `requireUser()` selbst. Bewusste Ausnahmen ohne Login liegen außerhalb von `repo.ts` und sind
   einzeln abgesichert: `contact.ts` (öffentliches Kontaktformular), `stats.ts` (cookiefreier Zähler, nur Summen),
   `scheduler.ts` und `maintenance.ts` (nur per geheimem Cron-Header), `errors.ts` (Fehler-Eingang, schreibt nur),
   Passwort-Reset in `auth.ts`. Kein `dangerouslySetInnerHTML` mit Nutzerinhalten; Rich Text bleibt JSON.
   Links über `isSafeHref`, Medien über `isSafeMediaSrc`.
4. **Keine Scroll-Locks auf `body`**, echte `<button>`s, `prefers-reduced-motion`/„Animationen aus“ respektieren,
   Kontrast ≥ 4.5:1.
5. Neue Inhaltsfelder: Schema (`src/cms/schema.ts`) → Typ (`content/*.ts` bzw. `src/cms/types.ts`) → Darstellung;
   der Test „Startinhalte bestehen das Schema“ muss grün bleiben. Startinhalte immer auch in `content/en/*.ts`
   (gleiche Struktur/IDs — Test „Englische Startinhalte“).
6. **Mehrsprachigkeit:** Interne Pfade im Code und in Daten immer **kanonisch deutsch** (`/ueber-mich`) — Links über
   `useHref()`/`<LocalLink>`, Navigation über `navigate()` (übersetzen selbst, Routentabelle `src/site/i18n/locale.ts`).
   Sichtbare UI-Texte der Site nur über `useT()` aus `src/site/i18n/dict.ts` (DE + EN). Neue Seiten: Fabrik in
   `src/site/routes.tsx`, dünne Route-Dateien unter `src/app/(main)/(site)` **und** `src/app/(en)/en`.
7. **Schriften** liegen im Repo (`src/fonts/`), eingebunden mit `next/font/local` — kein `next/font/google` (der Build
   soll ohne Netz laufen). next/font vergibt eigene Familiennamen: im CSS die Variablen (`--ld-font-sans`,
   `--ld-font-mono` …) nehmen, im Canvas `monoCanvas` aus `src/site/fonts.ts`; nie „JetBrains Mono“ ausschreiben.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklung (generiert vorher die Widget-Registry) |
| `npm run build && npm start` | Produktion (Node ≥ 22.13, Datenordner `data/` bzw. `LDFLOW_DB`) |
| `npm run typecheck` · `npm test` | TypeScript · Unit-Tests (Vitest) |
| `npm run lint` · `npm run format:check` | ESLint (inkl. Projektregeln: Widgets, `requireUser`, festes SQL, `no-danger`) · Prettier |
| `npm run test:visual` | Pixeltests der Logo-Komponenten |
| `npm run test:e2e` | LD-Flow-Durchlauf gegen laufenden Server mit frischem Build + frischer DB (Anleitung im Dateikopf) |
| `npm run test:a11y` | Barrierefreiheit (axe, WCAG 2.2 AA): Site Desktop + Mobil, hell/dunkel; LD Flow angemeldet |
| `npm run test:pages` | Pixelvergleich der Hauptseiten, Desktop + Mobil (`UPDATE=1` erneuert die lokalen Referenzbilder bewusst; die der CI per Actions → CI → „Referenzbilder erneuern“) |
| `npm run test:perf` | Ladezeit mobil (LCP, CLS, TBT, Datenmenge) gegen Budgets |
| `npm run format` | Prettier |
| `npm run embed` | Eigenständige Countdown-Uhr für andere Seiten bauen (`public/embed/`, siehe `docs/LD-FLOW.md` → Countdown außerhalb der Site) |
| `npm run fonts` | Schriftdateien neu von Google Fonts nach `src/fonts/` holen (nur bei neuer Schrift oder neuem Schnitt; siehe `src/fonts/README.md`) |
| `npm run backup` | Datenbank im Betrieb sichern + prüfen, Aufbewahrung (`docs/LD-FLOW.md` → Sicherung) |
