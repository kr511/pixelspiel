# Plan Version 2.0 (überarbeitet)

Stand: 02.12.2026, Basis `main` nach PR 41 (Version 1.5). Ersetzt den Entwurf vom 14.10.2026, der auf 1.1 aufbaute. Seitdem sind 1.2 bis 1.5, das Abenteuer „Die verlorenen Erinnerungen“ und der Chat-Import dazugekommen, deshalb ist ein Teil des alten Entwurfs erledigt, ein Teil überholt und ein Teil schlechter geworden. Neu dazu kommt die Geschichte aus dem lokalen Projekt BEYOND als dritter Modus „Jenseits der Zeit“ (Abschnitt 8). Das hier ist wieder ein Entwurf zum Abstimmen, nichts davon ist umgesetzt. Punkte, die deine Entscheidung brauchen, sind mit **[Frage]** markiert und stehen gesammelt in Abschnitt 12.

Alle Zahlen zum Pixelspiel sind am 02.12.2026 am Code gemessen (Tests, Lint, Skripte über die echten Daten, Screenshots im Browser), nicht geschätzt. Alles zu BEYOND stammt aus dessen Notizen `OFFENE_PUNKTE.md` und `ASSETS.md` (Kopie in [`docs/beyond/`](../docs/beyond/)), weil der Code nur lokal liegt.

## Kurzfassung

- **Erledigt** sind die Chatabende (alle zwölf laufen mit echten Nachrichten), Antworten mit Wirkung und das schlanke HUD der Chronik.
- **Schlechter geworden** sind `Game.tsx` (83 auf 113 KB) und das CSS (rund 2100 Zeilen, 740 `version-*`-Stellen). Dazu kommt ein neues Problem: Chronik und Abenteuer sehen aus wie zwei verschiedene Spiele und benutzen fünf Namen für das Erinnerungsbuch.
- **Rausfliegen** sollten das Zusammenlegen von Orten, die Speicherstand-Migration und „Handy als Zentrale“. Das Abenteuer braucht die Orte, und das Buch aus 1.3 funktioniert.
- **Neu: „Jenseits der Zeit“.** Die Story aus BEYOND kommt als eigener Modus ins Pixelspiel, die BEYOND-Technik nicht. Kapitel 1 lässt sich fast direkt übertragen, weil es in Felices Zimmer aus dem Pixelspiel spielt. Kapitel 2 bis 4 gibt es bisher nur als Skizze, die müssen geschrieben werden.
- **2.0 heißt jetzt:** ein Spiel statt zwei (Namen, Look), damit „Jenseits der Zeit“ nicht zum dritten Look wird, dann Kapitel 1 von „Jenseits der Zeit“, das Archiv-Bild und die letzten leblosen Texte der Chronik. Kapitel 2 bis 4 werden je eine eigene Version (2.1 bis 2.3).

## 1. Worum es in 2.0 jetzt geht

Der Kern vom 14.10. gilt weiter: 2.0 macht das Spiel **gut**. Was sich geändert hat: Es gibt jetzt zwei Modi, die sich Welt, Figuren und Dialogbox teilen, aber nicht Aussehen und Begriffe, und ein dritter soll dazukommen. Deshalb vier Ziele:

1. **Ein Spiel, nicht drei.** Gleiche Namen, gleicher Look für Knöpfe und Panels in allen Modi.
2. **„Jenseits der Zeit“ Kapitel 1** spielbar im Pixelspiel, auf derselben Abenteuer-Technik wie „Die verlorenen Erinnerungen“.
3. **Die letzten Bilder, die rausfallen.** Allen voran das Archiv, in dem das bestehende Abenteuer endet.
4. **Die letzten leblosen Stellen** der Chronik: die inszenierten Alltagsszenen ab Januar 2026.

Ausdrücklich nicht Teil von 2.0: neue Kapitel der Chronik, Mehrspieler, Online-Funktionen, BEYONDs eigene Engine.

## 2. Was vom alten Entwurf erledigt ist

| Punkt (alter Entwurf) | Stand 1.5 |
| --- | --- |
| 4.2 Antworten mit Wirkung | **Erledigt.** Alle 29 Antwortstellen in den Szenen haben eine eigene Reaktion (`reactions.ts`), die Antworten landen in `EventProgress.answers` und stehen im Erinnerungsbuch. Ein Test (`inszenierung.test.mjs`) sichert das ab. Nicht gebaut: Spätfolgen. |
| 4.3 Chatabende | **Erledigt, besser als geplant.** Alle zwölf Chatabende vom 13. bis 24.11. laufen mit echten Nachrichten: zwei bis drei Gesprächsfäden pro Abend, je 5 bis 12 Zeilen. Die sieben alten Themen in `CHAT_TOPICS` (je 3 Zeilen) sind nur noch Rückfall. |
| Frage 1 und 2 (eure Sprache, Originalzeilen) | **Beantwortet** durch den Chat-Import: rund 380 Originalzeilen in `game/texte/`, wortgetreu mit Uhrzeit. |
| 5.2 Schlankes HUD | **In der Chronik erledigt:** Uhr mit Datum, „Als Nächstes“, drei Knöpfe (Erinnerungen, Handy, Menü), Aktionskarte unten rechts, Gedankenblase in der Welt. |
| 7.2 Texte als Daten | **Zur Hälfte.** Originalzeilen liegen pro Kapitel in `game/texte/`. Die inszenierten Szenen stehen weiter in `timeline.ts`, die Reaktionen in `reactions.ts`, Objekttexte in `story.ts`, Nebenfiguren in `conversations.ts`. |
| 7.5 Lint | **Erledigt:** 0 Fehler, 11 Warnungen (alle `react-hooks/exhaustive-deps`). |
| Bilder | Teilweise: Elias’ Zimmer und der Spielplatz im Sommer sind gemalt, die vier Klassenfahrt-Orte haben Pixelbilder aus `scripts/pixel-rooms.py`. |
| Frage 6 (Termin 02.11.2026) | Vorbei. Es gibt keinen festen Termin mehr, das nimmt Druck raus. |

