// The start menu of both adventures and the companion who follows Felice (pure logic, no browser).
import test from "node:test";
import assert from "node:assert/strict";
import { BEYOND } from "../game/beyond/engine.ts";
import { ADVENTURE } from "../game/adventure/engine.ts";
import { adventureSlots } from "../game/adventure/storage.ts";
import { STORIES, peekStory, storyModes, storyNotices } from "../game/adventure/stories.ts";
import { COMPANION_GAP, advanceCompanion, placeCompanion, recordStep } from "../game/adventure/companion.ts";
import { canWalk } from "../game/story.ts";
import { addFlag } from "../game/adventure/core.ts";
import { explorer } from "./adventure-explorer.mjs";
import { BEYOND_ANSWERS, TRUSTING, prefer } from "./beyond-answers.mjs";

const NOW = "2026-12-04T02:17:00.000Z";
const memory = () => { const map = new Map(); return { map, getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, String(value)), removeItem: key => map.delete(key) }; };
const ids = modes => modes.map(mode => mode.id);

test("Startmenü: beide Geschichten, jede mit eigenem Spielstand", () => {
  assert.deepEqual(STORIES.map(engine => engine.story.id), [ADVENTURE.story.id, BEYOND.story.id]);
  const storage = memory();
  // Nothing saved yet: each story offers to begin.
  const fresh = STORIES.map(engine => peekStory(engine, storage));
  assert.deepEqual(fresh.map(status => ids(storyModes(status))), [["adventure-new"], ["beyond-new"]]);
  assert.equal(storyModes(fresh[0])[0].label, "Neues Spiel");
  assert.equal(storyModes(fresh[1])[0].group, "Jenseits der Zeit");
  assert.ok(storyModes(fresh[1])[0].fresh);
  // A begun BEYOND save shows "Weiterspielen" for BEYOND only; the first adventure stays new.
  const begun = addFlag(BEYOND.newAdventure(NOW), "yuki-out");
  assert.ok(adventureSlots(BEYOND).write(storage, begun).ok);
  const [first, second] = STORIES.map(engine => peekStory(engine, storage));
  assert.deepEqual(ids(storyModes(first)), ["adventure-new"]);
  assert.deepEqual(ids(storyModes(second)), ["beyond-continue", "beyond-new"]);
  const [resume, restart] = storyModes(second);
  assert.equal(resume.fresh, false); assert.equal(resume.primary, true);
  assert.match(resume.detail, /Dein Zimmer|Kapitel|Nacht/);
  assert.ok(restart.confirm, "Neu beginnen fragt einmal nach");
  // The browser test selects story 1 by its labels; BEYOND's labels must never collide with them.
  for (const mode of [...storyModes(first), ...storyModes(second)].filter(mode => mode.id.startsWith("beyond"))) assert.doesNotMatch(mode.label, /^(Neues Spiel|Spiel fortsetzen)/);
});

test("Startmenü: nach dem Ende zurück zu Yuki oder zum neuen Stern", () => {
  const done = explorer(BEYOND, { answers: BEYOND_ANSWERS, choose: prefer(TRUSTING) }).finish(BEYOND.newAdventure(NOW));
  assert.ok(done.ok, done.reason); assert.ok(done.save.completedAt);
  const status = { engine: BEYOND, save: done.save, damaged: false, recovered: null, savedAt: null };
  assert.deepEqual(ids(storyModes(status)), ["beyond-epilog", "beyond-new"]);
  assert.equal(storyModes(status)[0].label, "Zurück zu Yuki");
  assert.match(storyModes(status)[0].detail, /Ein zweites Zuhause/);
  const lonely = { ...done.save, flags: done.save.flags.filter(flag => flag !== "ending-b").concat("ending-a") };
  assert.equal(storyModes({ ...status, save: lonely })[0].label, "Zum neuen Stern");
  // The story's own closing after the credits: the bedroom and lines that name the ending.
  const after = BEYOND.story.afterCredits;
  assert.equal(after.place, "bedroom"); assert.ok(canWalk(after.place, after.position.x, after.position.y));
  assert.match(after.lines(done.save).map(line => line.text).join(" "), /Ein zweites Zuhause/);
  assert.match(after.lines(lonely).map(line => line.text).join(" "), /Das letzte Licht/);
});

