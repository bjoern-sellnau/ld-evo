/**
 * Erklärungen zu den Einstellungen (Info-„i“ mit Tooltip, neu — nicht im Prototyp). Schlüssel = deutsche Beschriftung,
 * wie sie Row/Toggle im Einstellungs-Panel tragen. Texte beschreiben die Wirkung laut Code (applyBody, navContrast, …).
 */
export const SETTINGS_INFO: Record<string, { de: string; en: string }> = {
  Sprache: {
    de: 'Wechselt die Sprache der Website. Die Adresse springt auf dieselbe Seite in der anderen Sprache.',
    en: 'Switches the language of the site. The address jumps to the same page in the other language.',
  },
  Ansicht: {
    de: 'Aufbau der Seite: Desktop (Menüleiste oben), Mobile (Telefon-Ansicht, auf großen Bildschirmen simuliert), Wide (Glas-Seitenleiste links) oder Wide 2 (schmale Icon-Leiste links).',
    en: 'Page layout: Desktop (menu bar on top), Mobile (phone view, simulated on large screens), Wide (glass sidebar on the left) or Wide 2 (slim icon rail on the left).',
  },
  Gerät: {
    de: 'Rahmen der simulierten Telefon-Ansicht: ohne, Dynamic Island, Kamera-Loch oder Notch. Der Regler ändert Breite bzw. Position.',
    en: 'Frame of the simulated phone view: none, Dynamic Island, punch hole or notch. The slider changes width or position.',
  },
  'iPhone-Höhe (430 × 932)': {
    de: 'Zeigt die Telefon-Simulation in echter iPhone-Größe statt in voller Fensterhöhe.',
    en: 'Shows the phone simulation at real iPhone size instead of the full window height.',
  },
  Darstellung: {
    de: 'Dunkles oder helles Farbschema der ganzen Website.',
    en: 'Dark or light color scheme for the whole site.',
  },
  'Browser-Farbe': {
    de: 'Farbe der Browser-Leiste (theme-color, z. B. Safari auf dem iPhone): Markenfarbe des Logos oder der aktuelle Seitenhintergrund.',
    en: 'Color of the browser bar (theme-color, e.g. Safari on iPhone): the logo’s brand color or the current page background.',
  },
  Akzentfarbe: {
    de: 'Farbe für Hervorhebungen: aktive Menüpunkte, Buttons, Schalter und Links.',
    en: 'Color for highlights: active menu items, buttons, switches and links.',
  },
  Transparenz: {
    de: 'Wie durchsichtig die Glasflächen (Menü, Panels, Karten) sind — von sehr klar bis deckend.',
    en: 'How see-through the glass surfaces (menu, panels, cards) are — from very clear to opaque.',
  },
  'Design-Richtung': {
    de: 'Klassisch zeigt die Site wie bisher. Beyond übernimmt alle Elemente aus dem Entwurf „Path to Beyond“ (Nachtblau, Orb-Hero, Lab-Look …). Mix: jedes Element einzeln an- oder abschalten. Es geht nichts verloren — zurück auf Klassisch genügt.',
    en: 'Classic shows the site as before. Beyond applies every element from the “Path to Beyond” draft (night blue, orb hero, lab look …). Mix: switch each element on or off. Nothing is lost — switching back to Classic is enough.',
  },
  'Farbwelt (Nachtblau)': {
    de: 'Farben aus dem Beyond-Entwurf: tiefes Nachtblau mit blauem Akzent und Glow, hell ein kühles Blaugrau. Eine selbst gewählte Akzentfarbe hat Vorrang.',
    en: 'Colors from the Beyond draft: deep night blue with a blue accent and glow; light mode a cool blue-grey. An accent color you picked takes precedence.',
  },
  'Schrift & Verlauf': {
    de: 'Überschriften in Unbounded, Fließtext in Geist (wie im Entwurf); der Titel im Orb-Hero mit Farbverlauf.',
    en: 'Headings in Unbounded, body text in Geist (as in the draft); the orb hero title with a color gradient.',
  },
  'Raster & Glow': {
    de: 'Feines Blueprint-Raster und ein weicher Lichtschein oben auf jeder Seite.',
    en: 'Fine blueprint grid and a soft glow at the top of every page.',
  },
  'Beyond-Hero': {
    de: 'Startseite im Hero-Layout des Entwurfs (zweispaltig, NEU-Pille, Kennzahlen). Bei „Beyond“ immer mit dem Mond „LD retro“; bei „Mix“ läuft rechts bzw. dahinter die gewählte Hero-Animation — „LD retro“ ist eine davon.',
    en: 'Home page in the draft’s hero layout (two columns, NEW pill, key figures). With “Beyond” always with the “LD retro” moon; with “Mix” the chosen hero animation runs beside or behind it — “LD retro” is one of them.',
  },
  'NEU-Pille': {
    de: 'Kleine Pille über dem Hero-Titel mit Hinweis auf die Labs und deren Anzahl.',
    en: 'Small pill above the hero title pointing to the Labs and how many there are.',
  },
  'Aktuell-Leiste': {
    de: 'Schmale Leiste unter dem Hero: aktuelle Position mit pulsierendem Punkt. Text in LD Flow unter Startseite → Beyond.',
    en: 'Slim bar below the hero: current position with a pulsing dot. Text in LD Flow under Home → Beyond.',
  },
  'Tech-Laufband': {
    de: 'Endlos laufende Zeile mit Technologien; pausiert bei Hover und steht bei „Animationen aus“ still.',
    en: 'Endlessly scrolling row of technologies; pauses on hover and stops when animations are off.',
  },
  Schwerpunkte: {
    de: 'Drei Karten „Woran ich arbeite“ auf der Startseite. Texte in LD Flow unter Startseite → Beyond.',
    en: 'Three “What I work on” cards on the home page. Texts in LD Flow under Home → Beyond.',
  },
  'Kontakt-Box': {
    de: 'Große Box mit Glow am Ende der Startseite, öffnet das Kontaktformular.',
    en: 'Large glowing box at the end of the home page that opens the contact form.',
  },
  'Lab-Look': {
    de: 'Labs und Projekte im Look des Entwurfs: generative Cover (wenn kein Bild da ist), Status mit Puls und Kennzahl-Kacheln über den Labs.',
    en: 'Labs and projects in the draft’s look: generative covers (when there is no image), pulsing status and stat tiles above the Labs.',
  },
  Material: {
    de: 'Stil der Glasflächen: Liquid (Lichtkanten und Lichtbrechung), Glas (klassisches Milchglas) oder Fluent (ruhiger, eckiger, mit feinem Rauschen).',
    en: 'Style of the glass surfaces: Liquid (light edges and refraction), Glass (classic frosted glass) or Fluent (calmer, squarer, with fine noise).',
  },
  'Hero-Animation': {
    de: 'Animierter Hintergrund im großen Bereich oben auf der Startseite. „LD retro“ zeigt den leuchtenden Loona-Mond aus dem Beyond-Entwurf.',
    en: 'Animated background of the large area at the top of the home page. “LD retro” shows the glowing Loona moon from the Beyond draft.',
  },
  'Splash-Animation': {
    de: 'Welche Intro-Animation beim Laden der Website läuft (wenn „Splash-Screen“ an ist). „Terminal“: Ein Terminal startet den Dev-Server und schreibt den sichtbaren Teil der Startseite samt Hero-Animation — danach lädt die Seite mit dieser Hero-Animation; Klick oder Taste überspringt. „Terminal 2“: Auf der Startseite erscheinen die Elemente (Menü, Hero, Zähler, Scroll-Hinweis) schon während des Tippens, sobald ihr Code fertig ist. „Reveal“, „Sweep“ und „Alt → Neu“ sind die Logo-Animationen des Brand-Systems: Das Zeichen baut sich auf und wird zum Schriftzug; der Lade-Sweep; das alte Logo verwandelt sich ins neue (6 s).',
    en: 'Which intro animation plays when the site loads (if “Splash screen” is on). “Terminal”: a terminal starts the dev server and writes the visible part of the home page including the hero animation — then the page loads with that hero animation; click or key skips. “Terminal 2”: on the home page the elements (menu, hero, counter, scroll hint) appear while typing, as soon as their code is done. “Reveal”, “Sweep” and “Old → new” are the logo animations of the brand system: the mark assembles and becomes the wordmark; the loading sweep; the old logo turns into the new one (6 s).',
  },
  'Mobil-Design': {
    de: 'Gestaltung der Telefon-Ansicht: Prototyp, App (Tab-Leiste und Bottom-Sheet), App v2, Editorial (Magazin-Stil) oder Lab (experimentell).',
    en: 'Design of the phone view: Prototype, App (tab bar and bottom sheet), App v2, Editorial (magazine style) or Lab (experimental).',
  },
  'Mobil-Logo': {
    de: 'Wie das Logo oben in der Telefon-Ansicht erscheint: Glas-Pille, Pille mit Schriftzug, App-Kachel oder erst beim Scrollen.',
    en: 'How the logo appears at the top of the phone view: glass pill, pill with wordmark, app tile or only after scrolling.',
  },
  'Negativ-Farbe': {
    de: 'Farbe des Negativ-Logos. „Auto“ passt sie dem Hintergrund an, damit das Logo immer gut lesbar bleibt.',
    en: 'Color of the negative logo. “Auto” adapts it to the background so the logo always stays readable.',
  },
  Favicon: {
    de: 'Symbol im Browser-Tab. Die Auswahl wirkt sofort.',
    en: 'Icon in the browser tab. The choice applies immediately.',
  },
  'Menü-Elemente': {
    de: 'Einzelne Seiten und Werkzeuge in der Menüleiste ein- oder ausblenden. Die Einstellungen bleiben immer über Shift + S erreichbar.',
    en: 'Show or hide individual pages and tools in the menu bar. Settings always stay reachable with Shift + S.',
  },
  'Menü-Abstand': {
    de: 'Innenabstand der Menüleiste für die aktuelle Seite — oben, rechts, unten und links getrennt. Jede Hauptseite merkt sich ihre eigenen Werte; Detailseiten übernehmen die ihrer Liste. In Wide 2 wirken nur oben und unten.',
    en: 'Inner padding of the menu bar for the current page — top, right, bottom and left separately. Each main page keeps its own values; detail pages use those of their list. In Wide 2 only top and bottom apply.',
  },
  'Alle vier gleich': {
    de: 'Koppelt die vier Regler: Verschieben eines Reglers setzt oben, rechts, unten und links auf denselben Wert.',
    en: 'Links the four sliders: moving one sets top, right, bottom and left to the same value.',
  },
  Farbschema: {
    de: 'Knopf in der Menüleiste zum Umschalten zwischen hell und dunkel.',
    en: 'Button in the menu bar to switch between light and dark.',
  },
  Suche: { de: 'Knopf für die Suche (auch mit ⌘K / Strg+K).', en: 'Button for search (also with ⌘K / Ctrl+K).' },
  'Animationen an/aus': {
    de: 'Knopf in der Menüleiste, der alle Animationen pausiert bzw. startet.',
    en: 'Button in the menu bar that pauses or starts all animations.',
  },
  Einstellungen: {
    de: 'Zahnrad für dieses Panel. Ausgeblendet bleibt es per Shift + S erreichbar.',
    en: 'Gear button for this panel. When hidden it stays reachable with Shift + S.',
  },
  Seitenmenü: {
    de: 'Knopf, der das Menü auf breiten Bildschirmen als Seitenleiste links anzeigt.',
    en: 'Button that shows the menu as a sidebar on the left on wide screens.',
  },
  Kontakt: { de: 'Kontakt-Button am Ende der Menüleiste.', en: 'Contact button at the end of the menu bar.' },
  'Zähler-Animation': {
    de: 'Wie der laufende Sekundenzähler auf der Startseite umblättert: schlicht, als Walze oder als Fallblatt.',
    en: 'How the running seconds counter on the home page changes: plain, rolling digits or split-flap.',
  },
  'Tech-Layout': {
    de: 'Darstellung der .Tech-Übersicht: Karten-Raster, Magazin mit Titelgeschichte und Inhaltsverzeichnis oder Blog mit versetzten Kacheln (Masonry) samt Anlesetext und Lesezeit.',
    en: 'Layout of the .Tech overview: card grid, magazine with cover story and table of contents, or blog with staggered tiles (masonry) including excerpt and reading time.',
  },
  'Footer-Marke': {
    de: 'Marke links im Footer: „Loona! Designs“ mit farbigem „!“, einfarbig oder als LD-Logo.',
    en: 'Brand on the left of the footer: “Loona! Designs” with colored “!”, single-colored or as the LD logo.',
  },
  'Footer-Zusatz': {
    de: 'Freier Text hinter der Marke, z. B. „/// the web. my passion“. Leer lassen blendet ihn aus.',
    en: 'Free text after the brand, e.g. “/// the web. my passion”. Leave empty to hide it.',
  },
  Copyright: {
    de: 'Copyright-Zeile in der Mitte des Footers: eine Vorlage wählen oder frei eingeben. Leer lassen blendet sie aus.',
    en: 'Copyright line in the middle of the footer: pick a preset or type your own. Leave empty to hide it.',
  },
  'Footer-Links': {
    de: 'Links rechts im Footer (LinkedIn, GitHub, Impressum, Sprache) als Text oder als Symbole.',
    en: 'Links on the right of the footer (LinkedIn, GitHub, legal notice, language) as text or as icons.',
  },
  'Schluss: Röhren-Monitor aus': {
    de: 'Live-Build: Wenn die Seite fertig gebaut ist, schaltet das Terminal ab wie ein alter Röhren-Monitor — das Bild fällt zu einer hellen Linie zusammen, die zum Punkt schrumpft und verglimmt. Aus: Das Terminal bleibt gedimmt stehen.',
    en: 'Live build: once the page is built, the terminal switches off like an old CRT monitor — the picture collapses into a bright line that shrinks to a dot and fades. Off: the terminal stays, dimmed.',
  },
  'Terminal: Links / Rechts': {
    de: 'Live-Build: wo das Terminal-Fenster waagerecht erscheint (links … rechts). „Default wiederherstellen“ setzt es wieder neben den Hero-Text.',
    en: 'Live build: where the terminal window appears horizontally (left … right). “Restore default” puts it back next to the hero text.',
  },
  'Terminal: Oben / Unten': {
    de: 'Live-Build: wo das Terminal-Fenster senkrecht erscheint (oben … unten). Verschoben wird es etwas kleiner, damit es Platz hat.',
    en: 'Live build: where the terminal window appears vertically (top … bottom). When moved it gets a little smaller so it fits.',
  },
  'Partikel-Logo': {
    de: 'Nur für den Hero „LD-Partikel“: welches Logo die Teilchen formen — das Zeichen, das große LD des Badges, das Bewegte Zeichen (mit Slash), die Wortmarke „loona! designs“, Zeichen + Wortmarke — oder „Loop“: mehrere Logos nacheinander.',
    en: 'LD particles hero only: which logo the particles form — the mark, the big LD of the badge, the moving mark (with slash), the wordmark “loona! designs”, mark + wordmark — or “Loop”: several logos one after another.',
  },
  'Loop-Logos': {
    de: 'Nur bei Partikel-Logo „Loop“: welche Logos die Teilchen nacheinander formen (Schalter) und in welcher Reihenfolge (Pfeile). Mindestens eins bleibt an.',
    en: 'Particle logo “Loop” only: which logos the particles form one after another (switches) and in which order (arrows). At least one stays on.',
  },
  'Loop: Wechsel nach': {
    de: 'Nur bei Partikel-Logo „Loop“: nach wie vielen Sekunden die Teilchen zerstieben und das nächste Logo formen.',
    en: 'Particle logo “Loop” only: after how many seconds the particles scatter and form the next logo.',
  },
  'Countdown-Titel': {
    de: 'Nur für die Countdown-Heros: die große Zeile über der Uhr (höchstens 40 Zeichen, erscheint in Großbuchstaben). Leer = Text der Fassung („LD Beyond.“ bzw. „Bjoern Sellnau“). Ein eigener Text gilt in beiden Sprachen.',
    en: 'Countdown heroes only: the large line above the clock (up to 40 characters, shown in capitals). Empty = the preset text (“LD Beyond.” or “Bjoern Sellnau”). Your own text is used in both languages.',
  },
  'Countdown-Zeile': {
    de: 'Nur für die Countdown-Heros: die kleine Zeile zwischen Titel und Uhr (höchstens 60 Zeichen). Leer = Text der Fassung („Die neue Website“ bzw. „20 Jahre Erfahrung“). Ein eigener Text gilt in beiden Sprachen.',
    en: 'Countdown heroes only: the small line between title and clock (up to 60 characters). Empty = the preset text (“The new website” or “20 years of experience”). Your own text is used in both languages.',
  },
  'Countdown-Ziel': {
    de: 'Nur für die Countdown-Heros: Datum und Uhrzeit, bis zu denen die Uhr herunterzählt — in deutscher Zeit, für alle Besucher derselbe Augenblick. Das Datum selbst wird nicht angezeigt, nur die laufende Restzeit.',
    en: 'Countdown heroes only: date and time the clock counts down to — in German time, the same instant for every visitor. The date itself is not shown, only the time remaining.',
  },
  'Countdown-Farbe': {
    de: 'Nur für die Countdown-Heros: Farbe der Leuchtziffern und des Scheins dahinter. Vorgabe: Blau (LD Beyond.) bzw. Orange (20 Jahre).',
    en: 'Countdown heroes only: colour of the glowing digits and the light behind them. Default: blue (LD Beyond.) or orange (20 years).',
  },
  'Uhr tickt (Ton)': {
    de: 'Die Uhr tickt hörbar im Sekundentakt (Vorgabe: an). Browser geben Ton erst nach dem ersten Klick, Tippen oder Tastendruck frei; der Knopf „Ton an/aus“ an der Uhr zeigt den Zustand und schaltet stumm. Außerhalb des Bildes und im Hintergrund-Tab bleibt sie still. Aus = kein Ton und kein Knopf.',
    en: 'The clock ticks audibly once a second (default: on). Browsers only allow sound after the first click, tap or key press; the “Sound on/off” button at the clock shows the state and mutes. It stays silent off-screen and in background tabs. Off = no sound and no button.',
  },
  'Einblendung: Titel': {
    de: 'Nur für die Countdown-Heros: wie die große Zeile über der Uhr erscheint — 13 Abläufe von „Ruhig“ über „Buchstabe für Buchstabe“ und „Entschlüsseln“ bis „Stempel“, oder „Zufall“. Titel, Zeile und Uhr lassen sich getrennt wählen und frei mischen; ein Klick spielt den ganzen Auftritt sofort ab.',
    en: 'Countdown heroes only: how the large line above the clock appears — 13 entrances from “Calm” to “Letter by letter”, “Decode” and “Stamp”, or “Random”. Title, line and clock can be chosen separately and mixed freely; a click plays the whole entrance right away.',
  },
  'Einblendung: Zeile': {
    de: 'Nur für die Countdown-Heros: wie die kleine Zeile zwischen Titel und Uhr erscheint — dieselben 13 Abläufe wie beim Titel, unabhängig davon wählbar. Sie beginnt einen Augenblick nach dem Titel.',
    en: 'Countdown heroes only: how the small line between title and clock appears — the same 13 entrances as the title, chosen independently. It starts a moment after the title.',
  },
  'Einblendung: Uhr': {
    de: 'Nur für die Countdown-Heros: wie die Uhr beim Laden der Seite erscheint — 21 Abläufe von „Einschlag“ (wie in den Teasern) über „Durchrattern“ und „Zusammenbau“ bis „Zündung“, oder „Zufall“ (jedes Mal ein anderer). Ein Klick spielt die Einblendung sofort an der Uhr ab. Mit „Animationen aus“ steht alles ohne Einblendung da.',
    en: 'Countdown heroes only: how the clock appears when the page loads — 21 entrances from “Slam” (as in the teasers) to “Slot machine”, “Assemble” and “Ignition”, or “Random” (a different one each time). A click plays the entrance on the clock right away. With animations off everything simply stands there.',
  },
  'Nur die Uhr': {
    de: 'An = die Uhr steht groß und allein im Hero, wie in den Countdown-Teasern. Aus = der Hero-Text bleibt, die Uhr steht daneben (auf schmalen Bildschirmen darüber).',
    en: 'On = the clock stands large and alone in the hero, as in the countdown teasers. Off = the hero text stays and the clock sits next to it (above it on narrow screens).',
  },
  'Wetter-Vorschau': {
    de: 'Nur für den Wetter-Hero: zeigt eine feste Wetterlage statt des echten Berliner Wetters — zum Testen aller Darstellungen, ohne auf Regen zu warten. „Live“ = echtes Wetter.',
    en: 'Weather hero only: shows a fixed condition instead of the real Berlin weather — to test every look without waiting for rain. “Live” = real weather.',
  },
  Tageszeit: {
    de: 'Wetter-Hero: Tag oder Nacht erzwingen; „Live“ folgt der echten Tageszeit in Berlin.',
    en: 'Weather hero: force day or night; “Live” follows the real time of day in Berlin.',
  },
  'Wind (km/h)': {
    de: 'Wetter-Hero (nach „Wind fest einstellen“): eigene Windstärke statt der gemessenen — bewegt Wolken, Regen und Schnee schneller oder langsamer.',
    en: 'Weather hero (after “Fixed wind”): your own wind speed instead of the measured one — moves clouds, rain and snow faster or slower.',
  },
  'Footer-Logo': {
    de: 'Welche Logo-Variante im Footer steht (bei Footer-Marke „Logo“) — dieselbe Auswahl wie beim Favicon.',
    en: 'Which logo variant the footer shows (with footer brand “Logo”) — the same choice as for the favicon.',
  },
  'Welcome-Effekt': {
    de: 'Wie sich auf /welcome die alte Website in die neue verwandelt: Kacheln, Glitch, Pixel, Welle, Risse, Brennen, Countdown-Tür (20 s), Migration (ein Terminal migriert die alte Seite, dann schaltet sie ab wie ein Röhrenfernseher und die neue bootet — ca. 25 s) oder Zufall. „Wie in LD Flow“ nimmt die Einstellung der Startseite.',
    en: 'How the old website turns into the new one on /welcome: tiles, glitch, pixel, wave, cracks, burn, countdown door (20 s), migration (a terminal migrates the old site, which then switches off like a CRT TV while the new one boots — about 25 s) or random. “As set in LD Flow” uses the home page setting.',
  },
  'Page-Transition': {
    de: 'Animation beim Wechsel zwischen Seiten. „Slash-Wipe“: Die orange Fläche mit der Schräge aus dem Logo fegt über die Seite.',
    en: 'Animation when switching between pages. “Slash wipe”: the orange area with the slant from the logo sweeps across the page.',
  },
  'Detailseiten immer schlicht (Fade)': {
    de: 'Beim Öffnen und Verlassen von Projekt-, Labs- und Artikelseiten immer nur sanft überblenden.',
    en: 'Always use a gentle fade when opening or leaving project, labs and article pages.',
  },
  'Aurora-Preset': {
    de: 'Farbstimmung der Aurora-Animation.',
    en: 'Color mood of the Aurora animation.',
  },
  Farben: {
    de: 'Farbpalette der gewählten Hero-Animation — vorgefertigt oder eigene Farben.',
    en: 'Color palette of the selected hero animation — preset or custom colors.',
  },
  'Hero-Text': {
    de: 'Farbe der Texte im oberen Bereich der Startseite: automatisch, weiß, schwarz, nach Kontrast oder eine eigene Farbe.',
    en: 'Color of the texts in the top area of the home page: automatic, white, black, by contrast or a custom color.',
  },
  'Hero-Text pro Element': {
    de: 'Farbe, Stil, Deckkraft und Schatten einzeln für Titel, Name, Jobtitel, Intro, Job-Leiste und die beiden Buttons.',
    en: 'Color, style, opacity and shadow individually for titles, name, job title, intro, job bar and both buttons.',
  },
  'Schatten-Stärke': {
    de: 'Wie kräftig der Kontrast-Schatten hinter der Menüschrift ist.',
    en: 'How strong the contrast shadow behind the menu text is.',
  },
  'Cinematic-Texte (Matrix)': {
    de: 'Eigene Texte und Schriftgröße für das Matrix-Intro.',
    en: 'Custom texts and font size for the Matrix intro.',
  },
  'Funken-Dichte': { de: 'Wie viele Funken die Feuer-Animation zeigt.', en: 'How many sparks the fire animation shows.' },
  'Rauch-Dichte': { de: 'Wie dicht der Rauch der Feuer-Animation ist.', en: 'How dense the smoke of the fire animation is.' },
  'Rauch-Farbe': { de: 'Farbe des Rauchs der Feuer-Animation.', en: 'Color of the smoke in the fire animation.' },
  'Funken-Farbe': { de: 'Farbe der Funken der Feuer-Animation.', en: 'Color of the sparks in the fire animation.' },
  Größe: { de: 'Größe des Motivs der Hero-Animation.', en: 'Size of the hero animation’s motif.' },
  'Links / Rechts': { de: 'Waagerechte Position des Motivs.', en: 'Horizontal position of the motif.' },
  'Oben / Unten': { de: 'Senkrechte Position des Motivs.', en: 'Vertical position of the motif.' },
  Winkel: { de: 'Neigung bzw. Drehung des Motivs.', en: 'Tilt or rotation of the motif.' },
  'Hintergrund transparent': {
    de: 'Die Hero-Animation ohne eigenen Hintergrund — die Seitenfarbe scheint durch.',
    en: 'The hero animation without its own background — the page color shows through.',
  },
  'Fokus deutlich': {
    de: 'Dicker, kontrastreicher Rahmen um das Element, das gerade per Tastatur ausgewählt ist — leichter zu verfolgen.',
    en: 'Thick, high-contrast ring around the element currently selected via keyboard — easier to follow.',
  },
  'Links unterstreichen': {
    de: 'Links im Text immer unterstreichen, nicht nur an der Farbe erkennbar.',
    en: 'Always underline links in text, not only marked by colour.',
  },
  'High Contrast': {
    de: 'Dunklerer Hintergrund und kräftigere Ränder für bessere Lesbarkeit.',
    en: 'Darker background and stronger borders for better readability.',
  },
  Schatten: { de: 'Schatten unter Karten, Menü und Panels.', en: 'Shadows under cards, menu and panels.' },
  Blur: {
    de: 'Weichzeichnung hinter Glasflächen. Aus: klares Glas, spart Rechenleistung.',
    en: 'Blur behind glass surfaces. Off: clear glass, saves processing power.',
  },
  Refraction: {
    de: 'Lichtbrechung an den Kanten der Glasflächen (Liquid-Glass-Effekt).',
    en: 'Light refraction at the edges of glass surfaces (liquid glass effect).',
  },
  'Auto-Kontrast': {
    de: 'Misst den Hintergrund hinter dem Menü und passt Schrift und Glas an, damit alles lesbar bleibt.',
    en: 'Measures the background behind the menu and adapts text and glass so everything stays readable.',
  },
  'Opposite Color': {
    de: 'Bei sehr hellem bzw. dunklem Hintergrund schaltet das Menü auf das Gegen-Farbschema um.',
    en: 'On a very light or dark background the menu switches to the opposite color scheme.',
  },
  'Kontrast-Schatten': {
    de: 'Zusätzlicher Schatten hinter der Menüschrift, wenn der Hintergrund unruhig ist.',
    en: 'Extra shadow behind the menu text when the background is busy.',
  },
  'Auto Contrast Fix 2': {
    de: 'Erkennt auch Schrift hinter dem Menü (z. B. große Überschriften beim Scrollen) und hilft sanft nach: erst ein weicher Schein hinter der Menüschrift, dann etwas dichteres Glas, hellere Nebenschrift und zuletzt leicht milchiges Glas. Gedeckelt, damit das Glas Glas bleibt. Wirkt auch ohne Auto-Kontrast; neben dem Kontrast-Schatten ohne eigenen Schein.',
    en: 'Also detects text behind the menu (e.g. large headings while scrolling) and helps gently: first a soft glow behind the menu text, then slightly denser glass, brighter secondary text and finally slightly frosted glass. Capped so the glass stays glass. Works without auto contrast too; next to the contrast shadow without its own glow.',
  },
  'Fix-2-Stärke': {
    de: 'Wie kräftig Auto Contrast Fix 2 eingreift (Schein, Glas-Tönung, Schrift).',
    en: 'How strongly Auto Contrast Fix 2 steps in (glow, glass tint, text).',
  },
  'Scroll-BG': {
    de: 'Beim Scrollen erscheint hinter dem Menü ein ruhiger Hintergrundstreifen (mit Auto-Kontrast).',
    en: 'When scrolling, a calm background strip appears behind the menu (with auto contrast).',
  },
  'Cover-Farbe': {
    de: 'Detailseiten füllen den Kopfbereich ganz in der Projektfarbe; aus: abgerundete Karte mit Akzentfarbe.',
    en: 'Detail pages fill the header entirely with the project color; off: rounded card with the accent color.',
  },
  Flat: {
    de: 'Glas ohne Glanz, Lichtkante und Rauschen — flache, ruhige Flächen.',
    en: 'Glass without sheen, light edge and noise — flat, calm surfaces.',
  },
  Animationen: {
    de: 'Alle Bewegungen der Website an oder aus (Hero, Übergänge, Zähler).',
    en: 'All motion on the site on or off (hero, transitions, counters).',
  },
  'Full-Hero': {
    de: 'Der obere Bereich der Startseite füllt den ganzen Bildschirm.',
    en: 'The top area of the home page fills the whole screen.',
  },
  'Full-Hero: Stats-Leiste': {
    de: 'Beim Full-Hero bleibt die Zeile mit Zähler und Kennzahlen am unteren Rand sichtbar.',
    en: 'With full hero, the row with counter and key figures stays visible at the bottom.',
  },
  'Splash-Screen': { de: 'Intro-Animation beim ersten Laden der Website.', en: 'Intro animation when the site first loads.' },
  'Reise: Bild-Hintergrund': {
    de: 'Auf „Meine Reise“ liegt das Bild der aktuellen Station weichgezeichnet im Hintergrund.',
    en: 'On “My Journey” the image of the current station sits blurred in the background.',
  },
  'Logo negativ': {
    de: 'Tauscht die Farben des Logos: Kachel in Orange statt Tinte, das Zeichen in Cream (dunkel) bzw. Tinte (hell).',
    en: 'Swaps the logo colors: tile in orange instead of ink, the mark in cream (dark) or ink (light).',
  },
  'Logo only negative (nur LD)': {
    de: 'Statt der Kachel nur das Zeichen (L und Mond — der Negativraum der Kachel) in frei wählbarer Farbe.',
    en: 'Instead of the tile only the mark (L and moon — the negative space of the tile) in a color of your choice.',
  },
  'Logo-Hover-Animation': {
    de: 'Fährt man mit der Maus über das Logo im Menü, füllt sich die Fuge und der Slash erscheint (Logo-Animation „Hover“). Aus = das Logo bleibt stehen.',
    en: 'When hovering the logo in the menu, the joint fills and the slash appears (logo animation “Hover”). Off = the logo stays still.',
  },
  'Favicon blinkt beim Aufbau': {
    de: 'Solange sich die Seite aufbaut (Hero „Live-Build“, Splash „Terminal 2“), wechselt das Favicon im Takt zwischen Zeichen und Bewegtem Zeichen.',
    en: 'While the page is building itself (hero “Live build”, splash “Terminal 2”), the favicon alternates between the mark and the moving mark.',
  },
  'Logo-Größe (Menü)': {
    de: 'Höhe des Zeichens im Menü in Pixeln.',
    en: 'Height of the mark in the menu, in pixels.',
  },
  'Schriftzug-Größe (Menü)': {
    de: 'Schriftgröße von „loona! designs“ neben dem Zeichen im Menü, in Pixeln.',
    en: 'Font size of “loona! designs” next to the mark in the menu, in pixels.',
  },
  'Footer-Logo-Größe': {
    de: 'Größe des Logos im Footer (bei Footer-Marke „Logo“), in Pixeln.',
    en: 'Size of the logo in the footer (with footer brand “Logo”), in pixels.',
  },
  'Logo-Farbe: Auto (Kontrast)': {
    de: 'Das Logo wechselt je nach Hintergrund zwischen farbiger und dunkler Kachel — animiert.',
    en: 'The logo switches between colored and dark tile depending on the background — animated.',
  },
  'Kontakt-Button: Auto (Kontrast)': {
    de: 'Der Kontakt-Button färbt sich wie das Logo nach dem Hintergrund, statt immer in der Akzentfarbe.',
    en: 'The contact button takes its color from the background like the logo, instead of always using the accent color.',
  },
  'Performance-Modus': {
    de: 'Hero-Animation mit geringerer Auflösung — schont Akku und schwächere Geräte.',
    en: 'Hero animation at lower resolution — easier on battery and weaker devices.',
  },
  '30 fps Hero': {
    de: 'Hero-Animation mit halber Bildrate — spart Rechenleistung.',
    en: 'Hero animation at half frame rate — saves processing power.',
  },
  'Cinematic (Matrix)': {
    de: 'Matrix-Hero mit eingetipptem Film-Intro.',
    en: 'Matrix hero with a typed film-style intro.',
  },
  'Hero-Text danach': {
    de: 'Nach dem Matrix-Intro erscheint der normale Hero-Text.',
    en: 'After the Matrix intro the normal hero text appears.',
  },
  'Modern Mobile-Nav': {
    de: 'Moderne Tab-Leiste unten mit Logo in der Mitte (Telefon-Ansicht).',
    en: 'Modern tab bar at the bottom with the logo in the middle (phone view).',
  },
  'Leiste beim Scrollen ausblenden': {
    de: 'Beim Runterscrollen verschwindet die Leiste, beim Hochscrollen kommt sie zurück.',
    en: 'The bar hides when scrolling down and returns when scrolling up.',
  },
  'Menü beim Scrollen einklappen': {
    de: 'Beim Runterscrollen klappt die Menüleiste auf Logo und Knopf ein; hochscrollen oder Knopf klappt sie wieder aus.',
    en: 'When scrolling down the menu bar folds to logo and button; scrolling up or the button unfolds it.',
  },
  'Logo ohne Schriftzug': {
    de: 'Im Menü nur das LD-Zeichen, ohne „loona! designs“.',
    en: 'Only the LD mark in the menu, without “loona! designs”.',
  },
};

/** Erklärung zu einer (deutschen) Beschriftung in der aktuellen Sprache, sonst undefined. */
export function settingInfo(label: string, locale: string): string | undefined {
  const e = SETTINGS_INFO[label];
  return e ? (locale === 'en' ? e.en : e.de) : undefined;
}