## 3. Was schlechter geworden ist

- **`Game.tsx`:** von 83 KB auf **113 KB** (1180 Zeilen). Die Abenteuer-Logik ist zwar nach `adventure/useAdventure.ts` umgezogen, aber Rendering, Skripte und Übergänge beider Modi hängen weiter in dieser einen Datei.
- **CSS:** von 861 auf **2107 Zeilen** in 13 Dateien. `tagebuch.css` allein hat 88 KB. Die Versionsklassen sind nicht verschwunden, sondern mehr geworden: **740 Stellen** mit `version-*`, davon 560 mit `version-095`. Das Ziel „unter 400 Zeilen“ aus dem alten Entwurf ist nicht mehr realistisch (siehe Abschnitt 4).
- **Zwei Looks.** Die Chronik ist durchgehend Tagebuchpapier (hell, Rosé, Washi-Tape). Im Abenteuer sind Questkarte und Menüknopf dunkles Violett, die Dialogbox darunter aber Papier. Nebeneinander sehen die Modi aus wie zwei Spiele. BEYOND hätte mit Dunkelblau, Gold und Cormorant Garamond einen dritten.
- **Fünf Namen für ein Ding.** Chronik: Knopf „Erinnerungen“, Buch „Erinnerungsbuch“, im Handy „Das ganze Album öffnen“, im Finale „Euer Album öffnet sich gleich“. Abenteuer: „Tagebuch“ auf J, darin der Reiter „Erinnerungsalbum“, im Pausenmenü auch „Erinnerungsalbum“. Die README sagt „Erinnerungsalbum (Chronik)“. Die Entscheidung vom 18.10. war „überall Erinnerungen“, 1.3 hat dann „überall Erinnerungsbuch“ gebaut, beides ist nicht durchgezogen.
- **Das Abenteuer endet im schlichtesten Bild des Spiels.** Das Archiv (`archive-v1.svg`) ist eine kleine SVG-Fläche mit Regalen und einem Lichtstreifen, während der Prolog in Felices gemaltem Zimmer beginnt. Ausgerechnet der Höhepunkt sieht am billigsten aus.

## 4. Was vom alten Entwurf rausfliegt

| Alter Punkt | Warum streichen |
| --- | --- |
| 6.2 Orte zusammenlegen (Radegast + Haltestelle, Gölzau + Schießstand, Schulweg) | Das Abenteuer braucht Radegast (Rätsel 2) und die Haltestelle mit dem Schattenbus als eigene Orte, beide kommen in `adventure/content.ts` zusammen 18 mal vor. Zusammenlegen hieße Rätsel umbauen, nur um Laufwege in der Chronik zu sparen. Gölzau und Schulweg sind im Abenteuer zwar gesperrt, aber dafür allein lohnt sich ein neues Bild plus Migration nicht. Stattdessen werden die dünnen Orte gefüllt (Abschnitt 6.4). |
| 7.3 Speicherstand-Migration `timeline.v09` nach `v2` | Ohne zusammengelegte Orte gibt es nichts zu migrieren. `answers` steht schon im Speicherstand. |
| 5.1 Handy als Zentrale, Buch fällt weg | 1.3 hat das Buch als aufgeschlagenes Buch gebaut und Tasche, Karte und Spielstand ins Pausenmenü gezogen. Das funktioniert. Noch einmal umbauen wäre Arbeit ohne Gewinn. Übrig bleibt nur: ein Name (Abschnitt 5.1). |
| 5.3 Ziel „CSS unter 400 Zeilen“ | Unrealistisch mit Buch, Handy, Akte, Rätselfenstern, Zielscheiben und Abspann in zwei, bald drei Modi. Neues Ziel siehe 5.3. |
| 4.3 Chatabende ausbauen | Erledigt (Abschnitt 2). |

## 5. Oberfläche: ein Spiel, nicht drei

### 5.1 Ein Name

Vorschlag **[Frage 2]**:

- **Chronik:** überall **„Erinnerungsbuch“**, weil es inzwischen wirklich als Buch aussieht. Das betrifft den Knopf oben rechts, den Link im Handy und den Satz im Finale.
- **Abenteuer und „Jenseits der Zeit“:** **„Tagebuch“** bleibt als Name fürs Ganze, weil dort Aufgaben, Akte und Einstellungen mit drin sind. Der Reiter heißt **„Erinnerungen“** statt „Erinnerungsalbum“. BEYOND hat auch ein Tagebuch, das passt.
- **„Album“ fliegt überall raus**, auch aus der README. Der Texttest (`texte.test.mjs`) bekommt „Album“ und „Erinnerungsalbum“ als verbotene Wörter, damit es nicht zurückkommt.

