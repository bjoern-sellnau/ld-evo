# LD Flow. — CMS für loona-designs

LD Flow ist das in die Site eingebaute CMS: WYSIWYG-Bearbeitung auf der echten Seite, Entwürfe und Veröffentlichen,
Versionen, Mediathek, frei anlegbare Seiten mit Seitentypen (Templates) sowie Anmeldung mit Rollen.

- Admin: **`/flow`** (eigenes Root-Layout, nie indexiert)
- Entwurfsvorschau: `/flow-preview/<collection>/<id>` (nur angemeldet, sonst 404)
- Medien: `/media/<id>` (mit `?w=640|1280|2400` die verkleinerte WebP-Variante, sonst das Original)
- Frei angelegte Seiten: `/<kennung>`
- Passwort vergessen: `/flow/forgot`, Einmal-Link `/flow/reset?token=…`
- Kontaktformular-Eingang: `POST /api/contact` · Zeitplan-Takt: `POST /flow-cron` (nur mit geheimem Header)
- Besucherzähler: `POST /api/hit` (cookiefrei) · Suchmaschinen: `/sitemap.xml`, `/robots.txt`, Vorschaubilder je Projekt/Artikel

## Architektur

| Schicht | Datei | Aufgabe |
| --- | --- | --- |
| Inhaltsmodell | `src/cms/schema.ts` | Collections, Singletons, Seitentypen, Blöcke, Feldtypen, Validierung, Rich Text (JSON) |
| Speicher | `src/cms/db.ts` | SQLite über das in Node eingebaute `node:sqlite`; Migrationen; Erststart übernimmt `content/*.ts` |
| Anmeldung | `src/cms/auth.ts` | scrypt-Passwörter, Sessions in der DB (nur SHA-256 des Tokens), Rate-Limit, Rollen, Setup-Token |
| Datenzugriff | `src/cms/repo.ts` | Entwurf/Veröffentlichen/Versionen/Medien/Nutzer — **jede Funktion prüft Anmeldung und Rolle selbst** |
| Server Actions | `src/cms/actions.ts` | dünne Hüllen um `repo.ts` + `revalidatePath('/', 'layout')` nach Live-Änderungen |
| Site-Anbindung | `src/cms/content.ts`, `src/site/content/ContentProvider.tsx` | Site-Layout lädt die veröffentlichten Inhalte einmal und gibt sie per Context an die Seiten |
| WYSIWYG | `src/site/cms/editing.tsx`, `PreviewClient.tsx` | `EText`/`ERich` machen Texte in der Vorschau editierbar; ohne Editor rendern sie exakt den bisherigen Text |
| Admin-UI | `src/app/(flow)/…`, `src/cms/ui/*` | Dashboard, Listen, Editor (Formular + Live-Vorschau), Mediathek, Nachrichten, Nutzer, Konto |
| Veröffentlichen/Zeitplan | `src/cms/publish.ts`, `scheduler.ts`, `src/instrumentation.ts` | gemeinsamer Kern `commitPublish()`; Minutentakt veröffentlicht geplante Entwürfe |
| Medien | `src/cms/media.ts`, `src/cms/ui/imageVariants.ts` | Browser rechnet WebP-Varianten, Server prüft sie (Magic Bytes + WebP-Kopf), Site setzt `srcset` |
| Mail/Kontakt | `src/cms/mail.ts`, `src/cms/contact.ts` | optionaler SMTP-Versand; öffentlicher Eingang des Kontaktformulars (Spam-Schutz) |

**Datenfluss beim Bearbeiten:** Formular links ↔ Vorschau-iframe rechts per `postMessage` (nur gleicher Ursprung).
Jede Änderung wird nach 1,2 s als Entwurf gespeichert (⌘S/Strg+S sofort). „Veröffentlichen“ validiert vollständig,
legt die bisherige Live-Fassung als Version ab (max. 30) und erneuert die statisch erzeugte Site.

**Was ist editierbar:** Startseite (Hero-Texte, Rollen, Featured), Über mich (Texte, Werkzeuge, Skills, Zertifikate,
Bilder, Stationen mit Projekten — Rail und Bilder leiten sich daraus ab), Navigation (inkl. eigener Seiten und
externer Links), Impressum & Datenschutz, Projekte & Labs, .Tech-Artikel, Meine Reise (Stationen, Zwischenschritte
mit eigenen Einblick-Bildern) und frei angelegte Seiten. Neue Singletons/Felder ergänzt `backfillSingletons()` auch in
bestehenden Datenbanken (additiv). Im Code bleiben die Struktur der festen Seiten, die mobile Tab-Leiste und die Gestaltung.

