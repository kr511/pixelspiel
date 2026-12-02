# Plan Version 2.0 (überarbeitet)

Stand: 02.12.2026, Basis `main` nach PR 41 (Version 1.5). Ersetzt den Entwurf vom 14.10.2026, der auf 1.1 aufbaute. Seitdem sind 1.2 bis 1.5, das Abenteuer „Die verlorenen Erinnerungen“ und der Chat-Import dazugekommen, deshalb ist ein Teil des alten Entwurfs erledigt, ein Teil überholt und ein Teil schlechter geworden. Das hier ist wieder ein Entwurf zum Abstimmen, nichts davon ist umgesetzt. Punkte, die deine Entscheidung brauchen, sind mit **[Frage]** markiert und stehen gesammelt in Abschnitt 11.

Alle Zahlen unten sind am 02.12.2026 am Code gemessen (Tests, Lint, Skripte über die echten Daten, Screenshots im Browser), nicht geschätzt.

## Kurzfassung

- **Erledigt** sind die Chatabende (alle zwölf laufen mit echten Nachrichten), Antworten mit Wirkung und das schlanke HUD der Chronik.
- **Schlechter geworden** sind `Game.tsx` (83 auf 113 KB) und das CSS (rund 2100 Zeilen, 740 `version-*`-Stellen). Dazu kommt ein neues Problem: Chronik und Abenteuer sehen aus wie zwei verschiedene Spiele und benutzen fünf Namen für das Erinnerungsbuch.
- **Rausfliegen** sollten das Zusammenlegen von Orten, die Speicherstand-Migration und „Handy als Zentrale“. Das Abenteuer braucht die Orte, und das Buch aus 1.3 funktioniert.
- **2.0 heißt jetzt:** ein Spiel statt zwei (Namen, Look), die letzten leblosen Texte ab Januar 2026 und ein richtiges Bild für das Abenteuer-Finale, das gerade das schlichteste Bild im ganzen Spiel ist.

## 1. Worum es in 2.0 jetzt geht

Der Kern vom 14.10. gilt weiter: 2.0 macht das Spiel **gut**, nicht größer. Was sich geändert hat: Es gibt jetzt zwei Modi, die sich Welt, Figuren und Dialogbox teilen, aber nicht Aussehen und Begriffe. Deshalb drei Ziele:

1. **Ein Spiel, nicht zwei.** Gleiche Namen, gleicher Look für Knöpfe und Panels in Chronik und Abenteuer.
2. **Die letzten leblosen Stellen.** Die inszenierten Alltagsszenen ab Januar 2026 klingen noch wie im alten Entwurf beschrieben, und für Kapitel 3 bis 8 gibt es kaum echtes Material.
3. **Die letzten Bilder, die rausfallen.** Allen voran das Archiv, in dem das Abenteuer endet.

Ausdrücklich nicht Teil von 2.0: neue Kapitel, ein dritter Modus, Mehrspieler, Online-Funktionen.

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
- **Zwei Looks.** Die Chronik ist durchgehend Tagebuchpapier (hell, Rosé, Washi-Tape). Im Abenteuer sind Questkarte und Menüknopf dunkles Violett, die Dialogbox darunter aber Papier. Nebeneinander sehen die Modi aus wie zwei Spiele.
- **Fünf Namen für ein Ding.** Chronik: Knopf „Erinnerungen“, Buch „Erinnerungsbuch“, im Handy „Das ganze Album öffnen“, im Finale „Euer Album öffnet sich gleich“. Abenteuer: „Tagebuch“ auf J, darin der Reiter „Erinnerungsalbum“, im Pausenmenü auch „Erinnerungsalbum“. Die README sagt „Erinnerungsalbum (Chronik)“. Die Entscheidung vom 18.10. war „überall Erinnerungen“, 1.3 hat dann „überall Erinnerungsbuch“ gebaut, beides ist nicht durchgezogen.
- **Das Abenteuer endet im schlichtesten Bild des Spiels.** Das Archiv (`archive-v1.svg`) ist eine kleine SVG-Fläche mit Regalen und einem Lichtstreifen, während der Prolog in Felices gemaltem Zimmer beginnt. Ausgerechnet der Höhepunkt sieht am billigsten aus.