Aufwand: klein. Lohnt sich als erster Schritt, weil man es sofort sieht.

### 5.2 Ein Look

- Questkarte, Menüknopf und die vier Knöpfe (Tagebuch, Akte, Tasche, Hinweis) im Abenteuer bekommen denselben Papier-Look wie die Chronik-Knöpfe. „Jenseits der Zeit“ benutzt von Anfang an dieselben Bauteile.
- **Jede Geschichte bekommt eine Akzentfarbe, kein eigenes Design:** Violett für den Schatten (Schattensiegel, Barriere, Archiv, Schatten-Dialoge), Dunkelblau und Gold für die Zeit-Dinge in „Jenseits der Zeit“ (Portal, Zeitkristall, Chronist). Damit hat die Farbe eine Bedeutung.
- Pausenmenü, Tagebuch und Erinnerungsbuch teilen sich Rahmen, Schriften und Abstände. BEYONDs Schrift Cormorant Garamond kommt nicht mit, sie wird dort von Google Fonts geladen und wäre die dritte Schriftfamilie. Das Pixelspiel hat seine Schriften lokal, also auch offline.

### 5.3 CSS aufräumen

- Eine Datei `game/ui.css` mit den gemeinsamen Variablen (Farben, Abstände, Schriften, Rahmen, Schatten, Akzentfarben pro Geschichte). Alle Modi benutzen nur noch die.
- Die `version-*`-Klassen werden aufgelöst, Datei für Datei, jeweils mit Screenshot-Vergleich vorher und nachher. Der Browser-Test (`scripts/check-game-browser.py`) macht schon Screenshots auf Desktop und zwei Handygrößen, die werden dafür als Vergleich genutzt.
- `tagebuch.css` (88 KB) wird nach Bauteil geteilt: Buch, Handy, Pausenmenü, Startbildschirm, Abspann.
- **Ziel:** 0 Stellen mit `version-*`, keine CSS-Datei über 30 KB, und außer dem Abenteuer-HUD sieht nichts anders aus als vorher. Ein Test prüft, dass keine `version-*`-Klasse zurückkommt.

## 6. Texte der Chronik

### 6.1 Inszenierte Szenen ab Januar 2026

Diese Zeilen sind noch genau so allgemein, wie der alte Entwurf es beschrieben hat:

| Szene | Zeile |
| --- | --- |
| `january-everyday/cook` | „Wir können uns etwas Zeit nehmen und gemeinsam in der Küche sein.“ |
| `january-everyday/future` | „Wir müssen heute nicht alles planen. Aber unsere Gedanken können wir miteinander teilen.“ |
| `spring-everyday/visit` | „Ein bisschen gemeinsame Zeit zwischen all den Dingen des Alltags.“ |
| `spring-everyday/study` | „Wir können uns eine Frage vornehmen und gemeinsam darüber nachdenken.“ |
| `may-everyday/talk` | „Was möchtest du gerade teilen? Wir können einfach zuhören und uns nicht beeilen.“ |
| `autumn-everyday/future` | „Ich möchte, dass wir weiter miteinander reden. Auch wenn der Alltag manchmal viel ist.“ |

Dazu kommen 12 Szenenzeilen mit mehr als zwei Sätzen und die Antwortmöglichkeiten dieser Szenen („Über gemeinsame Zeit sprechen“, „Einen ruhigen Moment teilen“), die genauso blass sind.

**Das eigentliche Problem ist das Material.** Echte Zeilen pro Kapitel:

| Kapitel 1 | Kapitel 2 | Kapitel 3 | Kapitel 4 | Kapitel 5 | Kapitel 6 | Kapitel 7 | Kapitel 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 296 | 36 | 6 | 5 | 13 | 6 | 6 | 11 |

November klingt nach euch, weil es fast nur echte Nachrichten sind. Ab Januar gibt es pro Kapitel fünf bis dreizehn Zeilen, der Rest ist von mir. Ohne mehr Material schreibe ich diese Szenen nur in einer anderen Sorte allgemein. **[Frage 1]**

Vorgehen pro Kapitel: Szene neu schreiben nach den Regeln aus dem alten Entwurf (kurz, konkret, Gefühle zeigen statt ansagen, Erzähler nur für Zeitsprünge), du liest gegen, dann kommt sie rein. Die Regeln kommen als `game/STIMME.md` ins Repo, das war geplant und fehlt noch.

### 6.2 Klassenfahrt

Die sechs Szenen der Klassenfahrt sind als echt markiert, haben aber keine einzige Originalzeile. Paul und Justin funktionieren weiter gut und bekommen mehr Text. Wenn es aus der Woche im April Nachrichten gibt, wären die hier am wertvollsten. **[Frage 1]**

### 6.3 Nebenfiguren

`conversations.ts` hat 19 Zeilen, ein Gespräch pro Figur, keine Jahreszeiten. Vorschlag wie im alten Entwurf: pro Figur ein Gespräch je Jahreszeit. Optional, wird früh gestrichen.

### 6.4 Objekttexte und dünne Orte