**Gleichzeitiges Bearbeiten:** Speichern prüft den bekannten Stand; hat jemand anders dazwischen gespeichert, wird
nicht überschrieben (Banner mit Person/Zeit, „Neu laden“ oder bewusst „Trotzdem speichern“). **Versionen** lassen sich
mit dem aktuellen Stand vergleichen (feldweise, Texte wortweise). **Mediathek:** Suche, „Verwendet in“, Löschschutz,
Varianten für ältere Uploads nachrüsten. **Statistik:** cookiefrei, nur Summen je Tag/Seite und Herkunfts-Domain; ohne
IP, Cookies oder Kennungen; DNT/GPC werden respektiert; eigene Aufrufe pro Browser abschaltbar.

**Planen:** „Planen …“ im Editor prüft vollständig und speichert den Entwurf mit Zeitpunkt; das Dashboard listet
Geplantes. Spätere Entwurfsänderungen gehen mit. Ist der Entwurf zum Zeitpunkt ungültig, bleibt er Entwurf.

## Betrieb

- **Node ≥ 22.13** (für `node:sqlite`; die Warnung „ExperimentalWarning: SQLite“ ist unkritisch, `NODE_NO_WARNINGS=1` blendet sie aus).
- Start als Node-Server: `npm run build && npm start`, oder als Container (`Dockerfile`, `compose.yaml` mit Caddy) —
  Schritt für Schritt in **[DEPLOY.md](DEPLOY.md)**. Ein statischer Export ist mit CMS nicht möglich.
- **Persistentes Verzeichnis** für die Datenbank: standardmäßig `./data/flow.db`, sonst `LDFLOW_DB=/pfad/flow.db`.
  Sie enthält alles inkl. Medien; Sicherung siehe unten. `data/` ist in `.gitignore`.
- **HTTPS** verwenden; Cookies sind in Produktion `Secure`. Nur für Tests ohne TLS: `LDFLOW_INSECURE_COOKIES=1`.
- Hinter einem Reverse-Proxy muss dieser `X-Forwarded-For` setzen (für das Rate-Limit). LD Flow wertet den **letzten**
  Eintrag aus (den der eigene Proxy anhängt) — den App-Port daher nie direkt ins Netz stellen.
- **Überwachung:** `GET /health` (200/503), **Fehler**-Eingang für Admins (Serverfehler gebündelt, optional Mail),
  stündliches Aufräumen abgelaufener Sitzungen, Reset-Links, Sperr-Einträge und verwaister Bildvarianten.

| Variable | Zweck |
| --- | --- |
| `LDFLOW_DB` | Pfad der SQLite-Datei (Standard `./data/flow.db`) |
| `LDFLOW_SETUP_TOKEN` | optional: festes Setup-Token statt der generierten Datei |
| `LDFLOW_INSECURE_COOKIES` | `1` = Cookies ohne `Secure` (nur lokal/Tests) |
| `LDFLOW_PUBLIC_URL` | öffentliche Adresse, z. B. `https://loona-designs.de` — Basis für Links in Mails, Canonical, hreflang, Sitemap und Vorschaubilder (zur Laufzeit gelesen; nie aus dem Host-Header) |
| `LDFLOW_SMTP_URL` | Mailversand: `smtps://nutzer:pass@host:465` oder `smtp://…:587` (STARTTLS erzwungen) |
| `LDFLOW_MAIL_FROM` | Absender, z. B. `LD Flow <flow@loona-designs.de>` |
| `LDFLOW_CONTACT_TO` | optional: Benachrichtigung über neue Kontakt-Nachrichten |
| `LDFLOW_ALERT_TO` | optional: Mail bei neuen Serverfehlern (je Fehler höchstens einmal am Tag, max. 10/Stunde) |
| `LDFLOW_PROXY_HOPS` | Anzahl eigener Proxys vor der App (Standard `1`; `0` = nur `X-Real-IP`) |
| `LDFLOW_TZ` | Zeitzone für Zeitangaben im Dashboard (Standard `Europe/Berlin`) |
| `LDFLOW_SCHEDULER` | `0` = internen Minutentakt aus (externer Cron ruft `POST /flow-cron` mit Header `x-ldflow-cron`) |
| `LDFLOW_CRON_SECRET` | festes Geheimnis für den externen Cron (sonst zufällig je Prozess) |
| `LDFLOW_SCHEDULER_INTERVAL_MS` | Takt in ms (Standard 60000; E2E nutzt 2000) |
| `LDFLOW_SECRET_KEY` | Schlüssel für die verschlüsselten 2FA-Geheimnisse (sonst `flow-secret.key` neben der DB — getrennt sichern!) |