## 4. Was vom alten Entwurf rausfliegt

| Alter Punkt | Warum streichen |
| --- | --- |
| 6.2 Orte zusammenlegen (Radegast + Haltestelle, Gölzau + Schießstand, Schulweg) | Das Abenteuer braucht Radegast (Rätsel 2) und die Haltestelle mit dem Schattenbus als eigene Orte, beide kommen in `adventure/content.ts` zusammen 18 mal vor. Zusammenlegen hieße Rätsel umbauen, nur um Laufwege in der Chronik zu sparen. Gölzau und Schulweg sind im Abenteuer zwar gesperrt, aber dafür allein lohnt sich ein neues Bild plus Migration nicht. Stattdessen werden die dünnen Orte gefüllt (Abschnitt 6.4). |
| 7.3 Speicherstand-Migration `timeline.v09` nach `v2` | Ohne zusammengelegte Orte gibt es nichts zu migrieren. `answers` steht schon im Speicherstand. |
| 5.1 Handy als Zentrale, Buch fällt weg | 1.3 hat das Buch als aufgeschlagenes Buch gebaut und Tasche, Karte und Spielstand ins Pausenmenü gezogen. Das funktioniert. Noch einmal umbauen wäre Arbeit ohne Gewinn. Übrig bleibt nur: ein Name (Abschnitt 5.1). |
| 5.3 Ziel „CSS unter 400 Zeilen“ | Unrealistisch mit Buch, Handy, Akte, Rätselfenstern, Zielscheiben und Abspann in zwei Modi. Neues Ziel siehe 5.3. |
| 4.3 Chatabende ausbauen | Erledigt (Abschnitt 2). |

## 5. Oberfläche: ein Spiel, nicht zwei

### 5.1 Ein Name

Vorschlag **[Frage 2]**:

- **Chronik:** überall **„Erinnerungsbuch“**, weil es inzwischen wirklich als Buch aussieht. Das betrifft den Knopf oben rechts, den Link im Handy und den Satz im Finale.
- **Abenteuer:** **„Tagebuch“** bleibt als Name fürs Ganze, weil dort Aufgaben, Akte und Einstellungen mit drin sind. Der Reiter heißt **„Erinnerungen“** statt „Erinnerungsalbum“.
- **„Album“ fliegt überall raus**, auch aus der README. Der Texttest (`texte.test.mjs`) bekommt „Album“ und „Erinnerungsalbum“ als verbotene Wörter, damit es nicht zurückkommt.

Aufwand: klein. Lohnt sich als erster Schritt, weil man es sofort sieht.

### 5.2 Ein Look

- Questkarte, Menüknopf und die vier Knöpfe (Tagebuch, Akte, Tasche, Hinweis) im Abenteuer bekommen denselben Papier-Look wie die Chronik-Knöpfe.
- **Violett bleibt, aber nur für den Schatten:** Schattensiegel, Barriere, Archiv, Schatten-Dialoge. Damit hat die Farbe eine Bedeutung und ist kein zweites Design.
- Pausenmenü, Tagebuch und Erinnerungsbuch teilen sich Rahmen, Schriften und Abstände.

### 5.3 CSS aufräumen

- Eine Datei `game/ui.css` mit den gemeinsamen Variablen (Farben, Abstände, Schriften, Rahmen, Schatten). Chronik und Abenteuer benutzen nur noch die.
- Die `version-*`-Klassen werden aufgelöst, Datei für Datei, jeweils mit Screenshot-Vergleich vorher und nachher. Der Browser-Test (`scripts/check-game-browser.py`) macht schon Screenshots auf Desktop und zwei Handygrößen, die werden dafür als Vergleich genutzt.
- `tagebuch.css` (88 KB) wird nach Bauteil geteilt: Buch, Handy, Pausenmenü, Startbildschirm, Abspann.
- **Ziel:** 0 Stellen mit `version-*`, keine CSS-Datei über 30 KB, und außer dem Abenteuer-HUD sieht nichts anders aus als vorher. Ein Test prüft, dass keine `version-*`-Klasse zurückkommt.

## 6. Texte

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