- 137 Texte an Gegenständen und Figuren, davon 17 mit mehr als zwei Sätzen. Kürzen und in Felices Stimme bringen.
- **Dünne Orte:** Im Hotelzimmer der Jungs gibt es keinen einzigen Gegenstand, in Radegast, am Schulweg und in Gölzau jeweils nur einen. Ziel: mindestens zwei, besser drei Dinge pro Ort. Echte Details von euch wären besser als ausgedachte. **[Frage 4]**

### 6.5 Halle

Die Herbstszene sagt „Und, wie war’s heute in Halle?“, aber was Felice in Halle macht, ist seit dem 18.10. offen. Solange das so ist, bleibt die Szene allgemein. **[Frage 5]**

## 7. Bilder für Chronik und Abenteuer

Reihenfolge nach Wirkung:

| Prio | Ort | Jetzt | Warum |
| --- | --- | --- | --- |
| 1 | Archiv | kleines SVG | Ende des Abenteuers, letzter Eindruck |
| 2 | Weihnachtsmarkt | SVG | Kapitel 2, einer der schönsten echten Momente |
| 3 | Spielplatz im Winter | SVG | Sommer ist schon gemalt, Winter fällt daneben ab |
| 4 | Hotel, Jungszimmer, Parlament, Europa-Park | Pixelbild aus Skript | Untereinander stimmig, nur flacher als die gemalten Orte. Kann bleiben |

Vorgehen wie gehabt: altes Bild als Vorlage für Grundriss, Türen und Wege, Stilvorlage `felice-bedroom-v10.webp` (innen) und `school-court-autumn-v092.webp` (außen), danach Hindernisse in `story.ts` nachziehen. Beim Archiv und beim Spielplatz muss zusätzlich der Abenteuer-Routentest (`tests/adventure-route.mjs`) grün bleiben, weil dort Rätselpunkte liegen.

**Bildquelle:** Higgsfield ist inzwischen hier angebunden, das Konto steht aber auf **0 Credits** (Free-Plan, heute geprüft). BEYOND hat gezeigt, dass ChatGPT mit `felice-bedroom-v10.webp` als Stilvorlage brauchbare Orte liefert (`public/beyond/*.png`). Das wäre der naheliegende Weg, auch fürs Archiv. **[Frage 3]**

## 8. Neuer Modus: „Jenseits der Zeit“ (aus BEYOND)

> **Stand 04.12.2026:** Alle vier Kapitel sind gebaut und spielbar, mit beiden Enden, eigenem Eintrag im Startmenü und eigenem Spielstand. Engine und Inhalt sind getrennt (8.5), Yuki läuft als Begleiter mit, Gewitter und Dunkelheit liegen als Ebenen über dem Zimmer. Was dafür erfunden wurde und wo es steht: `game/beyond/README.md`. Die Tabelle in 8.2 zeigt den Stand vor dem Umbau.
>
> **Stand 05.12.2026:** „Jenseits der Zeit“ **ersetzt** „Die verlorenen Erinnerungen“ (Frage 7). *Neues Spiel* im Startmenü startet es, daneben steht nur noch die Chronik „Unser Jahr“. Das alte Abenteuer (Inhalt, Cutscenes, Zielscheiben-Training, Erinnerungsarchiv als Ort, Routentest) ist aus dem Spiel genommen und liegt in der Git-Historie. Alte Spielstände unter `felice-elias.adventure.*` bleiben im Browser liegen und werden nicht mehr geladen. Wo dieser Plan unten noch beide Abenteuer nebeneinander beschreibt, ist das überholt.

### 8.1 Grundsatz: die Story rein, die Technik nicht

BEYOND ist ein eigenes Projekt (Vite, TypeScript, Canvas 2D, vorher Three.js) mit eigenem Dialog-, Speicher-, Inventar- und Hinweissystem. Das Pixelspiel hat all das schon, im Browser durchgetestet, auf Desktop und Handy. Übernommen werden deshalb **Geschichte, Figuren, Orte, Rätsel, Entscheidungen und Enden**, gebaut auf der bestehenden Abenteuer-Technik. Zwei Engines nebeneinander wären doppelte Fehlerquellen.

Was BEYOND dem Pixelspiel voraushat und mitkommt: der Begleiter Yuki, Vertrauen mit zwei Enden, Gewitter, und die Testidee „300 Zufallsläufe ohne Sackgasse, Abbruch an jeder Stelle ohne Sackgasse“. Die soll danach für beide Abenteuer gelten.

### 8.2 Die Geschichte laut den BEYOND-Notizen