### Sicherung

`npm run backup` sichert die Datenbank im laufenden Betrieb (`VACUUM INTO`, konsistent inkl. WAL), prüft die Kopie
(`integrity_check`, Schema-Version) und behält die neuesten Stände. Schlägt die Prüfung fehl, endet das Skript mit
Fehlercode und die Kopie wird verworfen.

| Variable | Zweck |
| --- | --- |
| `LDFLOW_BACKUP_DIR` | Zielordner (Standard `backups/` neben der DB — besser ein anderes Laufwerk/Volume) |
| `LDFLOW_BACKUP_KEEP` | Anzahl aufbewahrter Stände (Standard 14) |
| `LDFLOW_BACKUP_KEY_DIR` | eigener Ordner für `flow-secret.key` — **nicht** neben den DB-Sicherungen |

Nächtlich per cron (Pfade anpassen; Node ≥ 22.13 im `PATH`):

```cron
15 3 * * * cd /srv/ld-evo && LDFLOW_DB=/srv/data/flow.db LDFLOW_BACKUP_DIR=/mnt/backup/ldflow LDFLOW_BACKUP_KEY_DIR=/root/ldflow-key npm run -s backup >> /var/log/ldflow-backup.log 2>&1
```

Die Sicherungen zusätzlich außer Haus kopieren (z. B. `rclone`/`restic`), den Schlüssel getrennt davon aufbewahren.
**Wiederherstellen:** Server stoppen, Sicherung als `flow.db` ablegen, `flow.db-wal`/`flow.db-shm` löschen, Server starten.
Fehlt `flow-secret.key` (bzw. `LDFLOW_SECRET_KEY`), funktioniert alles außer 2FA — Betroffene richten sie neu ein
(Admin: **Nutzer → 2FA zurücksetzen**).

Ohne Mailversand funktioniert „Passwort vergessen“ weiterhin über Admins: **Nutzer → Reset-Link** erzeugt einen
Einmal-Link (1 h), der auf sicherem Weg weitergegeben wird.

### Einrichtung

1. Server starten → `/flow` leitet zu `/flow/setup`.
2. Setup-Token aus `data/flow-setup-token.txt` (Datei nur für den Server-Betreiber lesbar) bzw. `LDFLOW_SETUP_TOKEN` eingeben.
3. Admin anlegen (Passwort ≥ 10 Zeichen). Die Token-Datei wird danach gelöscht; Setup ist nur ohne Nutzer möglich.

## Sicherheit

- Passwörter: scrypt (N 16384, r 8, p 1), Salt je Passwort, Vergleich in konstanter Zeit; unbekannte E-Mails
  werden gleich lang geprüft (keine Nutzer-Enumeration).
- Sessions: 256-Bit-Zufallstoken im `HttpOnly`/`SameSite=Lax`-Cookie mit Präfix `__Host-` (in Produktion), in der DB
  nur der Hash; 7 Tage gleitend; Logout, Passwortwechsel und Sperren beenden Sessions serverseitig. Unter „Mein Konto“
  stehen alle angemeldeten Geräte; einzeln oder „überall sonst“ abmelden.
- Zwei-Faktor (je Konto, „Mein Konto“): TOTP nach RFC 6238 (Testvektoren als Unit-Test), QR-Code + Schlüssel,
  10 Wiederherstellungscodes (nur Hash, je einmal). Nach dem Passwort ein 5-Minuten-Zwischenschritt (max. 5 Codes),
  erst dann die Sitzung; Codes sind nicht wiederverwendbar. Geheimnisse AES-256-GCM-verschlüsselt, Schlüssel außerhalb
  der DB. Admins können 2FA zurücksetzen (Telefon verloren); ein Passwort-Reset meldet bei aktiver 2FA nicht direkt an.
  Unter „Nutzer“ lässt sich 2FA für alle verpflichtend machen: Konten ohne 2FA kommen dann nur noch an „Mein Konto“.