`conversations.ts` hat 19 Zeilen, ein Gespräch pro Figur, keine Jahreszeiten. Vorschlag wie im alten Entwurf: pro Figur ein Gespräch je Jahreszeit. Optional, wird als zweites gestrichen.

### 6.4 Objekttexte und dünne Orte

- 137 Texte an Gegenständen und Figuren, davon 17 mit mehr als zwei Sätzen. Kürzen und in Felices Stimme bringen.
- **Dünne Orte:** Im Hotelzimmer der Jungs gibt es keinen einzigen Gegenstand, in Radegast, am Schulweg und in Gölzau jeweils nur einen. Ziel: mindestens zwei, besser drei Dinge pro Ort. Echte Details von euch wären besser als ausgedachte. **[Frage 4]**

### 6.5 Halle

Die Herbstszene sagt „Und, wie war’s heute in Halle?“, aber was Felice in Halle macht, ist seit dem 18.10. offen. Solange das so ist, bleibt die Szene allgemein. **[Frage 5]**

## 7. Bilder

Reihenfolge nach Wirkung:

| Prio | Ort | Jetzt | Warum |
| --- | --- | --- | --- |
| 1 | Archiv | kleines SVG | Ende des Abenteuers, letzter Eindruck |
| 2 | Weihnachtsmarkt | SVG | Kapitel 2, einer der schönsten echten Momente |
| 3 | Spielplatz im Winter | SVG | Sommer ist schon gemalt, Winter fällt daneben ab |
| 4 | Hotel, Jungszimmer, Parlament, Europa-Park | Pixelbild aus Skript | Untereinander stimmig, nur flacher als die gemalten Orte. Kann bleiben |

Vorgehen wie gehabt: altes Bild als Vorlage für Grundriss, Türen und Wege, Stilvorlage `felice-bedroom-v10.webp` (innen) und `school-court-autumn-v092.webp` (außen), danach Hindernisse in `story.ts` nachziehen. Beim Archiv und beim Spielplatz muss zusätzlich der Abenteuer-Routentest (`tests/adventure-route.mjs`) grün bleiben, weil dort Rätselpunkte liegen.

**Bildquelle ist weiter offen.** Higgsfield ist inzwischen hier angebunden, das Konto steht aber auf **0 Credits** (Free-Plan, heute geprüft). Alternative: ChatGPT mit fertigen Prompts von mir. **[Frage 3]**

## 8. Technik

1. **`Game.tsx` gezielt aufteilen, nicht komplett.** Nur was für Abschnitt 5 angefasst wird: das Abenteuer-Rendering (Skripte, Brief, Abspann, Übergänge) nach `adventure/`, die Dialogsteuerung (`finishDialogue` und Co.) in eine eigene Datei, die HUD-Verdrahtung zu `GameUI.tsx`. Ziel: unter 60 KB. Kein Umbau um des Umbaus willen, das Spiel läuft.
2. **Inszenierte Szenen als Daten**, zusammen mit 6.1: Szenentexte und Reaktionen pro Kapitel nach `game/texte/`, neben die Originalzeilen. Dann liest du ein Kapitel in einer Datei gegen statt in `timeline.ts` und `reactions.ts`.
3. **Tests** (neu): keine inszenierte Szenenzeile über zwei Sätze, jeder Ort hat mindestens zwei Dinge zum Anschauen, keine `version-*`-Klasse im CSS, kein „Album“ in Spieltexten.
4. Die 11 Lint-Warnungen werden beim Aufteilen mit erledigt.
5. Am Ende `package.json` auf `2.0.0`, `spiel/` neu bauen, Browser-Test komplett.

## 9. Reihenfolge

| Phase | Inhalt | Braucht |
| --- | --- | --- |
| 1 | Namen vereinheitlichen (5.1) und Texttest | Frage 2 |
| 2 | `ui.css`, `version-*` auflösen, Abenteuer-HUD im Papier-Look (5.2, 5.3), dabei `Game.tsx` gezielt aufteilen (8.1) | nichts |
| 3 | Archiv-Bild (7, Prio 1) | Frage 3 |
| 4 | Texte Kapitel 3 bis 8, Klassenfahrt, Objekttexte, dünne Orte (6) | Frage 1, 4, 5 |
| 5 | Restliche Bilder (7, Prio 2 und 3) | Frage 3 |
| 6 | Nebenfiguren (6.3), Durchlauf Desktop und Handy, Version 2.0 | alles davor |

