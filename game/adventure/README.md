# Abenteuer-Modus und Abenteuer-Engine

Das Abenteuer im Startmenü ist seit dem 05.12.2026 **„Jenseits der Zeit“** (BEYOND): „Neues Spiel“ startet es, „Spiel fortsetzen“ lädt den Spielstand. Felice ist die spielbare Hauptfigur. Um 02:17 fällt der verletzte Zeitfuchs Yuki durch ihr Fenster, und sie bringt ihn durch Auralis und Veyra zurück nach Elyndra. Die Geschichte selbst und was an ihr erfunden wurde, steht in [`game/beyond/README.md`](../beyond/README.md).

Das Abenteuer ist ein eigener Spielmodus neben der Chronik **„Unser Jahr“**. Beide teilen Welt, Bewegung, Kollisionen, Figuren, Dialogbox, Ruheplätze und Ton. Die Chronik hat eigene Spielstände und wird vom Abenteuer nie verändert.

Das frühere Abenteuer **„Die verlorenen Erinnerungen“** (Elias und der Schatten, sechs Haupt-Rätsel, ca. 30 Minuten) ist am 05.12.2026 aus dem Spiel genommen worden. Es liegt weiter in der Git-Historie: Inhalt in `game/adventure/content.ts`, Minispiel in `TargetChallenge.tsx`, Routentest in `tests/adventure-route.mjs`. Alte Spielstände unter `felice-elias.adventure.*` bleiben im Browser liegen. Das Spiel liest sie nicht mehr und löscht sie nicht.

## Ablauf und geplante Spielzeit

| Kapitel | geplant | Rätsel |
|---|---|---|
| 1 · Die Nacht, in der alles begann (Felices Zimmer, 02:17) | 15 Min. | Lichtzeichen, Halsband |
| 2 · Auralis | 25 Min. | Zahnradwerk, Erinnerungskern, schwebende Brücke, Sternbild |
| 3 · Veyra | 25 Min. | Wer bin ich?, Tauschkette, Brunnen der Erinnerungen, Buch von Veyra |
| 4 · Elyndra | 25 Min. | Glühpilze, stiller Bach, Tempeltor, letzter Zeitanker |

Die Minuten sind **geplant**, nicht gemessen. Die tatsächliche Spielzeit zählt das Spiel selbst (nur aktive Zeit, ohne Pause) und zeigt sie im Tagebuch je Kapitel und im Abspann.

## Hinweise

Jedes Rätsel hat drei freiwillige Hinweisstufen (Richtung → konkreter Tipp → Lösung) im Rätselfenster und über „Hinweis“. Überspringen wird nach Fehlversuchen angeboten und gibt dieselbe Belohnung.

## Speichern

- Hauptslot `felice-elias.beyond.v1` und Checkpoint `felice-elias.beyond.checkpoint` in `localStorage` (Inhalt: Spielstand **Version 2**).
- Automatisch bei jeder Aktion, jedem Ortswechsel, alle 30 s (Position, Spielzeit) und beim Verlassen/Verstecken der Seite. Der Checkpoint wird nach jedem gelösten Rätsel, jedem Kapitelwechsel und beim manuellen Speichern geschrieben („Spiel speichern“ im Pausenmenü bzw. Tagebuch → Einstellungen).
- Gesichert: Ort, Position, Kapitel, Inventar, Hinweise/Schlussfolgerungen, Rätselzustände (Fehlversuche, Hinweisstufe), Fragmente, Quest-Markierungen, Einstellungen, Spielzeit.
- Laden prüft streng (Version, Orte der Geschichte, IDs, Position begehbar), repariert Belohnungen gelöster Rätsel und berechnet das Kapitel neu.
- Beschädigter Hauptslot: Das Startmenü bietet „Letzten Checkpoint fortsetzen“ oder „Neues Spiel“. Der beschädigte Text wird unter `felice-elias.beyond.damaged` aufbewahrt und nie stillschweigend gelöscht.
- Startmenü und Pausenmenü erklären, dass gelöschte Browserdaten den lokalen Spielstand entfernen können.

## Smartphone

Joystick (unten links), Aktionsknopf (unten rechts), HUD-Knöpfe Tagebuch · Akte · Tasche · Hinweis, Pause oben rechts. Alle Rätsel sind Tipp-Knöpfe, keine Texteingabe. Kurze Querformat-Bildschirme bekommen kompakte, scrollbare Start- und Rätselfenster. Installierbar als PWA (`public/manifest.webmanifest`, `public/sw.js`, Icons aus `scripts/make-icons.mjs`); der Service Worker cached nur Dateien, nie Spielstände.

## Blender-Effekte

`scripts/blender/render_fx.py` baut die Effekte als Pixel-Sprite-Sheets nach `public/fx/`: Fragment (Belohnung nach einem Rätsel oder Zeitfragment), Herzen (Felices Worte, Abspann) und Schatten-Auflösung (stammt aus dem früheren Abenteuer und wird derzeit nicht gezeigt). Das Spiel braucht Blender nicht zur Laufzeit; die PNGs liegen im Projekt. Neu rendern:

```
"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python scripts/blender/render_fx.py
```

Bildanzahl und Größe stehen in `game/adventure/fx-sheets.ts` und werden per Test gegen die PNGs geprüft.

## Module

Die Engine kennt keine Geschichte. Alles, was zu „Jenseits der Zeit“ gehört, steckt in einem Objekt (`JENSEITS_DER_ZEIT` in `game/beyond/content.ts`), das die Engine übergeben bekommt (`BEYOND` in `game/beyond/engine.ts`). Gebunden wird die Geschichte nur in `stories.ts` (Startmenü), `engine-context.ts` und `Game.tsx`.

- `story-def.ts` – wie eine Geschichte aussieht (`AdventureStory`): Kapitel, Rätsel, Hotspots, Gegenstände, Hinweise, Aufgaben, Briefe, Abspann, Speicherschlüssel, Orte und die Regeln, nach denen die Engine fragt (Ankünfte, gesperrte Wege, zusätzliche Kollisionen, Licht und Wetter, Ziel-Ausnahmen, Ende einer Szene, Reparatur nach dem Laden). Regeln, die eine Geschichte weglässt, haben neutrale Standardwerte; Wege zu Orten außerhalb der Geschichte sind nie sichtbar.
- `core.ts` – Spielstand-Typ (v2), Helfer, Spielzeit, und was nach einer Szene folgt (`After`: Rätsel, Ortswechsel, Brief, Zeitriss, Abspann, Ende).
- `engine.ts` – `createAdventureEngine(story)`: Regeln, Ziele, Rätsel, Hinweise, Akte, Speicher-Parsing und Reparatur.
- `storage.ts` – `adventureSlots(engine)`: Haupt-/Checkpoint-Slot unter den Schlüsseln der Geschichte, beschädigte Stände, gesperrter oder voller Speicher.
- `stories.ts` – die Einträge im Startmenü: neu beginnen, fortsetzen, Checkpoint, nach dem Ende zurückkehren.
- `useAdventure.ts` – Zustand und Ablauf im Spiel; bekommt die Engine von `Game.tsx`.
- `engine-context.ts` – gibt der Oberfläche die Engine der laufenden Geschichte.
- `companion.ts` – ein Begleiter (Yuki) läuft Felices Weg nach, nie durch Möbel.
- `StormLayer.tsx` – Regen am Fenster, Blitz und Donner.
- `PuzzlePanel.tsx`, `AdventureUI.tsx`, `adventure.css` – Oberfläche; Texte, Zahlen und Symbole kommen aus der Geschichte.
- `LetterScenes.tsx` – Briefe als Szene: Ein Brief (`story.letters`, ausgelöst mit `after.letter`) erscheint auf Papier statt als Dialog (Henriks Handschrift, goldenes Liedblatt), mit Felices Antwort darunter; eine Antwort mit `turn` dreht ihn vorher um.

Schritte klingen je nach Boden anders (`game/floors.ts`: Dielen, Teppich, Fliesen, Stein, Hallenboden, Gras, Kies, Sand, Pflaster, Schnee). In Felices Wohnung sind die Figuren 1,6-fach groß (`--figure-scale` in `clean-ui.css`).

## Tests

- `tests/beyond.test.mjs` – beide Enden, 300 Zufallsläufe ohne Sackgasse, Browser nach jedem einzelnen Schritt geschlossen, Bach und Brunnen, begehbare Welten, Speicherstand (strenge Prüfung, Reparatur, Checkpoint, beschädigter und gesperrter Speicher, alte Stände bleiben liegen).
- `tests/adventure-engine.test.mjs` – eine zweite, winzige Geschichte auf derselben Engine; jede Geschichte speichert unter eigenen Schlüsseln; Engine, Speicher und Oberfläche enthalten keine Inhalte einer Geschichte; Blender-Sprite-Sheets.
- `tests/stories.test.mjs` – Startmenü und Begleiter.
- `tests/adventure-explorer.mjs` – das Werkzeug für die Zufallsläufe: spielt wie jemand, der wahllos herumprobiert (laufen, untersuchen, Gegenstände benutzen, Hinweise kombinieren, Rätsel falsch und richtig lösen, Hinweise holen, überspringen, speichern und laden, Dialoge wegklicken, Browser direkt nach einer gespeicherten Aktion schließen). Danach muss ein zielstrebiger Spieler von genau diesem Stand aus bis zum Ende kommen. Es kennt keine Geschichte und gilt für jede.
- `scripts/check-game-browser.py` – Browser-Test mit Playwright (Python): Startmenü, Gewitternacht, Tagebuch, Tasche, Yuki als Begleiter, Glocken, Bach und Ende B auf Desktop und kleinem Smartphone.
- `scripts/beyond-playthrough.py` – spielt „Jenseits der Zeit“ vom Startmenü bis zum Abspann nur über die Oberfläche durch und nimmt dabei Video, Screenshots und ein Textprotokoll auf. Die Route kommt aus `scripts/beyond-playthrough.mjs`. Weicht der Spielstand nach einem Schritt ab, wird das als Befund notiert und von der Route aus weitergespielt.
