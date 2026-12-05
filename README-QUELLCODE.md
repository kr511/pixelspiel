# Felice × Elias World

## Neu am 05.12.2026 – Jenseits der Zeit ersetzt Die verlorenen Erinnerungen

**„Jenseits der Zeit“** (BEYOND) ist jetzt das Abenteuer: *Neues Spiel* im Startmenü startet es, *Spiel fortsetzen* lädt den Spielstand. Um 02:17 fällt der verletzte Zeitfuchs Yuki durch Felices Fenster; sie bringt ihn durch Auralis und Veyra zurück nach Elyndra. Vier Kapitel, 14 Rätsel, drei Vertrauensentscheidungen, zwei Enden. Die Chronik **„Unser Jahr“** bleibt unverändert.

- „Die verlorenen Erinnerungen“ ist aus dem Spiel genommen: Inhalte, Cutscenes (Fenster mit Brief, Busfahrt, Elias' Nachricht, Barriere, Schatten), das Zielscheiben-Training und das Erinnerungsarchiv als Ort. Alles liegt weiter in der Git-Historie.
- Eigener Spielstand `felice-elias.beyond.v1` (plus Checkpoint). Alte Stände unter `felice-elias.adventure.*` bleiben im Browser liegen und werden weder geladen noch gelöscht.
- Details: [game/beyond/README.md](game/beyond/README.md) (Geschichte) und [game/adventure/README.md](game/adventure/README.md) (Engine, Speichern, Tests)

## V1.0 – Die verlorenen Erinnerungen (bis 05.12.2026)

Ein vollständiges Story-Rätsel-Adventure als neuer Hauptmodus. Elias ist verschwunden, der **Schatten** hält ihn im Erinnerungsarchiv gefangen. Felice löst im **Prolog** ein Escape-Room-Rätsel in ihrer Wohnung und holt in **Radegast**, auf dem **Schulweg**, in **Zörbig** und an **Weihnachten** vier Erinnerungsfragmente zurück. Im **Finale** befreit sie Elias; es folgen eine Dialogszene, ein persönlicher Brief und der Abspann.

- 12 Rätsel (Code, Muster, Kombination, Reihenfolge, Deduktion, Schalter), je drei Hinweisstufen, Überspringen nach Fehlversuchen
- Inventar (untersuchen, kombinieren, in der Welt benutzen), Ermittlungsakte mit Beweisen und Schlussfolgerungen, Quest-Tagebuch mit Haupt- und Nebenquests, Erinnerungsalbum, Einstellungen (Textgröße, reduzierte Effekte, Gedanken)
- Steuerung: **E** untersuchen · **I** Tasche · **J** Tagebuch · **K** Akte · **H** Hinweis · **Esc** Pause/Hauptmenü
- Eigener Spielstand `felice-elias.adventure.v1` mit Autosave; die Chronik **„Unser Jahr“** bleibt im Startmenü vollständig spielbar

Seit dem 05.12.2026 durch „Jenseits der Zeit“ ersetzt (siehe oben).

Version **0.91** erweitert das vorhandene mobile 2D-Pixelspiel zu einer zusammenhängenden Geschichte vom **10.11.2025 bis 02.11.2026**: acht Kapitel, die zwölf vorhandenen Orte plus Spielplatz, Weihnachtsmarkt und Elias’ Zimmer sowie alle vier bestehenden Jahreszeiten.

## Neu in V0.91

- **Belebter Pausenhof vor Schulbeginn:** Ab 06:00 Uhr warten 27 Schülerfiguren auf dem Hof. Neben Elena, Jason, Luca und Wyatt, die im Kreis stehen, stehen die unbekannte Dreiergruppe und sieben weitere Gruppen auf dem Pflaster. Fünf Gruppen mit je zwei bis vier Personen sind neu hinzugekommen.
- **Schulschluss um 13 Uhr:** Schüler kommen nacheinander aus dem Eingang. Drei sammeln sich auf dem Pausenhof, drei laufen durch das Hoftor zum Bus am Zörbiger Markt und warten dort bis 14 Uhr. Die Hofgruppe bleibt bis 18 Uhr. Pausieren hält die Bewegung an; spätere Besuche zeigen den fortgeschrittenen Tagesablauf.
- **Unbekannte Dreiergruppe:** Vor dem Unterricht um 07:15 Uhr wartet Elias separat mit Paul und Justin. Weil Felice sie dort noch nicht kennt, erscheinen alle drei ohne Namen oder Gesprächsaufforderungen. Ihre späteren Story- und Abschlussauftritte behalten die vorgesehenen Namen und Interaktionen.
- **Abwechslungsreiche Hintergrundschüler:** 20 weitere Schüler mit unterschiedlichen Haaren, Kleidungsfarben, Größen und Blickrichtungen beleben den Hof. Sie und die unbekannte Dreiergruppe haben keine Namensboxen oder Gesprächsaufforderungen und stehen nicht im Namenseditor. Vorher gespeicherte Namen bleiben lesbar, werden für die unbekannten Figuren aber nicht angezeigt.
- Die zusätzlichen Morgengruppen gehen zum Unterrichtsbeginn hinein. Die vorhandenen Pausenfiguren und eine ausdrücklich eingeladene Elias-Begleitung behalten ihre bisherigen Funktionen. Die namenlosen Schüler verwenden vorhandene Grafiken.

## Neu in V0.9

- **Acht spielbare Kapitel:** Novemberanfang und Chats, erste romantische Dezembermomente, Neujahr, Valentinstag, alte Nachrichten und Besuche im März, gemeinsame Frühlingszeit, Sommeralltag sowie Herbst und Finale am 02.11.2026. Bewegung, Dialoge und Interaktionen finden direkt in der vorhandenen Welt statt.
- **November:** zwölf Chat-Episoden vom 13.–24.11., das gemäß den neuesten Angaben auf **16.11.2025** datierte Schokoladentreffen, kurze Schulszenen, Felices Liebesgeständnis am **24.11. um 17:20 Uhr**, Händchenhalten und die beiden „Ich liebe dich.“-Nachrichten am 25.11. Ein offizielles Beziehungsdatum wird nicht ergänzt.
- **Dezember:** Spielplatz am 01.–02.12., Weihnachtsmarkt am 06.12., Familienessen und erster richtiger Kuss am 25.12. sowie Brief und gefaltete Kraniche am 26.12. Der unbekannte Brieftext wird nicht erfunden.
- **Neues Dialogsystem:** untere Pixel-Dialogbox, links darüber wechselnde Sprecherporträts, acht Emotionen für Felice und Elias, NPC-Porträts, Schreibmaschinenanimation und Antwortmöglichkeiten. Enter, Leertaste, Klick oder Touch zeigen zunächst den Text und schalten danach weiter.
- **Interaktives Handy:** Nachrichten, gespeicherter Chatverlauf, Kalender und Erinnerungen. Sieben Gesprächsthemen stehen zur Wahl; mindestens zwei bewahren einen Chatabend. Ohne Originalnachrichten sind ergänzte Dialoge sichtbar als Rekonstruktion gekennzeichnet. Collin erhält keine erfundene Biografie.
- **Unsere Geschichte:** das erweiterte Album zeigt alle acht Kapitel chronologisch mit Datum beziehungsweise Zeitraum, Status, Illustration, Silhouetten für gesperrte Bilder, anklickbaren Erinnerungsstücken und Wiederholung.
- **Kalender und Jahreszeiten:** Datum, Uhrzeit und Story-Fortschritt erscheinen automatisch. Erzählerische Zeitsprünge führen zum nächsten wichtigen Moment; bestehende Frühlings-, Sommer-, Herbst- und Winterdarstellung folgt dem Kalender. Wiederholungen besitzen eine eigene Szenenzeit und verändern die aktuelle Spielzeit nicht.
- **Echte Ereignisse und Spielgestaltung:** spätere Alltagsszenen sind ausdrücklich inszenierte Möglichkeiten. Unbekannte Geschenke und Unternehmungen werden nicht als Tatsachen ergänzt. Nach dem 08.10.2026 führt ein spielerischer Ausblick zum Finale: „Unsere Geschichte ist noch lange nicht zu Ende. ❤️“
- **Bisherige Funktionen bleiben erhalten:** Anuk, Weihnachtsentwurf, Schulweg, Gölzau, Abschlussfeier mit drei Fotos, Namen und Schießbestwerte. Alte Abschlüsse bleiben erhalten; die neu bestätigten Hauptmeilensteine werden separat erlebt.

[Datenmodell und Erweiterung](game/STORY-V09.md) · [Prüfung des vollständigen Jahres](qa/v09-year/README.md) · [Prüfbericht der früheren Novemberfassung](qa/v09/REVIEW.md)

## Auf GitHub Pages spielen

Der statische Einstieg [index.html](index.html) lädt dieselbe Spielwelt wie die
bisherige Serverfassung. Der separate Vite-Build enthält das Spiel und sämtliche
Grafiken; es werden weder Node-Server noch Datenbank auf GitHub Pages benötigt.
Die vorhandenen Sites-Buildbefehle bleiben erhalten.

Einmalig in [Settings → Pages](https://github.com/kr511/pixelspiel/settings/pages)
als **Source: GitHub Actions** auswählen. Anschließend unter
[Actions → Deploy GitHub Pages](https://github.com/kr511/pixelspiel/actions/workflows/github-pages.yml)
**Run workflow** starten. Weitere Pushes auf `main` bauen und veröffentlichen
automatisch. Solange Pages nicht aktiviert ist, erzeugt der Workflow bereits
das herunterladbare `github-pages`-Artefakt und zeigt die Einrichtungshinweise.
Der Workflow verwendet Node 24, passend zu den Optionen des bestehenden Testskripts.
Bei privaten Repositories muss der GitHub-Tarif Pages unterstützen; die
Repository-Sichtbarkeit wird durch diesen Workflow nicht geändert.

Die erwartete Spieladresse ist **https://kr511.github.io/pixelspiel/**.
Die `.html`-Datei im Repository ist der Build-Einstieg. Veröffentlicht wird
**der gesamte Inhalt von `dist-pages/`**, einschließlich der gebauten
`index.html`, Skripte, Styles und Grafiken; nur die Quelldatei hochzuladen reicht
nicht aus.

```sh
npm run build
npm run preview
```

Die lokale statische Vorschau liegt dann unter
`http://127.0.0.1:4173/`. Für andere Repositorynamen oder eine eigene
Domain lässt sich `PAGES_BASE_PATH` setzen; der Workflow übernimmt den Pfad aus
der Pages-Konfiguration. Alle dynamisch geladenen Grafiken berücksichtigen
diesen Pfad, während Grafik-IDs und Speicherformate unverändert bleiben.

Spielstände bleiben lokal pro Browser und Website-Adresse gespeichert. Ein
Stand von der bisherigen Website wird deshalb nicht automatisch auf
`github.io` übertragen. Smartphones verwenden weiterhin Querformat.

## Noch offene persönliche Inhalte

Originalnachrichten und Elias’ Brieftext liegen noch nicht vor. Einige frühere
Erinnerungen, insbesondere Anuks Ankunft, der ursprüngliche Schulweg und das
Schießen, benötigen bestätigte historische Daten. Bestimmte Freunde und
Familienmitglieder verwenden weiterhin vorhandene Grafikvarianten; eigene
Aussehensangaben und umfangreichere Tagesroutinen können später ergänzt werden.
Die acht Hauptkapitel sind spielbar; unbekannte Angaben werden nicht erfunden.

### V0.9 spielen

Im Startmenü **Unser Jahr (Chronik)** wählen → im Album oder im Story-Hinweis **Geschichte erleben** beziehungsweise **Zeit weiterblättern**. Folge in mehrstufigen Szenen der Markierung und benutze **E** / den Aktionsknopf. Für Chatabende in Felices Zimmer am Schreibtisch oder auf der Bettkante Platz nehmen und **Handy öffnen** wählen. Auf Elias zulaufen, um Gespräche und gemeinsame Aktionen auszulösen. Das Handy öffnet sich außerdem über seinen Weltknopf, das Album mit **J** oder dem Buchknopf. Abgeschlossene Erinnerungen lassen sich im Album erneut erleben. Smartphones verwenden den vorhandenen Touch-Joystick im Querformat.

Der Schlüssel `felice-elias.timeline.v09` speichert Kalender, Ereignisabschlüsse und laufende Chat-/Szenenfortschritte gemeinsam. Alte Tages- und Erinnerungsdaten bleiben erhalten; Kapitel- und Namensfunktionen verwenden ihre vorhandenen Schlüssel. Der erste Abschlusszeitpunkt bleibt bei Wiederholung erhalten; ein erfolgreicher weiterer Durchgang erhöht den Besuchszähler. Beschädigte oder unbekannte Speicherformate werden nicht überschrieben; blockiertes Speichern wird sichtbar gemeldet.

## Neu in V0.8

- **Unser Abschluss · Sommer 2026:** kleine Turnhalle, Schulleiter, Bürgermeister, zwei Ehrengäste, Paul, Justin und Elias. Felice und Elias erhalten beide ein Abschlusszeugnis.
- Pauls Döneridee bleibt ein Gespräch bei der Zeugnisübergabe. Es gibt keinen Döner-Ausflug.
- Ein weißer Übergang führt automatisch zu drei Schnappschüssen von Elias und Felice. Der Fotopunkt spielt den Moment nach Abschluss erneut ab.
- Persönliche Gespräche mit den Freunden, insbesondere Pauls Insider und Jasons Fachabi.
- Liegen ausschließlich im Bett; alle Decken entfernt. Sitzen auf Sofa, Stühlen und Bänken bleibt möglich. Anuks Decke ist jetzt ein Hundekissen; alte Spielstände werden migriert.

## Bisher in V0.75

- **Schießgruppe:** Helena und Ida sind mit Alexander und Magdalena am Schießstand ansprechbar. Die Trainer Hans und Fritz haben eigene Namen, Figuren und Gespräche. Hans begrüßt Felice im Schießkapitel; seine bisherige Figuren-ID bleibt für gespeicherte Namen und Kapitel erhalten. Alexander und Magdalena können die vorhandenen Sitz- und Liegeplätze nutzen. Die neuen Figuren verwenden zunächst vorhandene Atlasgrafiken, bis persönliche Aussehensangaben vorliegen.
- **Radegast:** Von Felices Wohnung führt ein verkürzter, wiedererkennbarer Weg entlang der Hausreihen und Gärten zur neu gestalteten Bushaltestelle.
- **Zörbig:** Der Bus kommt am Markt an. Von dort geht es zu Fuß an der Kirche vorbei zur Sekundarschule und auf den Pausenhof. Markt, Kirche und Schule folgen der Anordnung im bereitgestellten Luftbild.
- **Pausenhof:** Aus der Vogelperspektive liegt die graue Sekundarschule im Hintergrund. Ihr mittiger Eingang mit Treppe ist sichtbar und dient als Unterrichtszugang. Die Grundschule rechts bleibt außerhalb der Ansicht. Die Schulhof-Fotos bestimmen das graue Pflaster, den roten Querweg, Baumbeete mit Sitzrändern und die grüne Ecke mit Sitzmauern. Elena, Jason, Luca und Wyatt bewegen sich an den blau markierten Fenstergittern. Elias gehört nicht zu dieser Gruppe; Felice kann ihn separat zum Sitzen am Baum oder auf der Sitzmauer einladen.
- **Gölzau:** Der neue Weg führt über die Zufahrt zum Schützenhaus und weiter in den vorhandenen Schießstand. Alle neuen Wege besitzen Rückwege, angepasste Hindernisse und Vordergrundmasken.
- **Ortsplan:** Das Erinnerungsbuch zeigt die Verbindungen zwischen Wohnung, Radegast, Zörbig und Gölzau sowie den aktuellen Ort. Tagesregeln, Kapitel und bestehende Spielstände bleiben erhalten.

Die Ortsanordnung nutzt die persönlichen Luftbilder, die vier Schulhof-Fotos und öffentliche Quellen. Wege und Abstände sind für das Spiel verkürzt; einzelne Details sind zeichnerisch ergänzt. Die Gölzauer Außenansicht ist eine Spielinterpretation. [Quellen und Genauigkeit](qa/v075/SOURCES.md).

[Browserprüfung und Szenenbilder von V0.75](qa/v075/REVIEW.md) · [Grafikvorgaben](game/ART-V075.md)

## Neu in V0.7

- Freunde schauen beim Laufen nach vorne, hinten, links oder rechts. Jede Richtung verwendet eine neutrale Haltung und zwei wechselnde Schrittbilder auf derselben Fußlinie. Gerade Laufwege enthalten weniger Zwischenstopps.
- Felice geht zum Sitz- oder Liegeplatz und tritt beim Aufstehen zurück auf den Boden. Elias läuft auf Einladung zum Nachbarplatz, steht mit ihr auf und bleibt anschließend ansprechbar in der Szene. Haltungswechsel lassen sich unterwegs ändern oder abbrechen, ohne im Möbel hängen zu bleiben.
- Namen sind auf Desktop und Handy größer. Beim Sitzen stehen Felices und Elias' Namen unter den Figuren, damit Tischaktionen sie nicht verdecken; Felices Name erscheint im Bett am Kopfteil.
- Im Erinnerungsbuch gibt es eine Figurenübersicht mit den neun benannten Freunden und den bisherigen Familien-/Gastgeberrollen. Fehlende Namen lassen sich dort ergänzen, speichern und durch ein leeres Feld zurücksetzen. Die Anzeige ist wählbar: immer, beim Nähern oder Freunde immer. Angepasste Namen erscheinen auch in Gesprächen mit dem passenden Porträt.
- Namen werden separat unter `felice-elias.names.v07` gespeichert. Kapitel und Tagesstand bleiben kompatibel. Die konkret zusätzlich gewünschten Namen und persönlichen Aussehensangaben stehen noch aus; die vorhandenen Rollen werden bis dahin beibehalten.

[Browserprüfung und Szenenbilder von V0.7](qa/v07/REVIEW.md) · [Grafikvorgaben](game/ART-V07.md)

## Neu in V0.65

- **Felices Küche** ist vom Wohnzimmer aus erreichbar: Frühstück vorbereiten, ein warmes Getränk machen und aufräumen kosten jeweils zehn Minuten. Die Aktionen zeigen kurz Rückmeldung und passende Dampf-/Glanzanimationen. Am Küchentisch können Felice und Elias zusammen sitzen.
- **Felice liegt unter der Decke, mit dem Kopf auf dem Kissen.** Die bewohnte Bettvariante übernimmt die genaue Kamera und Einrichtung des Zimmers; die frühere Deckenüberlagerung entfällt.
- **Elena, Jason, Luca und Wyatt laufen auf dem Schulhof.** Jason und Luca gehen langsamer und pausieren länger. Die Figuren verwenden echte wechselnde Schrittbilder und begehbare Wege.
- Freunde und Elias können sich an verfügbaren Sitzplätzen hinsetzen und wieder aufstehen. Liegen ist nur in Felices Bett möglich. Persönliche Gespräche werden als eigene Gesprächsauswahl angeboten.
- Bewegung pausiert in Dialogen, im Buch, bei Pause und bei verborgenem Tab. Automatisches Laufen kostet keine Spielminuten. Kapitel, Uhrzeit und Jahreszeit verwenden weiterhin die bestehenden Speicherstände; Haltungen bleiben vorübergehend.

[Browserprüfung und Szenenbilder von V0.65](qa/v065/REVIEW.md) · [Grafikvorgaben](game/ART-V065.md)

## Neu in V0.61

- Der Tag beginnt um **5:30 Uhr** (`WAKE_MINUTE` in `game/day.ts`). Gespräche, Hinsetzen, Hinlegen, Aufstehen und Ausruhen kosten **10 Minuten**, Ortswechsel je nach Strecke **5 bis 20 Minuten** (`travelMinutes` in `game/day.ts`, Zimmer bis Schulhof zusammen 50 Minuten). Laufen, Pause und das Erinnerungsbuch verbrauchen keine Spielzeit.
- Die Uhr bleibt oben sichtbar. Um **8, 12, 15, 18, 21 und 24 Uhr** erscheint für 4,5 Sekunden ein Hinweis mit Uhrzeit und Ort/Aktivität. Überschreitet eine Aktion mehrere Uhrzeiten, folgen die Hinweise nacheinander; während Dialogen, Pause und Erinnerungen warten sie.
- An der Schultür lässt sich Unterricht von **7:15 bis 13:00 Uhr** besuchen. Wer früher kommt, wartet bis zum Unterricht. Danach ist der Schulhof weiter frei begehbar.
- **Frühling, Sommer, Herbst und Winter** sind über die Uhr auswählbar und werden gespeichert. Die Jahreszeit steuert weiche Dämmerung, Tageslänge und winterliche Außenbilder. Sommerabende bleiben deutlich länger hell als Winterabende. Das Weihnachtskapitel behält seine winterliche Gestaltung.
- **Elena, Jason, Luca und Wyatt** stehen auf dem Schulhof. **Ida, Helena, Linda, Lina und Alexandra** sind am Schießstand. Elena ist Felice näher befreundet; Jason und Luca haben ruhigere Dialoge. Die Figuren verwenden vorläufig vorhandene Atlasgrafiken, bis persönliche Aussehensangaben vorliegen.
- Bänke in Garten, Haltestelle, Schulhof und Schießstand sind mit **E oder dem Aktionsknopf** benutzbar. **Mit Elias sitzen** lädt Elias auf den freien Platz ein. **Aufstehen** beendet die Sitzposition.
- In Felices Zimmer führt **Hinlegen** ins Bett, zunächst wach. **Schlafen bis 5:30 Uhr** überspringt alle verbleibenden Hinweise bis zum nächsten Morgen; Schlaf vor 21 Uhr löst somit keine 21-/24-Uhr-Meldung aus. Nach Mitternacht führt Schlaf zu 5 Uhr desselben Morgens.

Der Tagesstand wird getrennt unter `felice-elias.day.v061` gespeichert. Bestehende Kapitel- und Erinnerungsstände bleiben kompatibel. Sitz-/Liegepositionen sind vorübergehend; nach Neuladen steht Felice wieder am Ortseingang.

## Szenenreview und Verfeinerung in V0.61

Alle sechs Orte wurden anhand von Browseraufnahmen überarbeitet: echte Sitz- und Liegeposen, Bettdecke aus dem vorhandenen Zimmerbild, ausgerichtete Laufbilder, gleichmäßige Bewegung, vollständige Szenenansicht, passende Möbelpositionen und seitliche Bedienung. Der [vollständige Reviewbericht mit Vorher-/Nachher-Bildern](qa/review-v061/REVIEW.md) enthält die Einzelprüfung jedes Ortes und der Schieß-Erinnerung.

## Die Welt in V0.6

Zimmer, Wohnzimmer, Garten, Haltestelle, Schulhof und Schießstand teilen eine warme, detaillierte Bildsprache. Elias trägt einen weißen Hoodie, schwarze lange Hose und helle Sneaker; seine Locken und sein Gesicht wurden anhand der persönlichen Bildreferenzen gestaltet. Die Fotos selbst sind keine Spielgrafiken. Felices vorhandene Figur bleibt die Stilreferenz. Familie und Freunde haben eigene Standbilder und Dialogporträts; Anuks persönliche Gestaltung folgt später.

Ein typisierter Grafikkatalog in `game/graphics.ts` trennt Darstellung und Spielstand. Vordergrundmasken verdecken Figuren anhand ihrer Fußposition. Alle Orte verwenden eine vollständige, ruhige Szenenansicht mit Zoom 1; eine Markierung weist auf Aufgabenziele außerhalb des Bildes. Weihnachten nutzt winterliche Außenbilder und ein festliches Wohnzimmer. Lampen, Blätter, Schnee pausieren mit dem Spiel; reduzierte Bewegung schaltet dekorative Animationen ab.

Der zentrale Web-Audio-Dienst erzeugt leise Raum-/Windgeräusche, Schritte, Interaktionen und Luftgewehrgeräusche ohne Audiodateien. Ton wird erst nach **Welt betreten** freigeschaltet und stoppt bei Pause, verborgenem Tab, Hochformat und Szenenübergängen. Die Lautsprechertaste speichert die Stummschaltung separat. Blockiertes Audio und fehlende Bilder lassen das Spiel mit stummer bzw. einfacher Ersatzdarstellung weiterlaufen.

## Steuerung und Speicherung

- WASD/Pfeile oder Touch-Joystick: laufen; `E`: sprechen/benutzen/Ortswechsel.
- `J`: Erinnerungsbuch; `Esc` oder Pausetaste: Pause. Auf dem Handy im Querformat spielen.
- Vier Kapitel: **Willkommen, Anuk**, **Das erste Weihnachtsessen**, **Unser gemeinsamer Weg**, **Schießen in Gölzau**. Über das Buch wiederholbar.
- Bestehende Speicherformate bleiben erhalten: `felice-elias.story.v05` (Version 1) und `felice-elias.memories.v1`. Ton nutzt `felice-elias.audio.v1`. Gespeichert wird lokal für Browser und Adresse; keine Cloud-Speicherung.

Grafikdateien und Generierungsvorgaben sind in [game/ART-V06.md](game/ART-V06.md) dokumentiert.

## Prüfen

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Die automatisierten Tests umfassen Kapitel, Speicherstände, Erreichbarkeit, Trefferwertung, Kamera, Grafikzuordnung, Ton, Tagesgrenzen, Hinweiszeiten, Schlafen, Jahreszeiten, Bewegung bei verschiedenen Bildraten, Kollisionen, NPC-Laufwege, Platzreservierungen, alle Freundesposen sowie Felices und Elias' Ruhewege und ergänzte Namen, dazu beide Enden und Zufallsläufe ohne Sackgasse durch das Abenteuer „Jenseits der Zeit“. Browserprüfungen (`scripts/check-game-browser.py`) ergänzen sie um Darstellung und Bedienung.

## Lokal starten

```sh
npm run dev
```

Danach läuft das Projekt unter `http://127.0.0.1:5173/`.

## Projektaufbau

- `game/`: Spiellogik, Steuerung, Kamera und Benutzeroberfläche
- `game/adventure/`: die Abenteuer-Engine
- `game/beyond/`: das Abenteuer „Jenseits der Zeit“
- `public/rooms/`: Raumgrafiken und Wintervarianten
- `public/characters/`: Figurenatlanten, Laufanimationen und Porträts
- `static/`: Einstieg der Vite-App und globale Gestaltung (`globals.css`)

## Erinnerungen

Das Foto am rechten Regal und die begehbare Schießbahn starten **Schießen in Gölzau**: ein Luftgewehr-Minispiel mit neun Schüssen, Rückkehr an den Ausgangsort, Erinnerungsmedaille und lokal gespeichertem Fortschritt. Steuerung und Aufbau stehen in [game/memories/README.md](game/memories/README.md).

## Technische Basis

Eine reine Vite-App mit React 19 und Zustand, ohne Server und ohne Datenbank. Einstieg ist `index.html` → `static/main.tsx` → `game/Game.tsx`. Befehle und Projektaufbau stehen in der [README](README.md#am-quellcode-arbeiten).

Bis Version 1.5 lag hier zusätzlich ein ungenutztes Next.js/Cloudflare-Gerüst (vinext, Wrangler, D1, Drizzle, shadcn-Komponenten). Es wurde entfernt; die Git-Historie enthält es weiterhin.
