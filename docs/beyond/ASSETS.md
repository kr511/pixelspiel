# Asset-Katalog & Nutzungsrechte

## Aktuell verwendete Assets (Kapitel 1)

| Asset | Quelle | Lizenz / Recht |
|---|---|---|
| Schlafzimmer, alle Möbel, Fenster, Regen, Spiegelportal, Pfotenspuren, Wandzeichen | Eigene prozedurale Geometrie und Canvas-Texturen im Code (`src/world/BedroomScene.ts`) | Projekteigen |
| Felice (Platzhalter) | Eigene prozedurale Low-Poly-Figur (`src/world/Models.ts`) | Projekteigen – wird ersetzt, sobald Referenzen vorliegen |
| Yuki (3D) | Eigene prozedurale Low-Poly-Figur nach der Projekt-Referenz `figuren/yoki/` | Projekteigen |
| Dialogporträts Yuki & Elara | Ausschnitte der Referenzbilder in `figuren/yoki/` bzw. `figuren/uhrmacher/`, verkleinert nach `public/portraits/` | Vom Projekt bereitgestellt. **Bitte bestätigen**, dass diese Bilder im Spiel verwendet werden dürfen (Herkunft der Bilder ist im Repo nicht dokumentiert). |
| Felice-Porträt | Eigenes SVG in `src/ui/UI.ts` | Projekteigen (Platzhalter) |
| Gegenstands-Icons | Eigene SVGs in `src/data/items.ts` | Projekteigen |
| Musik & Soundeffekte | Laufzeit-Synthese mit der Web-Audio-API (`src/audio/AudioManager.ts`) | Projekteigen, keine Fremdaufnahmen |
| Three.js 0.170.0 | npm | MIT |
| Schriften Cormorant Garamond, Nunito | Google Fonts | SIL Open Font License 1.1 |

## Importiert aus „pixelspiel“ (noch nicht im Spiel verwendet)

