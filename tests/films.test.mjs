// Die gefilmten Szenen von „Jenseits der Zeit“: Regeln für jeden Film, Bilder und Figuren vorhanden,
// jeder Film wird irgendwo gezeigt, und die Filme ändern nichts am Spielstand.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { filmProblems, cameraAt, strokeAt, within } from "../game/adventure/film.ts";
import { BEYOND_FILMS } from "../game/beyond/films.ts";
import { JENSEITS_DER_ZEIT } from "../game/beyond/content.ts";
import { SOLO_FIGURES, CHARACTER_GRAPHICS } from "../game/graphics.ts";

test("Filme: jeder hält die Regeln (Länge, Kamera, Untertitel lesbar und ohne Überlappung)", () => {
  const problems = Object.entries(BEYOND_FILMS).flatMap(([id, film]) => filmProblems(id, film));
  assert.deepEqual(problems, []);
});

test("Filme: Bilder liegen in public/, Figuren gibt es im Spiel", () => {
  for (const [id, film] of Object.entries(BEYOND_FILMS)) {
    for (const shot of film.shots) assert.ok(existsSync(`public${shot.image}`), `${id}: ${shot.image}`);
    for (const sprite of film.sprites ?? []) if (sprite.art) assert.ok(SOLO_FIGURES[sprite.art] || CHARACTER_GRAPHICS[sprite.art], `${id}: Figur ${sprite.art}`);
  }
});

test("Filme: alle sechs Momente sind eingebunden, jeder Film wird gezeigt", () => {
  const story = JENSEITS_DER_ZEIT;
  assert.equal(story.films, BEYOND_FILMS);
  assert.equal(story.introFilm, "nacht");
  const source = readFileSync("game/beyond/content.ts", "utf8");
  for (const id of Object.keys(BEYOND_FILMS)) if (id !== story.introFilm) assert.match(source, new RegExp(`film: "${id}"|film = "${id}"`), `${id} wird nirgends gezeigt`);
  const total = Object.values(BEYOND_FILMS).reduce((sum, film) => sum + film.duration, 0);
  assert.ok(total >= 6 * 60000 && total <= 9 * 60000, `zusammen ${Math.round(total / 1000)} s`);
});

test("Filme: Kamera und Überblendung rechnen richtig", () => {
  const shot = { image: "x", from: 1000, to: 3000, cam: [{ x: 0, y: 0, zoom: 1 }, { x: 1, y: 1, zoom: 3 }] };
  assert.deepEqual(cameraAt(shot, 0), { x: 0, y: 0, zoom: 1 });
  assert.deepEqual(cameraAt(shot, 5000), { x: 1, y: 1, zoom: 3 });
  assert.equal(cameraAt(shot, 2000).zoom, 2);
  assert.equal(within(2000, 1000, 3000, 500), 1);
  assert.equal(within(900, 1000, 3000, 500), 0);
});

test("Filme: ein Blitz zuckt zweimal und klingt ab", () => {
  assert.equal(strokeAt(0), 0);
  assert.equal(strokeAt(1), 0);
  assert.equal(strokeAt(.04), 1);
  assert.ok(strokeAt(.09) < .3 && strokeAt(.13) > .8, "Flackern nach dem ersten Schlag");
  assert.ok(strokeAt(.9) < .1);
});