| Kapitel | Ort | Inhalt | Stand in BEYOND |
| --- | --- | --- | --- |
| 1 | Felices Zimmer, Gewitternacht | Pfotenspuren und Wandzeichen, Yuki taucht auf. Rätsel 1 „Lichtzeichen“ und Rätsel 2 „Halsband“. Yuki verletzt sich, das Pflaster liegt in der Truhe bei Monopoly und Gitarre. Vertrauensentscheidung 1 von 3. Sternkreis, Spiegelportal, Abschlusskarte. 16 Story-Punkte, geschätzt 10 bis 20 Minuten | **Fertig:** 25 Tests, 300 Zufallsläufe ohne Sackgasse. Nicht von Hand komplett durchgespielt, nicht auf echten Handys |
| 2 | Auralis: schwebende Insel, kaputte Brücke, Elaras Werkstatt | Elara erklärt die Zeitmechanik, Rätsel 3 bis 5, Brumos Erinnerungskern, Sternenszene mit Vertrauensentscheidung 2 von 3, Zeitkristall für das Finale | Bilder da, Story nicht begonnen |
| 3 | Veyra: Dorfplatz, Nachtmarkt | Piko mit eigenem Stand auf dem Nachtmarkt | Bilder da, Story nicht begonnen |
| 4 | Elyndra: Wald, Tempel, Portal | eingefrorene Füchse, Zeitkristall im Tempel, Finale mit dem Chronisten, zwei Enden | Bilder da, Story nicht begonnen |

**Figuren:** Felice. Yuki, ein dunkelblauer Fuchs mit weißen Pfoten, Schal, Sanduhr und Raute auf der Stirn, als Begleiter. Elara, Uhrmacherin mit Silberhaar, violettem Mantel, Schürze, runder Goldbrille und Taschenuhr. Brumo, ein Steingolem mit Moos, Blüten und leuchtendem Kern. Piko, ein roter Panda mit Rucksack, Deckenrolle, Laterne, Monokel und Halstuch. Der Chronist in bodenlanger Robe, mit Schattengesicht, leuchtenden Augen, Buch und Uhrenring.

**Gegenstände:** Zeitkristall, Erinnerungskern, Taschenuhr, Zeitfragment, Karte, Glöckchen, Zahnradschlüssel, Sternenstaub, Uhrenbuch.

**Ehrlich:** Für Kapitel 2 bis 4 gibt es laut `OFFENE_PUNKTE.md` keine geschriebene Story, nur Schauplätze, Figuren und eine Zeile pro Kapitel. Welche der Rätsel 6 bis 14 in welches Kapitel gehören, wie sie funktionieren und was die zwei Enden sind, steht nirgends. „Die Story nehmen“ heißt für Kapitel 1 übertragen und für Kapitel 2 bis 4 schreiben. Und selbst für Kapitel 1 fehlen mir hier die Texte und Rätseldaten, die stecken im BEYOND-Code auf deinem PC. **[Frage 6]**

### 8.3 Wie es ins Pixelspiel passt

- **Eigener Modus im Startmenü** neben „Neues Spiel“ (Abenteuer) und „Unser Jahr“: **„Jenseits der Zeit“**. Eigener Spielstand `felice-elias.beyond.v1`, berührt die anderen nicht. *(Gebaut: Startmenü-Gruppe „Jenseits der Zeit“ mit „Geschichte beginnen“ / „Weiterspielen“, `game/adventure/stories.ts`. Seit 05.12.2026 ist es das einzige Abenteuer, mit „Neues Spiel“ / „Spiel fortsetzen“.)*
- **Kapitel 1 passt fast direkt:** BEYOND spielt es in Felices Zimmer aus dem Pixelspiel, erst direkt auf `felice-bedroom-v10.webp`, inzwischen auf einem Blender-Nachbau, der aus der Spielkamera genauso aussieht. Felice war dort erst der Pixelspiel-Atlas, inzwischen eine Blender-Figur. Im Pixelspiel nehmen wir wieder das Original: das gemalte Zimmer und Felices Atlas. Die Story-Punkte werden auf das Zimmer gesetzt (Koordinaten 0 bis 1 statt Bildpixel). Weil der Nachbau 1:1 auf dem Bild liegt, lassen sich die Positionen umrechnen. Neu als Ebenen über dem Bild, wie in BEYOND auch: Stehlampe, Wasserglas, Pfotenspuren, Wandzeichen, Sternkreis, Spiegelportal, Regen am Fenster.
- **Zwei Geschichten, die in Felices Zimmer beginnen und einen dunklen Gegenspieler haben** (Schatten und Chronist). Damit sich das nicht wie eine Kopie anfühlt, braucht es eine klare Antwort: Hängen sie zusammen (zum Beispiel: „Jenseits der Zeit“ spielt nach der Rettung von Elias, der Chronist ist der, der den Schatten geschickt hat) oder stehen sie für sich? **[Frage 7]**
- **Elias kommt in den BEYOND-Notizen nicht vor.** Das ganze Pixelspiel heißt „Felice × Elias“. Ein Modus ganz ohne ihn fällt aus dem Rahmen, es sei denn, das ist Absicht (zum Beispiel, weil die Geschichte dein Geschenk an sie ist und du der Erzähler bist). **[Frage 7]**

### 8.4 Was im Pixelspiel dafür gebaut werden muss

