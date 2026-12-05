// Saves for the browser check of „Jenseits der Zeit“. The trusting player (tests/beyond-answers.mjs) plays
// the story through the real engine; right before the two new kinds of puzzle (the bells of the well, the
// frozen stream) and before the ending, the save is stored with Felice standing where exactly that hotspot
// is the nearest target.
//
//   node --experimental-strip-types scripts/beyond-snapshots.mjs > beyond-snapshots.json
//
// scripts/check-game-browser.py loads these saves and plays the puzzles and the ending through the interface.
import { pathToFileURL } from "node:url";
import { PLACES, canWalk } from "../game/story.ts";
import { BEYOND } from "../game/beyond/engine.ts";
import { explorer } from "../tests/adventure-explorer.mjs";
import { BEYOND_ANSWERS, TRUSTING, prefer } from "../tests/beyond-answers.mjs";

/** Moves of the explorer to stop before: the hotspot to use and what the interface should open. */
const STOPS = {
  "löst j-brunnen": { id: "well", hotspot: "j-well", puzzle: "j-brunnen" },
  "löst j-bach": { id: "stream", hotspot: "j-stream", puzzle: "j-bach" },
  "j-yuki-bed": { id: "ending", hotspot: "j-yuki-bed", ending: true },
};
// Same reach as Game.tsx (nearbyEntity / nearbyExit).
const ENTITY_REACH = .115, EXIT_REACH = .105;

/** A walkable point from which `id` is the closest hotspot in reach and no exit is closer. The companion walks along and never counts. */
export function standingPoint(save, id) {
  const spots = BEYOND.hotspotsAt(save, save.place).filter(spot => !spot.follows);
  const target = spots.find(spot => spot.id === id);
  if (!target) throw new Error(`${id} ist in ${save.place} nicht sichtbar`);
  const exits = PLACES[save.place].exits;
  let best = null;
  for (let r = 0; r <= ENTITY_REACH * .8; r += .01) {
    for (let a = 0; a < 32; a++) {
      const x = target.x + r * Math.cos(a / 32 * 2 * Math.PI), y = target.y + r * Math.sin(a / 32 * 2 * Math.PI);
      if (!canWalk(save.place, x, y) || BEYOND.walkBlocked(save, save.place, x, y)) continue;
      const d = spot => Math.hypot(spot.x - x, spot.y - y);
      const nearest = spots.filter(spot => d(spot) < ENTITY_REACH).sort((p, q) => d(p) - d(q))[0];
      const exit = exits.filter(entry => d(entry) < EXIT_REACH).sort((p, q) => d(p) - d(q))[0];
      if (nearest?.id !== id || exit && d(exit) <= d(target)) continue;
      const margin = Math.min(...spots.filter(spot => spot.id !== id).map(d), 1) - d(target);
      if (!best || margin > best.margin + .01) best = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, margin };
    }
    if (best && best.margin > .03) break;
  }
  if (!best) throw new Error(`Kein Standplatz für ${id} in ${save.place}`);
  return { x: best.x, y: best.y };
}

export function beyondSnapshots() {
  const player = explorer(BEYOND, { answers: BEYOND_ANSWERS, choose: prefer(TRUSTING) });
  let save = player.start(BEYOND.newAdventure("2026-12-04T02:17:00.000Z"));
  const seen = new Map();
  for (let move = 0; move < 400 && BEYOND.chapterOf(save) !== BEYOND.story.epilogue; move++) {
    const next = player.nextMove(save);
    if (!next) throw new Error(`Sackgasse: ${BEYOND.objective(save).text}`);
    const stop = STOPS[next.label];
    if (stop && !seen.has(stop.id)) {
      const puzzle = stop.puzzle ? BEYOND.story.puzzles.find(entry => entry.id === stop.puzzle) : null;
      seen.set(stop.id, {
        ...stop, puzzle: puzzle ? { id: puzzle.id, ui: puzzle.ui, answer: BEYOND_ANSWERS[puzzle.id] } : null,
        save: JSON.parse(BEYOND.serializeAdventure({ ...save, position: standingPoint(save, stop.hotspot) })),
      });
    }
    save = next.run();
  }
  const missing = Object.values(STOPS).filter(stop => !seen.has(stop.id)).map(stop => stop.id);
  if (missing.length) throw new Error(`Route erreicht nicht: ${missing.join(", ")}`);
  return [...seen.values()];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.stdout.write(JSON.stringify(beyondSnapshots(), null, 1) + "\n");
