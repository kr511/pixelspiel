// The browser playthrough (scripts/check-game-browser.py) starts from these saves.
// Here we make sure every one of them loads and that Felice stands where pressing E reaches the right hotspot.
import { test } from "node:test";
import assert from "node:assert/strict";
import { canWalk } from "../game/story.ts";
import { hotspotsAt, parseAdventure } from "../game/adventure/engine.ts";
import { snapshots } from "../scripts/adventure-snapshots.mjs";

test("Browser-Durchlauf: ein Spielstand vor jedem Rätsel, dem Training und dem Ende", () => {
  const list = snapshots();
  assert.deepEqual(list.map(entry => entry.id), ["adv-door", "adv-meeting", "adv-timetable", "adv-switchboard", "adv-targets", "adv-symbol-door", "adv-clock", "adv-gifts", "adv-shadow", "adv-elias"]);
  assert.deepEqual(list.flatMap(entry => entry.puzzles.map(puzzle => puzzle.id)), ["p-seal", "p-meeting", "p-timetable", "p-lamps", "p-symbols", "p-clock", "p-gifts", "p-truth", "p-heart"]);
  for (const entry of list) {
    const loaded = parseAdventure(JSON.stringify(entry.save));
    assert.deepEqual(loaded.position, entry.save.position, `${entry.id}: Position bleibt beim Laden erhalten`);
    const { x, y } = entry.save.position;
    assert.ok(canWalk(loaded.place, x, y), `${entry.id}: begehbar`);
    const nearest = hotspotsAt(loaded, loaded.place).map(spot => ({ id: spot.id, d: Math.hypot(spot.x - x, spot.y - y) })).sort((a, b) => a.d - b.d)[0];
    assert.equal(nearest.id, entry.id, `${entry.id}: nächstes Ziel`);
    assert.ok(nearest.d < .115, `${entry.id}: in Reichweite`);
  }
});