| Baustein | Gibt es schon? | Arbeit |
| --- | --- | --- |
| Rätselfenster, Hinweise in drei Stufen, Tagebuch, Tasche, Speichern mit Checkpoint | ja, im Abenteuer | Engine von Inhalten trennen (8.5) |
| Gegenstände kombinieren | ja: `combineItems` und der Knopf in der Tasche sind gebaut, `RECIPES` ist nur leer | nur Daten |
| Dialoge mit Entscheidungen | ja | nichts |
| Vertrauen (3 Entscheidungen) und zwei Enden | halb: gewählte Antworten werden schon als Flags gemerkt („Deine Worte“) | Zählen und Ende wählen, klein |
| Begleiter Yuki: folgt, sitzt, legt den Kopf schief, schläft bei Pause ein, erschrickt bei Donner, humpelt, lässt sich streicheln, wird umgesetzt, wenn er feststeckt | nur Elias als Mitläufer in der Chronik (`followingElias`, steckt in `Game.tsx`) | neues Modul `game/companion.ts`, das Elias danach auch benutzt. Mittel bis groß |
| Regen, Donner, Blitz | nein, nur Blätter, Schnee und Lampen | eigene Effekt-Ebene, mittel |
| Neue Orte für Kapitel 2 bis 4 (8 Bilder) | lokal in BEYOND | pro Ort Bild, Hindernisse, Ausgänge, Spawnpunkt |
| Figuren-Atlanten Yuki, Elara, Brumo, Piko, Chronist | lokal in BEYOND, aus Blender im selben Raster wie Felices Atlas (unten, links, oben, rechts × stehen, Schritt A, Schritt B) | übernehmen, Stil prüfen (8.6) |

### 8.5 Abenteuer-Engine von Inhalten trennen

Heute importieren `engine.ts`, `useAdventure.ts`, `AdventureUI.tsx`, `PuzzlePanel.tsx` und `TargetChallenge.tsx` direkt aus `content.ts`, und Kapitel (`ChapterId`) und Speicherschlüssel sind fest verdrahtet. Für eine zweite Geschichte wird der Inhalt ein Objekt (Kapitel, Rätsel, Hotspots, Gegenstände, Rezepte, Aufgaben, Akzentfarbe, Speicherschlüssel), das die Engine übergeben bekommt. „Die verlorenen Erinnerungen“ wird der erste Inhalt, „Jenseits der Zeit“ der zweite.

Die Engine wird **nicht kopiert**. Zwei Kopien laufen nach drei Wochen auseinander, und jeder Fehler muss doppelt gefunden werden. Abgesichert wird der Umbau durch den bestehenden Routentest und den Browser-Test: „Die verlorenen Erinnerungen“ muss danach exakt gleich laufen.

### 8.6 Grafik

- **Felice** bleibt der Pixelspiel-Atlas, nicht die Blender-Figur aus BEYOND. Sie ist in allen Modi dieselbe.
- **Orte:** BEYOND hat lokal zwei Sätze für Kapitel 2 bis 4: gemalte ChatGPT-Bilder (`public/beyond/*.png`, mit `felice-bedroom-v10.webp` als Stilvorlage) und Blender-Welten aus Kenney-Bausätzen, zu denen es fertige Daten für Boden, Hindernisse und Laufpunkte gibt. Vorschlag: die **gemalten** Bilder nehmen, weil sie zu den Pixelspiel-Orten passen, und die Blender-Daten als Vorlage für Hindernisse und Wege. Die Kenney-Welten neben dem gemalten Schulhof würden wie ein anderes Spiel aussehen. **[Frage 3]**
- **Figuren:** Die Blender-Figuren haben den Kenney-Look (kantig, wenige Farben). Neben Felices gemaltem Atlas kann das aufgesetzt wirken. Bevor alles eingebaut wird: ein Testbild mit Felice und Yuki im Zimmer. Wenn es beißt, in Blender mit Pixelspiel-Palette und Umriss neu rendern, das Skript (`scripts/blender/kenney_figuren.py`) gibt es lokal.
- Die Dateien müssen von deinem PC kommen (hochladen oder per Repo), siehe **[Frage 6]**. Nur fertige PNG/WebP, keine `.blend`-Dateien und keine Kenney-Rohpakete ins Repo.

### 8.7 Rechte, weil das Repo öffentlich ist

- **Kenney-Modelle:** CC0, unproblematisch. Kommen trotzdem in den Abspann.
- **ChatGPT-Bilder:** unproblematisch.
- **Referenzbilder in `figuren/yoki/` und `figuren/uhrmacher/`:** Herkunft laut `ASSETS.md` ungeklärt. Die BEYOND-Porträts von Yuki und Elara sind Ausschnitte daraus. Die kommen nicht ins öffentliche Repo, bis du die Herkunft bestätigst. Ersatz wären Porträts aus den Blender-Figuren. **[Frage 8]**
- **`public/audio/intro.mp3`** liegt schon jetzt öffentlich im Pixelspiel, und laut BEYONDs `ASSETS.md` ist die Herkunft nicht dokumentiert. Das ist unabhängig von BEYOND ein offener Punkt. **[Frage 8]**

### 8.8 Umfang

- **Kapitel 1 übertragen: groß.** Engine trennen, Begleiter, Gewitter, 16 Story-Punkte, zwei Rätsel, Tests.
- **Kapitel 2 bis 4: sehr groß.** Schreiben statt übertragen, dazu 8 Orte, 4 Figuren und 12 Rätsel. Zum Vergleich: Das ganze bestehende Abenteuer hat 6 Haupträtsel.
- Deshalb: 2.0 bringt Kapitel 1, danach wird jedes Kapitel eine eigene Version (2.1 Auralis, 2.2 Veyra, 2.3 Elyndra). Jedes Kapitel wird vorher als Text skizziert und von dir abgenommen, bevor Code entsteht.

