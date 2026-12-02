# Offene Punkte & ehrlicher Stand

## Was fertig und geprüft ist

- **Kapitel 1 vollständig spielbar** – im Browser von Anfang bis zur Abschlusskarte durchgespielt (Klicks/Taps über denselben Eingabeweg wie echte Spielerinnen).
- **Rätsel 1 (Lichtzeichen) und Rätsel 2 (Halsband)**: eindeutige Lösung (per Test bewiesen), drei Hinweisstufen, Feedback, gespeicherter Zwischenstand, große Touch-Schaltflächen.
- **Kernsysteme**: Zustand, Speichern/Laden (inkl. Absturzsicherheit), Dialoge mit Entscheidungen, Inventar mit Kombinieren, Tagebuch, Hinweise, Einstellungen, Yuki-Begleiter (Folgen, Sitzen, Kopf schief legen, Schlafen nach Pause, Schreck bei Donner, Untersuchen, Streicheln, Verletzung/Humpeln, sichere Neupositionierung), Vertrauen (Entscheidung 1 von 3).
- **Automatisierte Tests** (`npm test`, 25 Tests): Speichern, Bedingungen, Dialoge, Wegfindung, beide Rätsel, Kombinationen, kompletter Durchlauf, 300 Zufallsläufe ohne Sackgasse, Abbruch an jeder Stelle ohne Sackgasse.
- Layout geprüft für Desktop, Hochformat (768×845) und Smartphone-Querformat (812×375).

## Umstellung auf 2D (2026-11-29)

- Darstellung von Three.js (3D) auf Canvas 2D umgestellt. Spiellogik, Rätsel, Dialoge und Speichern sind unverändert.
- Kapitel 1 spielt in Felices Zimmer aus dem Pixelspiel (public/pixelspiel/rooms/felice-bedroom-v10.webp). Felice nutzt ihren Lauf-Atlas aus dem Pixelspiel, Yuki das ChatGPT-Sprite. Wasserglas, Stehlampe, Spuren, Sternkreis und Portal werden per Code darübergezeichnet.
- Der Kleiderschrank heißt jetzt **Truhe**, weil es im Zimmer keinen Schrank gibt.
- Neuer Test 	ests/bedroom2d.test.ts: Jeder Story-Punkt ist erreichbar.
- Im Browser geprüft: Licht an, Spuren, Laufen, Yuki folgt, Sternkreis, Portal, Gang zum Spiegel (Desktop). **Nicht geprüft:** ein kompletter Durchlauf von Hand und echte Handys.
- Ältere Spielstände aus der 3D-Version starten an Felices Startpunkt (Story-Fortschritt bleibt).

## Blender-Grafik (2026-11-29)

- Alle sechs Figuren und alle neun Schauplätze kommen aus Blender (Kenney-Modelle, CC0). Kapitel 1 nutzt bereits das neue Zimmer und die Blender-Figuren Felice und Yuki; Elara, Brumo, Piko und der Chronist sind geladen und warten auf Kapitel 2–4.
- Felices Zimmer ist 1:1 nach dem Pixelspiel gebaut. Weil es dort keinen Kleiderschrank gibt, liegt das Pflaster in der **Truhe** (mit Monopoly und Gitarre).
- Bekannte Grenze: Figuren werden immer vor dem Raumbild gezeichnet. Läuft jemand hinter ein hohes Möbel (z. B. hinter den Spiegel), steht er davor statt dahinter. Lösung bei Bedarf: Vordergrund-Ebenen aus Blender mitrendern.
- Noch nicht von Hand geprüft: ein kompletter Durchlauf von Kapitel 1 mit der neuen Grafik und die Darstellung auf echten Handys.

## Nicht oder nur teilweise erledigt

| Bereich | Stand |
|---|---|
| Kapitel 2 (Auralis), 3 (Veyra), 4 (Elyndra) | **Nicht begonnen.** Rätsel 3–14, Elara, Brumo, Piko, der Chronist und beide Enden fehlen. Die Architektur (Logik-Modul pro Kapitel + Daten + Szene) ist dafür vorbereitet. |
| Spielzeit | **Nicht gemessen.** Der automatisierte Durchlauf sagt nichts über die echte Spielzeit aus. Geschätzt dauert Kapitel 1 für Erstspielerinnen 10–20 Minuten; das muss ein echter Testdurchlauf bestätigen. |
| Performance auf Smartphones | **Nicht auf echten Geräten gemessen.** Die eingebettete Vorschau drosselt die Bildrate und liefert keine verlässlichen Werte. Auf dem Desktop wurden 100–165 FPS bei ca. 150–190 Draw-Calls beobachtet. Vorhanden sind dynamische Auflösung (Modus „Auto“), Grafikstufen und Schatten nur auf „Hoch“. Bitte mit `?debug` auf einem echten Android-/iPhone-Gerät prüfen. |
| Draw-Calls | Die Möbel bestehen aus vielen Einzelmeshes (vor allem die Bücher). Falls Smartphones ruckeln: statische Geometrie pro Material zusammenführen (`BufferGeometryUtils.mergeGeometries`). |
| Felices Aussehen | Stilisierter Platzhalter. Er wird ersetzt, sobald Referenzen vorliegen. |
| Porträt-Rechte | Herkunft und Nutzungsrecht der Referenzbilder in `figuren/` bitte bestätigen (siehe ASSETS.md). |
| Sketchfab | Noch kein Modell geprüft oder eingebunden (siehe ASSETS.md). |
| Hochformat auf kleinen Handys | Spielbar (die Kamera folgt Felice), aber der Raum ist eng. Querformat wird empfohlen und per Hinweis angezeigt. |
| Musik | Generative Klaviertöne als Stimmungsträger. Für die emotionalen Szenen (vor allem die Enden in Kapitel 4) wären komponierte Stücke deutlich stärker. |
| Schriften | Werden von Google Fonts geladen. Offline greift eine Ersatzschrift. Für vollständige Offline-Fähigkeit lokal einbinden. |
| Barrierefreiheit | Tastatur: Leertaste/Enter für Dialoge, Esc für Pause. Die 3D-Szene selbst ist nur per Zeiger bedienbar. |

## Nächster sinnvoller Schritt

Kapitel 2 „Auralis“ als nächster Vertical Slice: schwebende Insel, Elara (Zeitmechanik-Tutorial), Rätsel 3–5, Brumos Erinnerungskern, Sternen-Beziehungsszene (Vertrauensentscheidung 2/3) und Zeitkristall als Gegenstand für das Finale.
