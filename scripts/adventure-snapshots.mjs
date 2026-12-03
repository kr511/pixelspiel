// Saves for the browser playthrough of "Die verlorenen Erinnerungen".
// Plays the intended route through the real engine (tests/adventure-route.mjs) and, right before
// every hotspot that opens a puzzle, the training or the ending, stores the save with Felice
// standing on a walkable spot from which exactly that hotspot is the nearest target.
//
//   node --experimental-strip-types scripts/adventure-snapshots.mjs > snapshots.json
//
// scripts/check-game-browser.py loads these saves and solves every puzzle through the interface.
import { pathToFileURL } from "node:url";
import { PLACES, canWalk } from "../game/story.ts";
import { hotspotsAt, walkBlocked } from "../game/adventure/engine.ts";
import { puzzleById } from "../game/adventure/content.ts";
import { ANSWERS, playRoute } from "../tests/adventure-route.mjs";

/** Hotspots that open something the browser has to handle, with what the interface should show. */
const STOPS = {
  "adv-door": { puzzle: "p-seal" },
  "adv-meeting": { puzzle: "p-meeting", needsConclusions: true },
  "adv-timetable": { puzzle: "p-timetable" },
  "adv-switchboard": { puzzle: "p-lamps" },
  "adv-targets": { minigame: "targets" },
  "adv-symbol-door": { puzzle: "p-symbols" },
  "adv-clock": { puzzle: "p-clock" },
  "adv-gifts": { puzzle: "p-gifts" },
  "adv-shadow": { puzzle: "p-truth", then: "p-heart" },
  "adv-elias": { ending: true },
};
// Same reach as Game.tsx (nearbyEntity / nearbyExit).
const ENTITY_REACH = .115, EXIT_REACH = .105;

/** A walkable point from which `id` is the closest hotspot in reach and no exit is closer. */
export function standingPoint(save, id) {
  const spots = hotspotsAt(save, save.place);
  const target = spots.find(spot => spot.id === id);
  if (!target) throw new Error(`${id} ist in ${save.place} nicht sichtbar`);
  const exits = PLACES[save.place].exits;
  let best = null;
  for (let r = 0; r <= ENTITY_REACH * .8; r += .01) {
    for (let a = 0; a < 32; a++) {
      const x = target.x + r * Math.cos(a / 32 * 2 * Math.PI), y = target.y + r * Math.sin(a / 32 * 2 * Math.PI);
      if (!canWalk(save.place, x, y) || walkBlocked(save, save.place, x, y)) continue;
      const d = spot => Math.hypot(spot.x - x, spot.y - y);
      const nearest = spots.filter(spot => d(spot) < ENTITY_REACH).sort((p, q) => d(p) - d(q))[0];
      const exit = exits.filter(entry => d(entry) < EXIT_REACH).sort((p, q) => d(p) - d(q))[0];
      if (nearest?.id !== id || exit && d(exit) <= d(target)) continue;
      // Prefer some clearance to the next hotspot, so rounding in the browser cannot flip the target.
      const margin = Math.min(...spots.filter(spot => spot.id !== id).map(d), 1) - d(target);
      if (!best || margin > best.margin + .01) best = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, margin };
    }
    if (best && best.margin > .03) break;
  }
  if (!best) throw new Error(`Kein Standplatz für ${id} in ${save.place}`);
  return { x: best.x, y: best.y };
}

export function snapshots() {
  const seen = new Map();
  playRoute({
    roundTrip: false,
    beforeAct(id, save) {
      const stop = STOPS[id];
      if (!stop) return;
      // adv-meeting is visited twice; the puzzle opens on the second visit, after the case file is complete.
      if (stop.needsConclusions && !save.conclusions.length) return;
      const puzzles = [stop.puzzle, stop.then].filter(Boolean).map(puzzle => ({ id: puzzle, ui: puzzleById(puzzle).ui, answer: ANSWERS[puzzle] }));
      seen.set(id, { id, ...stop, puzzles, save: { ...save, position: standingPoint(save, id) } });
    },
  });
  const missing = Object.keys(STOPS).filter(id => !seen.has(id));
  if (missing.length) throw new Error(`Route erreicht nicht: ${missing.join(", ")}`);
  return Object.keys(STOPS).map(id => seen.get(id));
}

// pathToFileURL: a plain `file://${argv[1]}` never matches on Windows (backslashes, drive letter).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.stdout.write(JSON.stringify(snapshots(), null, 1) + "\n");