## 9. Technik

1. **`Game.tsx` gezielt aufteilen, nicht komplett.** Nur was für Abschnitt 5 und 8 angefasst wird: das Abenteuer-Rendering (Skripte, Brief, Abspann, Übergänge) nach `adventure/`, die Dialogsteuerung (`finishDialogue` und Co.) in eine eigene Datei, die HUD-Verdrahtung zu `GameUI.tsx`, der Mitläufer nach `companion.ts`. Ziel: unter 60 KB, und „Jenseits der Zeit“ fügt `Game.tsx` nichts hinzu außer dem Moduswechsel.
2. **Inszenierte Szenen als Daten**, zusammen mit 6.1: Szenentexte und Reaktionen pro Kapitel nach `game/texte/`, neben die Originalzeilen. Dann liest du ein Kapitel in einer Datei gegen statt in `timeline.ts` und `reactions.ts`. Dasselbe gilt für „Jenseits der Zeit“: Texte in `game/beyond/`, getrennt von Regeln.
3. **Tests** (neu): keine inszenierte Szenenzeile über zwei Sätze, jeder Ort hat mindestens zwei Dinge zum Anschauen, keine `version-*`-Klasse im CSS, kein „Album“ in Spieltexten, Zufallsläufe ohne Sackgasse für beide Abenteuer, jeder Story-Punkt in „Jenseits der Zeit“ erreichbar.
4. Die 11 Lint-Warnungen werden beim Aufteilen mit erledigt.
5. Am Ende `package.json` auf `2.0.0`, `spiel/` neu bauen, Browser-Test komplett, auch für den neuen Modus.

## 10. Reihenfolge

| Phase | Inhalt | Braucht |
| --- | --- | --- |
| 1 | Namen vereinheitlichen (5.1) und Texttest | Frage 2 |
| 2 | `ui.css`, `version-*` auflösen, Abenteuer-HUD im Papier-Look (5.2, 5.3), dabei `Game.tsx` gezielt aufteilen (9.1) | nichts |
| 3 | Abenteuer-Engine von Inhalten trennen, Zufallslauf-Tests (8.5). **Umgesetzt** am 03.12.2026, siehe [`adventure/README.md`](adventure/README.md) | nichts |
| 4 | „Jenseits der Zeit“ Kapitel 1: Begleiter, Gewitter, Zimmer-Ebenen, Story-Punkte, Rätsel 1 und 2 (8.3, 8.4) | Frage 6, 7, 8 |
| 5 | Archiv-Bild (7, Prio 1) | Frage 3 |
| 6 | Chronik-Texte ab Januar, Klassenfahrt, Objekttexte, dünne Orte (6) | Frage 1, 4, 5 |
| 7 | Restliche Bilder (7, Prio 2 und 3), Nebenfiguren (6.3) | Frage 3 |
| 8 | Durchlauf Desktop und Handy, Version 2.0 | alles davor |
| danach | 2.1 Auralis, 2.2 Veyra, 2.3 Elyndra, je erst Story-Skizze, dann Bau | Frage 6, 7 |

Phase 1 und 2 kommen bewusst vor „Jenseits der Zeit“: Wenn der neue Modus auf das alte CSS gebaut wird, wird das Aufräumen danach doppelt so teuer, und es gibt einen dritten Look.

Wenn die Zeit knapp wird, in dieser Reihenfolge streichen: Spätfolgen von Antworten, Nebenfiguren je Jahreszeit, Klassenfahrt-Bilder, Spielplatz im Winter, Gewitter nur als Standbild statt Animation, Yukis Verhalten auf folgen, sitzen und humpeln reduzieren. **Nicht streichen:** ein Name, ein Look, Engine trennen statt kopieren, das Archiv-Bild.

## 11. Risiken

- **Das Pixelspiel verliert sein Profil.** Es ist eure echte Geschichte mit echten Orten und echten Nachrichten. Ein Fantasy-Modus mit Fuchs, Golem und Panda ist etwas anderes. Gegenmittel: klare Trennung im Startmenü, gemeinsamer Look, und eine bewusste Antwort auf Frage 7, wie die Geschichten zusammenhängen.
- **Kapitel 2 bis 4 existieren nur als Skizze.** Wenn nach Kapitel 1 die Luft raus ist, steht ein angefangener Modus im Menü. Gegenmittel: Kapitel 1 endet sauber mit „Fortsetzung folgt“, jedes weitere Kapitel erst als Text abnehmen.
- **Der BEYOND-Code ist nicht erreichbar.** Ohne ihn baue ich Kapitel 1 aus der Beschreibung nach, nicht aus dem Original. Gegenmittel: Frage 6.
- **Texte klingen nur anders, nicht besser.** Für die Chronik ab Januar gibt es kaum echtes Material. Gegenmittel: Frage 1, und jedes Kapitel liest du gegen, bevor es reinkommt.
- **Engine-Umbau bricht das bestehende Abenteuer.** Gegenmittel: Routentest, Spielstände vor jedem Rätsel (`adventure-snapshots.mjs`) und Browser-Test müssen vorher und nachher gleich sein.
- **CSS-Aufräumen verschiebt Layouts auf dem Handy.** Gegenmittel: Screenshots vorher und nachher in zwei Handygrößen, der Browser-Test läuft nach jeder Datei.
- **Neues Archiv-Bild passt nicht zu Kollisionen und Rätselpunkten.** Gegenmittel: Grundriss vom alten SVG übernehmen, Routentest muss grün bleiben.

