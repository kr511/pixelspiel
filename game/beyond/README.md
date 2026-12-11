# Jenseits der Zeit (BEYOND)

Das Abenteuer der Pixelwelt: die Geschichte aus BEYOND (eigenes Projekt, dort `STORY.md`) mit der Technik
des Pixelspiels. Felice findet um 02:17 einen verletzten Zeitfuchs, Yuki, und bringt ihn durch Auralis und Veyra
zurück nach Elyndra. 4 Kapitel, 14 Rätsel, 3 Vertrauensentscheidungen, 3 Zeitfragmente, 2 Enden.

Seit dem 05.12.2026 ersetzt sie das frühere Abenteuer „Die verlorenen Erinnerungen“: „Neues Spiel“ im Startmenü
startet „Jenseits der Zeit“, daneben bleibt nur die Chronik „Unser Jahr“. Engine, Speichern und Tests beschreibt
[`game/adventure/README.md`](../adventure/README.md).

## Wo was steht

| Datei | Inhalt |
|---|---|
| `content.ts` | Die ganze Geschichte: Kapitel, Rätsel, Hotspots, Briefe, Aufgaben, Enden, Regeln (Ausgänge, Wetter, Dunkelheit) |
| `engine.ts` | `BEYOND` – die Abenteuer-Engine (`game/adventure/engine.ts`) mit dieser Geschichte |
| `../adventure/stories.ts` | Startmenü: „Neues Spiel“ / „Spiel fortsetzen“ mit eigenem Spielstand (`felice-elias.beyond.*`) |
| `../adventure/companion.ts` | Yuki läuft Felices Fußspuren nach (nie in Möbeln), humpelt bis zum Pflaster |
| `../adventure/StormLayer.tsx` | Regen am Fenster, Blitz und Donner in Kapitel 1 |
| `../adventure/PuzzlePanel.tsx` | Neue Rätselformen: Brunnen-Melodie (`melody`) und Zeitbach (`stream`) |
| `../../scripts/beyond-assets.py` | Wandelt die BEYOND-Bilder in `public/beyond/` um |
| `../../tests/beyond.test.mjs`, `stories.test.mjs` | Beide Enden, 300 Zufallsläufe, Abbruch nach jedem Schritt, Speicherstand, Startmenü, Begleiter |
| `../../scripts/beyond-snapshots.mjs` | Spielstände für den Browser-Test (Glocken, Bach, Ende B) |
| `../../scripts/beyond-playthrough.mjs`, `beyond-playthrough.py` | Kompletter Durchlauf nur über die Oberfläche (laufen, E, Tasche, Akte, Rätsel, Dialoge) bis zum Abspann, mit Video, Screenshot pro Schritt und Protokoll aller Texte. Start: Dev-Server, dann `python scripts/beyond-playthrough.py --base-url http://127.0.0.1:5173/ --output <Ordner>` |

## Lücken, die erfunden wurden

`STORY.md` lässt einige Stellen offen. Diese Stellen sind hier gefüllt und lassen sich leicht ändern:

1. **Die drei Zeitfragmente** (`BEYOND_FRAGMENTS` in `content.ts`). `STORY.md` §13 sieht dafür echte Momente
   vor („[PERSÖNLICH]“). Eingesetzt sind drei Momente, die das Pixelspiel bereits als echt führt:
   - „Ein Anfang“: 19.11.2025 in Radegast, Elias mit dem Fahrrad und der Schokolade
   - „Ein Lieblingsmoment“: der Schulweg nach Zörbig
   - „Zuhause“: Weihnachten, 25.12.2025

   **Die Uhrzeiten sind erfunden** (halb vier, halb acht, halb sieben). Das letzte Rätsel (`j-anker`) braucht
   sie als Stunden III, VII und VI. Wer die Zeiten ändert, ändert auch die Lösung von `j-anker`, den Text des
   Hinweises dort und `BEYOND_ANSWERS` in `tests/beyond-answers.mjs`.
2. **Lumi und die erstarrten Füchse** haben seit dem 06.12.2026 eigene Bilder (`figures/lumi.webp`,
   `figures/fox.webp`, mit ChatGPT im Stil von Yukis Bild erzeugt). In `STORY.md` erscheint Lumi nur als
   „Licht und Stimme“, hier ist sie eine leuchtende Füchsin. Die drei Fuchs-Stellen im Wald teilen sich ein
   Bild. Erstarrt oder erwacht zeigt CSS (`adv-look-frozen`, `adv-look-glow`). Henrik ohne Maske hat seit dem
   11.12.2026 ein eigenes Bild (`figures/henrik.webp`, ChatGPT, mit dem Chronisten als Stilvorlage).
3. **Das Archiv unter dem Brunnen** hat seit dem 11.12.2026 ein eigenes gemaltes Bild (`rooms/veyra-archive.webp`,
   ChatGPT, mit dem Tempel als Stilvorlage). Vorher nutzte es das SVG-Archiv des früheren Abenteuers.
4. **Die Vertrauensentscheidungen** stellt Yuki als Begleiter. Solange eine offen ist, fragt er danach, wenn
   Felice ihn anspricht, damit keine verloren geht. Mit × lässt sich ein Gespräch nur bis zur nächsten Antwort
   überspringen (`choicesRequired`).
5. **Zwei Nebenaufgaben**: „Ein Keks in jeder Welt“ und „Die Füchse von Elyndra“ (Bonusseite im Album).
6. **Henriks Buch** und **das Wiegenlied** erscheinen als Brief auf Papier (Henriks Handschrift, goldenes
   Liedblatt) statt als Dialogzeilen.
7. **Nach dem Abspann** steht Felice wieder in ihrem Zimmer: Ende B mit Yuki auf dem Bett, Ende A mit dem
   neuen Stern am Fenster. Der Schlusstext nennt das erreichte Ende; nach Ende A verrät er, dass es einen
   zweiten Weg gibt.

Elias kommt in dieser Geschichte nur als Erinnerung vor (in den Zeitfragmenten). An „Die verlorenen
Erinnerungen“ schließt sie nicht an: Die hat sie am 05.12.2026 ersetzt (`game/PLAN-V2.md`, Frage 7).

## Gefilmte Szenen

Sechs Momente laufen als kleine Filme über die gemalten Orte (`films.ts`, abgespielt von
`game/adventure/FilmPlayer.tsx`): Kamerafahrten, Figuren, Licht, Regen, Blitze, Untertitel. Sie ändern nichts am
Spielstand und lassen sich jederzeit überspringen (Knopf, Enter, Leertaste, Esc).

| Film | wann | Länge |
|---|---|---|
| `nacht` | Start eines neuen Spiels, vor den ersten Zeilen | 50 s |
| `spiegel` | durch den Spiegel nach Auralis | 44 s |
| `wiedersehen` | Elara und Brumo an der Brücke | 64 s |
| `lichter` | nach der dritten Vertrauensfrage, auf dem Weg nach oben in die feiernde Stadt | 50 s |
| `lumi` | beim ersten Betreten des Tempels | 64 s |
| `ende-a` / `ende-b` | nach der Wahl am Anker, vor dem Portal | 60 / 64 s |

Ein Story-Schritt startet einen Film mit `after: { film: "…" }`; die übrigen Angaben (Ortswechsel, Glitch)
folgen nach dem Film. `tests/films.test.mjs` prüft Länge, Kamera, Lesbarkeit der Untertitel, Bilder und Figuren.

## Bilder

Die Orts- und Figurenbilder stammen aus BEYOND. Die Vorlagen und Porträt-Ausschnitte aus `figuren/` sind
bewusst nicht in diesem öffentlichen Repo.