test("Startmenü: ein beschädigter Spielstand wird gemeldet und nie stillschweigend ersetzt", () => {
  const storage = memory();
  const checkpoint = addFlag(BEYOND.newAdventure(NOW), "yuki-out");
  adventureSlots(BEYOND).write(storage, checkpoint, { checkpoint: true });
  storage.setItem(BEYOND.story.keys.main, "{kaputt");
  const status = peekStory(BEYOND, storage);
  assert.equal(status.damaged, true); assert.ok(status.recovered);
  assert.deepEqual(ids(storyModes(status)), ["beyond-continue", "beyond-new"]);
  assert.ok(storyModes(status)[1].confirm);
  const notices = storyNotices([peekStory(ADVENTURE, storage), status]);
  assert.equal(notices.length, 1); assert.match(notices[0], /Jenseits der Zeit/);
  assert.equal(storage.getItem(BEYOND.story.keys.main), "{kaputt", "Lesen verändert nichts");
});

/** Felice walks a path step by step (one frame each); the companion follows. */
function walk(path, { frames = 4, speed = 1, place = "bedroom" } = {}) {
  let companion = placeCompanion(place, path[0], (x, y) => canWalk(place, x, y)), felice = path[0];
  const visited = [];
  const route = [];
  for (let i = 1; i < path.length; i++) for (let k = 1; k <= 12; k++) route.push({ x: path[i - 1].x + (path[i].x - path[i - 1].x) * k / 12, y: path[i - 1].y + (path[i].y - path[i - 1].y) * k / 12 });
  for (const point of route) {
    felice = point;
    for (let f = 0; f < frames; f++) { companion = advanceCompanion(recordStep(companion, felice), felice, 1 / 60, speed); visited.push(companion.actor.position); }
  }
  for (let f = 0; f < 600; f++) { companion = advanceCompanion(recordStep(companion, felice), felice, 1 / 60, speed); visited.push(companion.actor.position); }
  return { companion, felice, visited };
}

test("Begleiter: Yuki läuft Felices Weg nach, bleibt auf begehbarem Boden und hält Abstand", () => {
  // From the door side up past the nightstand: the straight line between the ends runs through it.
  const path = [{ x: .30, y: .86 }, { x: .30, y: .63 }, { x: .45, y: .63 }, { x: .45, y: .46 }];
  assert.equal(canWalk("bedroom", .35, .52), false, "der Nachttisch steht im Weg");
  assert.ok(path.every(point => canWalk("bedroom", point.x, point.y)));
  const { companion, felice, visited } = walk(path);
  assert.ok(visited.every(point => canWalk("bedroom", point.x, point.y)), "nie in Möbeln oder Wänden");
  const gap = Math.hypot(companion.actor.position.x - felice.x, companion.actor.position.y - felice.y);
  assert.ok(gap <= COMPANION_GAP + .02, `holt auf (${gap.toFixed(3)})`);
  assert.ok(gap >= .03, "läuft Felice nicht um");
  assert.equal(companion.actor.moving, false, "bleibt stehen, wenn Felice steht");
});

test("Begleiter: humpelnd fällt Yuki zurück und holt danach auf", () => {
  const path = [{ x: .47, y: .72 }, { x: .30, y: .72 }, { x: .30, y: .86 }];
  const quick = (frames, speed) => {
    let companion = placeCompanion("bedroom", path[0], (x, y) => canWalk("bedroom", x, y));
    // Felice walks at full speed: one frame per 1/60 s at WALK_SPEED.
    let felice = path[0], t = 0;
    for (let f = 0; f < frames; f++) {
      t = Math.min(1, t + .19 / 60 / .34);
      felice = t < .5 ? { x: .47 - .17 * t * 2, y: .72 } : { x: .30, y: .72 + .14 * (t - .5) * 2 };
      companion = advanceCompanion(recordStep(companion, felice), felice, 1 / 60, speed);
    }
    return Math.hypot(companion.actor.position.x - felice.x, companion.actor.position.y - felice.y);
  };
  assert.ok(quick(80, .7) > quick(80, 1), "humpelt langsamer");
  assert.ok(walk(path, { speed: .7 }).companion.actor.moving === false);
});