## 12. Offene Fragen

1. **Mehr echtes Material ab Januar 2026:** Darf ich mit `scripts/chat-import.mjs` weitere Stellen aus eurem Chat auswählen, für Neujahr bis Oktober und besonders die Klassenfahrt im April? Gleiche Regeln wie bisher (kurze schöne Stellen, Familie, Gesundheit, frühere Beziehungen und Intimes bleiben draußen). Dafür muss der Export lokal bei dir liegen, das Repo hat ihn nicht. **Achtung:** Anders als `public/chat/` liegt `game/texte/` im öffentlichen Repo und steckt im gebauten Spiel (`spiel/assets/`, und auf GitHub Pages, falls die Seite eingeschaltet ist). Die rund 380 Zeilen dort kann schon jetzt jeder lesen, und jede weitere Zeile auch. Wenn dir das nicht recht ist, wäre die Alternative, dass ich die Szenen mit echten Details aus deinen Antworten schreibe, ohne wörtliche Nachrichten.
2. **Namen:** „Erinnerungsbuch“ in der Chronik, „Tagebuch“ in beiden Abenteuern mit Reiter „Erinnerungen“, „Album“ überall raus. Passt das, oder willst du einen einzigen Namen für alle Modi?
3. **Bilder:** ChatGPT wie bei BEYOND, Higgsfield-Credits kaufen, oder nur das Archiv neu und der Rest bleibt? Und für „Jenseits der Zeit“: die gemalten ChatGPT-Orte statt der Kenney-Welten, einverstanden?
4. **Dünne Orte:** Okay, dass keine Orte zusammengelegt werden? Gibt es echte Details für Radegast, den Schulweg, Gölzau und das Hotelzimmer der Jungs (was liegt da, was hängt da)?
5. **Halle:** Was macht Felice in Halle (Schule, Ausbildung)? Gibt es einen Ort dort für ein Bild?
6. **BEYOND-Quellen:** Ich komme an den BEYOND-Code nicht ran. Er liegt nicht auf GitHub, und auf deinem PC (DESKTOP-N73KND0) steht der Ordner „projekte“ zwar in der Remote-Control-Liste, wird für Cloud-Sitzungen aber nicht freigegeben. Unter Windows hilft oft ein Update der Claude-App. Drei Wege: (a) BEYOND in ein **privates** GitHub-Repo schieben, dann hole ich es mir hier rein (am besten), (b) `src/` plus die fertigen Bilder aus `public/beyond/` als ZIP hochladen, (c) Remote Control für „projekte“ zum Laufen bringen.
   **Antwort (03.12.2026):** Weg (a). BEYOND liegt im **privaten** Repo `kr511/beyond` (Branch `main`), ohne `figuren/` und ohne die Kenney-Rohpakete. Die Porträts `public/portraits/yuki.jpg` und `elara.jpg` sind dort enthalten, gehören aber nach Frage 8 nicht in dieses öffentliche Repo.
7. **Zusammenhang und Elias:** Hängen „Die verlorenen Erinnerungen“ und „Jenseits der Zeit“ zusammen, oder stehen sie für sich? Und kommt Elias in „Jenseits der Zeit“ vor, oder ist er bewusst nicht dabei?
   **Antwort (03.12.2026):** Wird später entschieden, spätestens bevor Kapitel 2 geschrieben wird.
   **Entscheidung (05.12.2026):** „Jenseits der Zeit“ ersetzt „Die verlorenen Erinnerungen“; es gibt keinen Zusammenhang, das alte Abenteuer ist aus dem Spiel genommen. Elias kommt in „Jenseits der Zeit“ so, wie es gebaut ist, nur als Erinnerung in den Zeitfragmenten vor; dazu gab es keine eigene Entscheidung.
8. **Rechte:** Woher stammen die Referenzbilder in `figuren/yoki/` und `figuren/uhrmacher/`, und woher `intro.mp3`? Solange das offen ist, bleiben die Porträts draußen. `intro.mp3` ist schon öffentlich.
   **Antwort (03.12.2026) zu den Referenzbildern:** Sie und die Porträts daraus kommen nicht in dieses öffentliche Repo. Porträts von Yuki und Elara entstehen aus den Blender-Figuren. Zu `intro.mp3` ist noch nichts geklärt.
9. **Eigene Fotos und Sprachnachrichten:** Das Abenteuer kann pro Erinnerungsfragment ein Foto und eine Sprachnachricht zeigen (`mementos` der Geschichte, seit 05.12.2026 in `game/beyond/content.ts`), die Liste ist leer. Gibt es welche, die rein dürfen? Wichtig: Das Repo ist **öffentlich**, und `public/adventure-memories/` steht anders als `public/chat/` nicht in `.gitignore`. Alles, was dort landet, wäre also für jeden sichtbar. Vorschlag: Ordner in `.gitignore` aufnehmen, Fotos nur lokal, online bleiben die Einträge leer wie beim Chat.
10. **Erinnerungsstücke** (offen seit 18.10.): welche echten, mit Datum und kurzer Beschreibung?