Kopiert am 2026-11-29 aus dem eigenen Repository [kr511/pixelspiel](https://github.com/kr511/pixelspiel) (Commit `ceb2fb4`, Ordner `public/`) nach `public/pixelspiel/`. Eigenes Projekt des Entwicklers, daher projekteigen. Der Stil ist **2D-Pixelart**, BEYOND ist bisher 3D. Wie die Bilder eingesetzt werden (Hintergründe, Erinnerungsszenen, Texturen, Porträts), ist noch offen.

| Ordner | Inhalt | Dateien |
|---|---|---|
| `rooms/` | Raumhintergründe: Felices Schlafzimmer (`felice-bedroom-v10.webp`), Elias’ Zimmer, Wohnung, Küche, Garten und Schulhof je Jahreszeit, Schule, Bus, Radegast, Zörbig, Gölzau, Spielplatz, Weihnachtsmarkt, Turnhalle, Ausflugsorte | 39 |
| `characters/` | Figurenatlanten Felice, Elias, Anuk, Nachbarn/Schüler (Laufen, Seiten, Posen), Porträts | 25 |
| `fx/` | Effekte: Erinnerungsfragment, Herz, Schattenauflösung | 3 |
| `audio/` | `intro.mp3` (Intro-Musik) | 2 |
| `video/` | `bus-ride.mp4` | 1 |
| `fonts/` | Pixelify Sans, Nunito, Caveat (SIL OFL 1.1, siehe dortige README) | 4 |

Nicht übernommen: App-Icons, Manifest, Service Worker und Next.js-Standard-SVGs, weil sie zur Pixelspiel-App gehören. Hinweis: Die Herkunft von `audio/intro.mp3` ist auch im Pixelspiel-Repo nicht dokumentiert. Vor einer öffentlichen Veröffentlichung bitte klären.

## Mit ChatGPT erzeugt (`public/beyond/`, noch nicht im Spiel verwendet)

Erzeugt am 2026-11-29 mit der ChatGPT-Bildgenerierung über das Konto des Entwicklers. Stilvorlage war `pixelspiel/rooms/felice-bedroom-v10.webp`, Figurenvorlagen kamen aus `figuren/`. Die Prompts stehen in `PROMPTS.md`.

| Datei | Inhalt | Größe |
|---|---|---|
| `auralis-island.png`, `auralis-bridge.png`, `auralis-workshop.png` | Kapitel 2: schwebende Insel, kaputte Brücke (Platz für Brumo), Elaras Werkstatt | 1254² |
| `veyra-village.png`, `veyra-market.png` | Kapitel 3: Dorfplatz, Nachtmarkt (freier Stand für Piko) | 1254² |
| `elyndra-forest.png`, `elyndra-temple.png`, `elyndra-portal.png` (+ `-alt`) | Kapitel 4: Wald, Tempel mit Zeitkristall, Portal fürs Finale | 1254² |
| `char-yuki.png`, `char-elara.png`, `char-brumo.png`, `char-piko.png`, `char-chronist.png` | Figuren, Ganzkörper, transparent (schwarzer Hintergrund per Skript entfernt) | 1024×1536 |
| `items-beyond.png` | 9 Gegenstände (3×3, transparent): Zeitkristall, Erinnerungskern, Taschenuhr, Zeitfragment, Karte, Glöckchen, Zahnradschlüssel, Sternenstaub, Uhrenbuch | 1254² |

Hinweis: Es sind Einzelbilder, keine Laufanimationen. Für laufende Figuren braucht es später noch Sprite-Sheets oder eine Animation per Code (Wippen, Schatten).

## Pixelfiguren aus Blender (`public/beyond/pixel/`, noch nicht im Spiel verwendet)

Erzeugt am 2026-11-29 mit Blender 5.2 durch `scripts/blender/kenney_figuren.py` auf Basis frei nutzbarer 3D-Modelle von **Kenney** (www.kenney.nl, Lizenz **CC0**, Namensnennung freiwillig):

| Figur | Kenney-Vorlage | Paket | Anpassung |
|---|---|---|---|
| Felice | character-female-f | Mini Characters 2.0 | Haare karamell + lange Rückenpartie, schwarzer Hoodie, weiße Sneaker |
| Elara | character-female-d | Mini Characters 2.0 | Silberhaar, violetter Mantel, Schürze, runde Goldbrille, Taschenuhr |
| Chronist | character-male-g | Mini Characters 2.0 | Robe bis zum Boden, Schattengesicht mit leuchtenden Augen, Buch, Uhrenring |
| Brumo | character-robot | Mini Characters 2.0 | Steinfarben, Moos und Blüten, leuchtender Kern, 1,7-fache Größe |
| Yuki | animal-fox | Cube Pets 2.0 | Dunkelblaues Fell, weiße Pfoten, Schal, Sanduhr, Stirnraute |
| Piko | animal-panda | Cube Pets 2.0 | Zum Roten Panda umgefärbt, Rucksack mit Deckenrolle und Laterne, Ringelschwanz, Monokel, Halstuch |

- Die Originalmodelle und Lizenztexte liegen in `assets-src/kenney/` (über kenney.nl geladen am 2026-11-29). Die Pakete enthalten weitere Figuren und Tiere, die für Dorfbewohner (Kapitel 3) oder die eingefrorenen Füchse (Kapitel 4) nutzbar sind.
- Gerendert mit den Kenney-Animationen „idle“ und „walk“, Workbench-Renderer, Umrisslinien, ohne Kantenglättung, begrenzte Farbpalette.
- Raster wie Felices Pixelspiel-Atlas: **Spalten** unten/links/oben/rechts, **Zeilen** stehen/Schritt A/Schritt B. `<name>.png` enthält die Originalpixel (64 px pro Blender-Einheit), `<name>@3x.png` ist 3-fach scharf vergrößert, `gruppe@3x.png` ist ein Gruppenbild.
- Bearbeitbare Szenen: `blender/figuren/<name>.blend`
- Neu erzeugen: `blender -b --factory-startup -P scripts/blender/kenney_figuren.py -- assets-src/kenney public/beyond/pixel blender/figuren [figur …]`
## Welten aus Blender (`public/beyond/welten/`)

Erzeugt am 2026-11-29 mit Blender 5.2 durch `scripts/blender/welten.py`, aufgebaut aus den Kenney-Baukästen **Furniture Kit**, **Nature Kit** und **Fantasy Town Kit** (www.kenney.nl, Lizenz **CC0**, geladen am 2026-11-29, Originale in `assets-src/kenney/furniture|nature|town`) plus eigenen Grundkörpern (Fachwerkhäuser, Zahnräder, Kristalle, Uhren, Portal). Gleicher Pixelstil und Maßstab wie die Figuren (64 px pro Einheit, Kamera 34°), deshalb passen Figuren und Räume 1:1 zusammen.

| Datei | Schauplatz | Im Spiel |
|---|---|---|
| `zimmer` | Felices Zimmer aus dem Pixelspiel, 1:1 nachgebaut (Kapitel 1, alle 16 Story-Punkte) | **ja** |
| `auralis-insel`, `auralis-bruecke`, `auralis-werkstatt` | Kapitel 2 | vorbereitet |
| `veyra-dorf`, `veyra-markt` | Kapitel 3 | vorbereitet |
| `elyndra-wald`, `elyndra-tempel`, `elyndra-portal` | Kapitel 4 | vorbereitet |

- Zu jedem Bild gehört `<name>.json` mit dem Spielaufbau in Bildpixeln: Boden, Hindernisse, Klickflächen, Laufpunkte, Startpunkt und Ankerpunkte für Effekte (Lampen, Spiegel, Spuren, Figurenplätze). Die Engine liest das direkt, und `tests/welten.test.ts` prüft für jede Welt, dass jeder Punkt erreichbar ist.
- Bearbeitbare Szenen: `blender/welten/<name>.blend`
- Neu erzeugen: `blender -b --factory-startup -P scripts/blender/welten.py -- assets-src/kenney public/beyond/welten blender/welten [welt …]`
- **Felices Zimmer ist 1:1 nach `pixelspiel/rooms/felice-bedroom-v10.webp` gebaut** (Referenz: `assets-src/pixelspiel-felice-bedroom.png`): Kamera 68° wie im Original; jedes Teil (Bett, Nachttisch, Schminktisch mit Spiegel, Hocker, Regal, Teppich, Truhe, Wände, Poster, Fenster, Tür) ist so platziert, dass es genau an seiner Bildposition liegt, und bekommt per Kamera-Projektion die Pixel des Originals. Aus der Spielkamera sieht der Raum aus wie das Original, darunter liegt echte 3D-Geometrie für Tiefe, Klickflächen und Hindernisse. Einzige Ergänzung: die Stehlampe (Kenney), die die Story braucht.
- Maßstab: Felice ist im Zimmer so groß wie im Pixelspiel (≈ 14 % der Bildhöhe). Die übrigen Welten sind um den Faktor 1,4 vergrößert, damit die Figuren dort nicht zu groß wirken.
- Die gemalten ChatGPT-Bilder (`public/beyond/*.png`) bleiben als Alternative im Projekt, werden aber nicht verwendet.
## Sketchfab

**Stand: Es wurde noch kein Sketchfab-Modell geprüft, heruntergeladen oder eingebunden.**
Hier stehen bewusst keine Links: Jedes Modell muss einzeln auf Existenz, Downloadbarkeit, Lizenz, Bearbeitungserlaubnis, technische Eignung (Polygonzahl, GLB) und Stilpassung geprüft werden. Downloads erfordern außerdem ein Sketchfab-Konto.

Vorgehen für Kapitel 2–4 (Ergebnis wird in diese Tabelle eingetragen):

| Bedarf | Suchbegriffe | Modell (Titel) | Urheber | URL | Lizenz | Bearbeitung erlaubt | Geprüft am | Status |
|---|---|---|---|---|---|---|---|---|
| Brumo | stone golem, low poly golem | – | – | – | – | – | – | offen |
| Piko | red panda character | – | – | – | – | – | – | offen |
| Elara | fantasy clockmaker | – | – | – | – | – | – | offen |
| Chronist | hooded chronomancer | – | – | – | – | – | – | offen |
| Auralis | floating islands, clockwork gears | – | – | – | – | – | – | offen |
| Veyra | fantasy village, market stall | – | – | – | – | – | – | offen |
| Elyndra | fantasy forest, ancient temple, magical crystal, magical portal | – | – | – | – | – | – | offen |

Regeln: nur CC0 oder CC-BY (mit Namensnennung in den Credits). Kein „NoDerivatives“ (ND) und kein „NonCommercial“ (NC), falls eine spätere Veröffentlichung denkbar ist. Ziel sind ≤ 15k Dreiecke pro Figur und GLB mit komprimierten Texturen (≤ 1024²).