- Content-Security-Policy: LD Flow und Vorschau mit Nonce je Request und `'strict-dynamic'` (`src/proxy.ts`,
  `src/cms/csp.ts`) — nur Skripte mit Nonce laufen. Die öffentliche Site ist statisch vorgerendert; Nonces würden
  Static/ISR abschalten (Next-Doku), daher dort eine Grundpolicy: nur eigene Skripte (mit `'unsafe-inline'`), kein
  `<object>`, `base-uri`/`form-action` nur eigene Seite.
- Brute-Force: 5 Fehlversuche je E-Mail+IP bzw. 20 je IP → 15 Minuten Sperre.
- Rollen: **Admin** (alles, Nutzerverwaltung, Löschen), **Redaktion** (Inhalte, Medien). Der letzte Admin kann
  sich nicht aussperren.
- CSRF: Server Actions prüfen Origin gegen Host (Next); Mutationen laufen ausschließlich über Actions.
- XSS: Rich Text ist strukturiertes JSON und wird über React gerendert (kein `innerHTML`); Links nur
  `https`, `mailto`, `tel`, relativ oder Anker. Uploads werden an den Magic Bytes erkannt (PNG, JPEG, GIF, WebP,
  AVIF, MP4, WebM — kein SVG) und mit `nosniff` + `sandbox`-CSP ausgeliefert.
- Clickjacking: `frame-ancestors 'self'` für die Site (nötig für die Vorschau), `'none'` für `/flow`.
- Passwort vergessen: Einmal-Link (256 Bit, 1 h, in der DB nur SHA-256); gleiche Antwort und Laufzeit mit oder ohne
  Konto (Mail wird nicht abgewartet); Rate-Limit je IP und E-Mail; danach werden alle Sessions beendet.
- Kontaktformular: nur JSON ≤ 20 KB, Origin-Prüfung, Honeypot, Mindest-Ausfülldauer, 5 Nachrichten je IP in 15 min;
  gespeichert wird ohne IP. Nachrichten erscheinen nur als Text (kein HTML).
- Zeitplan-Route: nur mit geheimem Header (Vergleich über Hashes in konstanter Zeit), sonst 404.

## Neuen Seitentyp anlegen

1. In `src/cms/schema.ts` → `PAGE_TEMPLATES` einen Eintrag mit `id`, `label`, `description` und `fields` ergänzen
   (Feldtypen: `text`, `textarea`, `richtext`, `color`, `select`, `boolean`, `number`, `url`, `media`, `gallery`,
   `strings`, `paragraphs`, `list`, `blocks`, `relations`; `inline: true` = in der Vorschau direkt editierbar).
2. In `src/site/cms/PageRenderer.tsx` die Darstellung ergänzen; Texte mit `<EText path="feld" value={…} />` bzw.
   `<ERich …/>` auszeichnen, damit sie WYSIWYG-editierbar sind.
3. Neue Blocktypen: `BLOCKS` in `schema.ts` + `BlockView` in `PageRenderer.tsx`.

Formular, Validierung, Speichern und Vorschau ergeben sich automatisch aus der Definition.

## Story-Seiten (Projekte im Layout „Story“)

Projekte haben zwei Detailseiten-Layouts (Feld `layout`): **Case Study** (Kapitel 01–06, Prototyp) und **Story** — eine
Scroll-Erzählung aus Widgets im Feld `story` (Typ `blocks`), gebaut in der Vorschau wie jede andere Seite.

- Darstellung: `src/site/pages/StoryPage.tsx` (Abschluss mit verwandten Projekten wie die Case Study).
- Widgets: `src/widgets/story-*.tsx` (Gruppe „Story“: Auftakt, Szene, Scrollytelling, Feature-Kacheln, Wort für Wort,
  Laufband, Seitwärts, Zahlen, App-Feature); Bausteine in `src/site/story/` (Bewegung `motion.ts`, Einblenden
  `Reveal.tsx`, nachgebaute App-Screens `MockScreen.tsx`). Auswahl-Listen in `options.ts` (ohne `'use client'`, weil der
  Server sie zur Validierung liest).
- Bewegung nur mit „Animationen“ an und ohne `prefers-reduced-motion`; Scroll-Fortschritt läuft als CSS-Variable `--p`
  ohne React-Render pro Frame. Sticky-Inhalte (Scrollytelling, Seitwärts) brauchen Vorfahren ohne `overflow: hidden`
  (Szenen nutzen `overflow: clip`).
