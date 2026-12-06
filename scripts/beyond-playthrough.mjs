// Route for the full browser playthrough of „Jenseits der Zeit“ (scripts/beyond-playthrough.py).
// The trusting player (tests/beyond-answers.mjs) plays the story through the real engine. For every move the
// route says what a player does in the interface (walk to a hotspot and press E, take an exit, use an item,
// solve a puzzle, combine notes) and what the save must look like afterwards.
//
//   node --experimental-strip-types --no-warnings scripts/beyond-playthrough.mjs > route.json
import { pathToFileURL } from "node:url";
import { PLACES, canWalk } from "../game/story.ts";
import { BEYOND } from "../game/beyond/engine.ts";
import { explorer } from "../tests/adventure-explorer.mjs";
import { BEYOND_ANSWERS, TRUSTING, prefer } from "../tests/beyond-answers.mjs";
import { standingPoint } from "./beyond-snapshots.mjs";

const GRID = 50;
/** Walkable cells of a place for this save (row-major, "1" = walkable), for the bot's path finding. */
function walkGrid(save, place) {
  let cells = "";
  for (let row = 0; row < GRID; row++) for (let col = 0; col < GRID; col++) {
    const x = (col + .5) / GRID, y = (row + .5) / GRID;
    cells += canWalk(place, x, y) && !BEYOND.walkBlocked(save, place, x, y) ? "1" : "0";
  }
  return cells;
}
const signature = save => ({
  flags: [...save.flags].sort(), items: [...save.items].sort(), used: [...save.used].sort(), evidence: [...save.evidence].sort(),
  conclusions: [...save.conclusions].sort(), fragments: [...save.fragments].sort(),
  puzzles: Object.fromEntries(Object.entries(save.puzzles).map(([id, record]) => [id, record.status]).sort()), completed: Boolean(save.completedAt), place: save.place,
});

/** A walkable point with no hotspot (except the companion) and no exit in reach, as central as possible. */
function freePoint(save) {
  const spots = BEYOND.hotspotsAt(save, save.place).filter(spot => !spot.follows), exits = PLACES[save.place].exits;
  let best = null;
  for (let row = 2; row < GRID - 2; row++) for (let col = 2; col < GRID - 2; col++) {
    const x = (col + .5) / GRID, y = (row + .5) / GRID;
    if (!canWalk(save.place, x, y) || BEYOND.walkBlocked(save, save.place, x, y)) continue;
    const near = Math.min(1, ...spots.map(spot => Math.hypot(spot.x - x, spot.y - y) - .115), ...exits.map(exit => Math.hypot(exit.x - x, exit.y - y) - .105));
    if (near > .04 && (!best || near - Math.hypot(x - .5, y - .6) * .2 > best.score)) best = { x, y, score: near - Math.hypot(x - .5, y - .6) * .2 };
  }
  if (!best) throw new Error(`Kein freier Platz in ${save.place}`);
  return { x: best.x, y: best.y };
}
/** Labels of the answers the trusting player gives (collected from every line the engine hands out). */
const trustingLabels = new Set(), letterChoices = {};
function collect(lines) {
  for (const entry of lines ?? []) for (const choice of entry.choices ?? []) {
    if (TRUSTING.has(choice.id)) trustingLabels.add(choice.label);
    collect(choice.reply);
  }
}
const engine = new Proxy(BEYOND, { get(target, key) {
  const value = target[key];
  if (typeof value !== "function") return value;
  return (...args) => { const out = value(...args); if (out && typeof out === "object") { collect(out.lines); } return out; };
} });

export function playthroughRoute() {
  collect(BEYOND.story.intro);
  for (const [id, letter] of Object.entries(BEYOND.story.letters ?? {})) letterChoices[id] = letter.choices.map(choice => choice.label);
  const player = explorer(engine, { answers: BEYOND_ANSWERS, choose: prefer(TRUSTING) });
  const first = BEYOND.newAdventure("2026-12-04T02:17:00.000Z");
  let save = player.start(first);
  const moves = [];
  for (let index = 0; index < 400 && BEYOND.chapterOf(save) !== BEYOND.story.epilogue; index++) {
    const next = player.nextMove(save);
    if (!next) throw new Error(`Sackgasse: ${BEYOND.objective(save).text}`);
    const label = next.label, move = { index, label, place: save.place, chapter: BEYOND.chapterOf(save), objective: BEYOND.objective(save).text, grid: walkGrid(save, save.place) };
    if (label.startsWith("→ ")) {
      const to = label.slice(2), exit = PLACES[save.place].exits.find(entry => entry.to === to);
      Object.assign(move, { kind: "exit", to, target: { x: exit.x, y: exit.y } });
    } else if (label.startsWith("Akte ")) {
      const conclusion = BEYOND.story.conclusions.find(entry => entry.id === label.slice(5));
      Object.assign(move, { kind: "akte", evidence: conclusion.from.map(id => BEYOND.story.evidence.find(entry => entry.id === id)?.title ?? id) });
    } else if (label.startsWith("Tasche ")) {
      const recipe = BEYOND.story.recipes.find(entry => entry.result === label.slice(7));
      Object.assign(move, { kind: "tasche", items: recipe.items });
    } else if (label.startsWith("löst ")) {
      const puzzle = BEYOND.story.puzzles.find(entry => entry.id === label.slice(5));
      const spot = BEYOND.hotspotsAt(save, save.place).find(entry => entry.id === puzzle.hotspot);
      Object.assign(move, { kind: "puzzle", puzzle: { id: puzzle.id, ui: puzzle.ui, answer: BEYOND_ANSWERS[puzzle.id] }, hotspot: spot ? puzzle.hotspot : null, companion: Boolean(spot?.follows), stand: spot ? spot.follows ? freePoint(save) : standingPoint(save, puzzle.hotspot) : null });
    } else if (label.includes(" @ ")) {
      const [item, spot] = label.split(" @ ");
      const follows = BEYOND.hotspotsAt(save, save.place).find(entry => entry.id === spot)?.follows;
      Object.assign(move, { kind: "item", item, hotspot: spot, companion: Boolean(follows), stand: follows ? freePoint(save) : standingPoint(save, spot) });
    } else if (BEYOND.hotspotsAt(save, save.place).find(entry => entry.id === label)?.follows) {
      // The companion walks along: stand where nothing else is in reach and wait until he is close.
      Object.assign(move, { kind: "companion", hotspot: label, stand: freePoint(save) });
    } else {
      Object.assign(move, { kind: "hotspot", hotspot: label, stand: standingPoint(save, label) });
    }
    save = next.run();
    move.after = signature(save);
    move.afterSave = JSON.parse(BEYOND.serializeAdventure(save));
    moves.push(move);
  }
  return { grid: GRID, start: JSON.parse(BEYOND.serializeAdventure(first)), trusting: [...trustingLabels], letters: letterChoices, moves };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.stdout.write(JSON.stringify(playthroughRoute()) + "\n");