Anders als im alten Entwurf steht die Technik nicht mehr allein vorne. Phase 1 ist klein und sofort sichtbar, Phase 2 macht den Umbau dort, wo er gebraucht wird.

Wenn die Zeit knapp wird, in dieser Reihenfolge streichen: Spätfolgen von Antworten, Nebenfiguren je Jahreszeit, Klassenfahrt-Bilder, Spielplatz im Winter. **Nicht streichen:** ein Name, ein Look, das Archiv-Bild, die Szenen ab Januar.

## 10. Risiken

- **Texte klingen nur anders, nicht besser.** Bleibt das größte Risiko, weil es ab Januar kaum echtes Material gibt. Gegenmittel: Frage 1, und jedes Kapitel liest du gegen, bevor es reinkommt.
- **CSS-Aufräumen verschiebt Layouts auf dem Handy.** Gegenmittel: Screenshots vorher und nachher in zwei Handygrößen, der Browser-Test läuft nach jeder Datei.
- **Neues Archiv-Bild passt nicht zu Kollisionen und Rätselpunkten.** Gegenmittel: Grundriss vom alten SVG übernehmen, Routentest muss grün bleiben.
- **Aufwand gegen Nutzen.** Das Spiel ist spielbar und fertig, 2.0 ist Politur. Wenn nur Zeit für zwei Dinge ist: Namen vereinheitlichen und das Archiv-Bild. Das sind die zwei Stellen, die man beim Spielen wirklich merkt.

## 11. Offene Fragen

1. **Mehr echtes Material ab Januar 2026:** Darf ich mit `scripts/chat-import.mjs` weitere Stellen aus eurem Chat auswählen, für Neujahr bis Oktober und besonders die Klassenfahrt im April? Gleiche Regeln wie bisher (kurze schöne Stellen, Familie, Gesundheit, frühere Beziehungen und Intimes bleiben draußen). Dafür muss der Export lokal bei dir liegen, das Repo hat ihn nicht. **Achtung:** Anders als `public/chat/` liegt `game/texte/` im öffentlichen Repo und steckt im gebauten Spiel (`spiel/assets/`, und auf GitHub Pages, falls die Seite eingeschaltet ist). Die rund 380 Zeilen dort kann schon jetzt jeder lesen, und jede weitere Zeile auch. Wenn dir das nicht recht ist, wäre die Alternative, dass ich die Szenen mit echten Details aus deinen Antworten schreibe, ohne wörtliche Nachrichten.
2. **Namen:** „Erinnerungsbuch“ in der Chronik, „Tagebuch“ im Abenteuer mit Reiter „Erinnerungen“, „Album“ überall raus. Passt das, oder willst du einen einzigen Namen für beide Modi?
3. **Bilder:** Higgsfield-Credits kaufen, ChatGPT mit meinen Prompts, oder nur das Archiv neu und der Rest bleibt?
4. **Dünne Orte:** Okay, dass keine Orte zusammengelegt werden? Gibt es echte Details für Radegast, den Schulweg, Gölzau und das Hotelzimmer der Jungs (was liegt da, was hängt da)?
5. **Halle:** Was macht Felice in Halle (Schule, Ausbildung)? Gibt es einen Ort dort für ein Bild?
6. **Eigene Fotos und Sprachnachrichten:** Das Abenteuer kann pro Erinnerungsfragment ein Foto und eine Sprachnachricht zeigen (`MEMENTOS` in `adventure/content.ts`), die Liste ist leer. Gibt es welche, die rein dürfen? Wichtig: Das Repo ist **öffentlich**, und `public/adventure-memories/` steht anders als `public/chat/` nicht in `.gitignore`. Alles, was dort landet, wäre also für jeden sichtbar. Vorschlag: Ordner in `.gitignore` aufnehmen, Fotos nur lokal, online bleiben die Einträge leer wie beim Chat.
7. **Erinnerungsstücke** (offen seit 18.10.): welche echten, mit Datum und kurzer Beschreibung?