- Ladezeit: Abschnitte ab dem zweiten bekommen `content-visibility: auto`, Screens im Scrollytelling entstehen erst kurz
  vor ihrem Schritt (Budget `/labs/ldbuddy` in `npm run test:perf`).
- **Breite / Widescreen:** `SitePage` setzt je Ansicht (Desktop, Wide mit Seitenleiste, Wide 2 mit Icon-Leiste, mobil)
  die freie Fläche neben dem Inhalt als CSS-Variablen `--bl`/`--br` (bis Bildschirm- bzw. Leistenrand) und `--wl`/`--wr`
  (maßvolle Verbreiterung, je ≤ 160 px). Auftakt, Laufband und Seitwärts laufen randlos; Szenen haben die Breite
  „Inhalt“, „Breit“ (Standard) oder „Voll“. Rein per CSS — kein Messen, kein Layout-Sprung.
- **Eigene Marke im Menü:** Projekt-Felder `brand` (Loona-Produkt `buddy`/`flow`/`nova`/`ivy` oder `eigenes`),
  `brandLogo` (Bild bei „eigenes“), `brandName` (optionaler Text, einzeilig — nur das Zeichen + Name, kein Lockup) und
  `homeLabel` (frei wählbar, z. B. „Loona! Designs“ oder „Hallo“; leer = „Loona! Designs“). Auf der Story-Seite gleitet
  das LD-Logo hinaus und die Marke herein, der Menüpunkt mit `homeLabel` übernimmt den Weg zur Startseite (`src/site/nav/BrandSwap.tsx`, `storyBrand.ts`; Pille,
  Seitenleiste, Icon-Leiste, mobil). Zurück auf anderen Seiten läuft es umgekehrt.
- **App-Galerie** (`story-gallery`, `src/site/story/Gallery.tsx`): alle Ausführungen einer App — Desktop, Telefon,
  Browser, Chrome-/Safari-Erweiterung (Popup), Seitenleiste — als Register (Umschalter, Pfeiltasten) oder Raster.
- Beispiele **LD Buddy**, **COE**, **LD NotchBuddy**, **LD Beyond** (`content/projects.ts`, `content/en/projects.ts`);
  bestehende Installationen bekommen sie einmalig über `seedAdditions` in `src/cms/db.ts` (meta `seed_ldbuddy`,
  `seed_coe`, `seed_notchbuddy`, `seed_ldbeyond`; gelöscht bleibt gelöscht).

## Landing Page „Welcome“ (`/welcome`, `/en/welcome`)

- Zeigt zuerst die **alte Website** als Screenshot und verwandelt sie dann in die neue Startseite, die darunter schon
  gerendert liegt (`src/site/welcome/Welcome.tsx`, Route `welcomeRoute` in `src/site/routes.tsx`, nicht indexiert).
- Pflege in LD Flow → Startseite: „Welcome: Screenshot der alten Website“ (Bild), „Welcome: Effekt“ (Kacheln, Glitch,
  Pixel, Welle, Risse, Brennen, Countdown-Tür, Migration, Zufall), „Welcome: Hinweis“. Ohne Screenshot direkt die Startseite.
- Besucher können den Effekt selbst wählen: Einstellungen → „Welcome-Effekt“ (Standard „Wie in LD Flow“).
  Reihenfolge: `?effekt=…` > Einstellung > LD Flow. Risse/Brennen/Tür: `src/site/welcome/effects.tsx` (Canvas).
- Startwert: Bildschirmfoto der bisherigen Startseite (`public/welcome/alte-startseite.webp`, aufgenommen von
  loona-designs.de/startseite.htm bei 1440 × 900, 2×; Tahoma dabei durch DejaVu Sans ersetzt);
  bestehende Installationen bekommen es einmalig über `seedWelcome` in `src/cms/db.ts` (meta `seed_welcome`).
- Ablauf: alte Seite ~3 s (oder Klick auf „Zur neuen Website“), Effekt, danach steht die Adresse auf `/` (Neu-Laden
  spielt nicht erneut). „Überspringen“ bzw. Esc beendet sofort; ohne Bewegung nur kurzes Überblenden; kein Splash.
- **Migration** (Standard der Startinhalte seit 30.10.2026, `src/site/welcome/Migrate.tsx`, ca. 25 s): Über der alten
  Seite öffnet sich das Terminal (Renderer `welcomemigrate` in `src/site/hero/extra/build.ts`, Optik wie Live-Build):
  `cd ../ld-beyond`, `npm run migrate` mit Sicherung, Rückfrage, Import und Serverstart; dann schließt das Fenster, die
  alte Seite schaltet ab wie ein Röhrenfernseher, Boot-Code, „ld beyond.“ — und die neue Startseite steht.
- Ausprobieren: `/welcome?effekt=kacheln|glitch|pixel|welle|risse|brand|tuer|migrate`.

## Widget „Countdown“

Die Uhr der beiden Countdown-Teaser als Baustein für jede Seite (`src/widgets/countdown.tsx`, Darstellung
`src/site/hero/CountdownStage.tsx`, dieselbe Uhr wie der Countdown-Hero der Startseite: `CountdownHero.tsx` → `CountdownView`).

- **Fassung** (Werkzeugleiste): „LD Beyond“ (blau, 06.09.2027) oder „20 Jahre“ (orange, 03.09.2027) — Ziel, Farbe und Texte
  wie im Hero-Modus und im Teaser. Titel, Zeile, Ziel (`06.09.2027` oder `2027-09-06 18:30`, deutsche Zeit) und Farbe
  lassen sich im Formular überschreiben; leer = Vorgabe der Fassung. Ein nicht lesbares Ziel meldet die Vorschau.
- **Teaser davor** (optional): die Teaser-Fassung „Uhr bleibt“ aus dem Branch `reel` (`trailer/loona-trailer-…-countdown-uhr-…mp4`,
  dort neu rendern mit `GENRE=countdown UHR=bleibt node render.mjs 60 kb de`) in die Mediathek laden und im Widget wählen.
  Das Video endet auf seiner Uhr; die echte Uhr steht von Anfang an deckungsgleich darunter (Lage und Größe sind auf das letzte
  Bild des Films abgeglichen), das Video blendet aus und sie übernimmt. Die Ziffern springen dabei vom festen Stand des Films
  auf die wirkliche Restzeit. Kein Autoplay (das Video hat Ton); danach gibt es „Trailer noch einmal“.
- Ohne Video zeigt der Rahmen nur den Kino-Ausschnitt des Films (1920 × 804). „Animationen aus“ und
  `prefers-reduced-motion`: kein Puls, keine Einblendung, die Uhr zählt weiter.

### Countdown außerhalb der Site (eigenständige React-App)

Dieselbe Uhr gibt es ohne LD Flow zum Einbauen in jede andere Seite — gebaut aus denselben Quelldateien
(`src/site/hero/CountdownFrame.tsx`, `CountdownClock.tsx`, `countdown.ts`, `countdown.module.css`, `countdownText.ts`;
Einstieg `src/embed/ld-countdown.tsx`). `npm run embed` (`scripts/build-embed.mjs`, Vite) schreibt nach `public/embed/`:

- `ld-countdown.js` — ein Script für beliebige Seiten (React ist enthalten). Es hängt die Uhr an jedes Element mit
  `data-ld-countdown`; Einstellungen als `data-`Attribute (`data-kind`, `data-title`, `data-sub`, `data-date`, `data-color`,
  `data-tick`, `data-round`, `data-video`, `data-poster`, `data-video-label`, `data-lang`, `data-animations`). Von Hand:
  `LdCountdown.mount(element, { … })` → `{ update, unmount }`; später eingefügte Elemente: `LdCountdown.scan()`.
- `ld-countdown.esm.js` + `ld-countdown.d.ts` — Modul für React-Projekte (`import { LdCountdown } from './ld-countdown.esm.js'`),
  `react` und `react-dom` kommen vom Projekt.
- `countdown-demo.html` — Beispiele und alle Einstellungen; auf der Site unter `/embed/countdown-demo.html`.

Die Uhr rendert in ein Shadow DOM: Styles der Gastseite greifen nicht hinein. Schriften über CSS-Variablen am Element
(`--ldcd-font`, `--ldcd-font-display`, `--ldcd-font-mono`); die Teaser nutzen Unbounded, Geist und Geist Mono („LD Beyond“)
bzw. Manrope und JetBrains Mono („Über mich“). Die Dateien in `public/embed/` sind generiert und eingecheckt — nach jeder
Änderung an der Uhr `npm run embed`; der Test „Bündel ist aktuell“ vergleicht die Prüfsumme der Quelldateien.

## Tests

- `npm test` — u. a. `tests/unit/cms.test.ts`: alle Prototyp-Inhalte bestehen das Schema verlustfrei; Link-/Rich-Text-
  Filter; scrypt; Upload-Typprüfung.
- `tests/e2e/flow.e2e.mjs` — kompletter Durchlauf gegen eine frische DB (Anleitung im Dateikopf): Zugriffsschutz,
  Setup-Token, WYSIWYG-Sync, Entwurf vs. live, neue Seite, reservierte Kennungen, Navigation, Widgets, Kontaktformular,
  geplantes Veröffentlichen, Bildvarianten, Passwort-Reset, Logout, Sperre. Braucht **frischen Build und frische DB**.

## Mehrsprachigkeit (Deutsch · Englisch)

- **Adressen:** Deutsch an der Wurzel (`/projekte`), Englisch unter `/en` mit englischen Abschnittsnamen
  (`/en/projects`, `/en/about`, `/en/journey`, `/en/imprint`; `labs`/`tech` gleich). Einzelseiten behalten ihren
  Kurznamen. Die eine Routentabelle ist `src/site/i18n/locale.ts` — Links, Navigation, hreflang, Sitemap und der
  Sprachumschalter (Footer, mobiles Menü, Einstellungen) lesen daraus. Pfade werden immer **deutsch** gespeichert
  (z. B. Menüpunkt `/ueber-mich`); die Site übersetzt sie beim Anzeigen.
- **Inhalte:** Jedes Dokument gibt es je Sprache (Tabelle `docs`, Spalte `locale`). Deutsch ist das Original und trägt
  die Struktur (Anlegen, Reihenfolge, Löschen in allen Sprachen); Englisch hat eigenen Entwurf, eigene Live-Fassung,
  Versionen und Zeitplan. Im Editor oben **Deutsch · Original / English**; die Liste zeigt je Eintrag den Stand
  („— fehlt“, „Entwurf“, „Live“, „veraltet“ = Deutsch wurde nach der englischen Veröffentlichung geändert).
  „Aus Deutsch übernehmen“ setzt den englischen Entwurf auf den deutschen Stand (Bilder/Struktur; Texte übersetzen).
- **Rückfall:** Ohne veröffentlichte englische Fassung zeigt `/en` die deutsche — mit `lang="de"` ausgezeichnet und
  `noindex`; die deutsche Seite verweist dann nicht per hreflang auf Englisch, die Sitemap lässt sie aus.
- **Startinhalte:** `content/en/*.ts` ist ein Übersetzungsentwurf (gleiche Struktur/IDs, Test „Englische
  Startinhalte“). Er wird einmalig je Datenbank als ENTWURF angelegt — live erst nach Prüfung. Ausnahme: die
  Menü-Beschriftungen (Navigation) sind UI-Texte und sofort live.
- **UI-Texte** (Buttons, Hinweise, Beschriftungen): `src/site/i18n/dict.ts`, beide Sprachen Pflicht (TypeScript prüft).
  LD Flow selbst bleibt deutsch.

## Offene Punkte

- Mehrere Server-Instanzen: SQLite ist für eine Instanz gedacht; für horizontales Skalieren den Speicher in
  `db.ts`/`repo.ts` auf Postgres umstellen (Schnittstelle bleibt).
- Datenschutzerklärung: den cookiefreien Besucherzähler (Umfang siehe oben) und ggf. das Kontaktformular dort
  erwähnen — die Texte pflegst du in LD Flow unter „Impressum & Datenschutz“.
- Optional später: experimentelles SRI (`experimental.sri`) könnte der Site eine
  strengere Policy ohne `'unsafe-inline'` erlauben — erst prüfen, wenn es stabil ist.
- Englische Übersetzung prüfen: Die Startinhalte liegen als Entwurf in LD Flow (Übersetzungsentwurf, siehe
  „Mehrsprachigkeit“). Auffällig: Die deutsche Datenschutzerklärung hat eine Überschrift „Sicherheitsmaßnahmen“ über
  einem Absatz zur Aktualisierung der Erklärung — im Original prüfen.
- Bildvarianten entstehen im Browser beim Upload; ältere Uploads (vor dieser Funktion) haben keine und werden im
  Original ausgeliefert.
