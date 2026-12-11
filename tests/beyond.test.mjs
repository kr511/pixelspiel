// „Jenseits der Zeit“: the whole story through the real engine – both endings, random runs without dead ends,
// the browser closed after every step, every puzzle, the trust decisions and the worlds.
import test from "node:test";
import assert from "node:assert/strict";
import { BEYOND } from "../game/beyond/engine.ts";
import { BEYOND_FRAGMENTS, BEYOND_HOTSPOTS, BEYOND_PUZZLES, DECISIONS, JENSEITS_DER_ZEIT, STREAM_STONES, WELL_ROUNDS, beyondChapter, trust, validCrossing } from "../game/beyond/content.ts";
import { addPlayTime } from "../game/adventure/core.ts";
import { adventureSlots } from "../game/adventure/storage.ts";
import { PLACES, SPAWNS, canWalk } from "../game/story.ts";
import { SOLO_FIGURES } from "../game/graphics.ts";
import { explorer, seeded } from "./adventure-explorer.mjs";
import { BEYOND_ANSWERS, DISTANT, TRUSTING, prefer } from "./beyond-answers.mjs";

const NOW = "2026-12-03T02:17:00.000Z";
/** A player who trusts Yuki every time, and one who keeps a distance. */
const trusting = explorer(BEYOND, { answers: BEYOND_ANSWERS, choose: prefer(TRUSTING) });
const distant = explorer(BEYOND, { answers: BEYOND_ANSWERS, choose: prefer(DISTANT) });

test("Jenseits der Zeit: vier Kapitel, 14 Rätsel, drei Zeitfragmente, drei Vertrauensentscheidungen, zwei Enden", () => {
  assert.equal(BEYOND_PUZZLES.length, 14);
  assert.equal(new Set(BEYOND_PUZZLES.map(puzzle => puzzle.id)).size, 14);
  assert.equal(BEYOND_FRAGMENTS.length, 3);
  assert.deepEqual(JENSEITS_DER_ZEIT.chapters.map(chapter => chapter.id), ["nacht", "auralis", "veyra", "elyndra", "heimkehr", "epilog"]);
  assert.equal(DECISIONS.length, 3);
  for (const puzzle of BEYOND_PUZZLES) {
    assert.equal(puzzle.hints.length, 3, puzzle.id);
    assert.ok(BEYOND_HOTSPOTS.some(spot => spot.id === puzzle.hotspot), `${puzzle.id}: Hotspot ${puzzle.hotspot}`);
    if (puzzle.ui.type === "world") continue;
    assert.equal(puzzle.check(BEYOND_ANSWERS[puzzle.id]).ok, true, `${puzzle.id}: Lösung`);
    const wrong = puzzle.check(puzzle.ui.type === "questions" ? {} : puzzle.ui.type === "pattern" ? Array(9).fill(true) : []);
    assert.equal(wrong.ok, false, `${puzzle.id}: falsche Eingabe`); assert.ok(wrong.feedback.length > 10, `${puzzle.id}: Rückmeldung`);
  }
  for (const art of ["yuki", "elara", "brumo", "brumo-awake", "piko", "chronist", "henrik", "lumi", "fox"]) assert.ok(SOLO_FIGURES[art], art);  for (const [key, value] of Object.entries(JENSEITS_DER_ZEIT.keys)) assert.match(value, /beyond/, `${key}: eigener Speicherplatz`);
});

test("Jenseits der Zeit: wer Yuki dreimal vertraut, findet am Anker den zweiten Weg (Ende B)", () => {
  const result = trusting.finish(BEYOND.newAdventure(NOW));
  assert.ok(result.ok, result.reason);
  assert.equal(BEYOND.chapterOf(result.save), "epilog");
  assert.equal(trust(result.save), 3);
  assert.ok(result.save.flags.includes("ending-b"), "Ein zweites Zuhause");
  assert.ok(BEYOND_FRAGMENTS.every(fragment => result.save.fragments.includes(fragment.id)), "alle drei Zeitfragmente");
  assert.ok(BEYOND.mainProgress(result.save).every(entry => entry.solved), "alle 14 Rätsel");
  assert.equal(BEYOND.endingOf(result.save).closing, "Eine geteilte Erinnerung wird nicht kleiner.");
  assert.ok(BEYOND.spokenWords(result.save).some(word => word.id === "w-share"));
});

test("Jenseits der Zeit: ohne volles Vertrauen bleibt nur „Yuki – warte!“ (Ende A)", () => {
  const result = distant.finish(BEYOND.newAdventure(NOW));
  assert.ok(result.ok, result.reason);
  assert.equal(trust(result.save), 0);
  assert.ok(result.save.flags.includes("ending-a"), "Das letzte Licht");
  assert.equal(BEYOND.endingOf(result.save).closing, "Wer wartet, ist nie allein.");
  // At the anchor, a player without full trust only sees one answer.
  const atAnchor = { ...result.save, completedAt: null, flags: result.save.flags.filter(flag => !["ending-a", "arrived-portal", "arrived-home", "completed"].includes(flag)) };
  const choice = BEYOND.interact({ ...atAnchor, place: "elyndra-temple" }, "j-yuki").lines.find(entry => entry.choices);
  assert.deepEqual(choice.choices.map(entry => entry.id), ["w-wait"]);
});

test("Jenseits der Zeit: 300 Zufallsläufe enden nie in einer Sackgasse", () => {
  const random = explorer(BEYOND, { answers: BEYOND_ANSWERS });
  const chapters = new Map();
  for (let run = 0; run < 300; run++) {
    const rnd = seeded(9000 + run);
    let save = random.start(BEYOND.newAdventure(NOW), rnd);
    const log = [];
    for (let phase = 0; phase < 18; phase++) {
      const steps = Math.floor(rnd() * 30), directed = Math.floor(rnd() * 16);
      for (let step = 0; step < steps; step++) {
        const prior = save;
        chapters.set(beyondChapter(save), (chapters.get(beyondChapter(save)) ?? 0) + 1);
        save = random.randomStep(save, rnd, log);
        const problems = random.checkSave(save, prior);
        assert.deepEqual(problems, [], `Seed ${9000 + run}, nach „${log.at(-1)}“: ${problems.join("; ")}`);
      }
      for (let step = 0; step < directed && BEYOND.chapterOf(save) !== "epilog"; step++) {
        const move = random.nextMove(save);
        if (!move) break;
        log.push(`(${move.label})`); save = move.run();
      }
    }
    const result = random.finish(random.roundTrip(save), { maxMoves: 600 });
    assert.ok(result.ok, `Seed ${9000 + run}: ${result.reason}\nZuletzt: ${log.slice(-15).join(" · ")}`);
  }
  for (const chapter of ["nacht", "auralis", "veyra", "elyndra"]) assert.ok((chapters.get(chapter) ?? 0) > 300, `Zufallsaktionen in ${chapter}: ${chapters.get(chapter) ?? 0}`);
});

test("Jenseits der Zeit: Browser nach jedem einzelnen Schritt geschlossen – die Geschichte bleibt lösbar", () => {
  for (const player of [trusting, distant]) {
    let save = player.start(BEYOND.newAdventure(NOW));
    let steps = 0;
    while (BEYOND.chapterOf(save) !== "epilog") {
      const move = player.nextMove(save);
      assert.ok(move, `Sackgasse: ${BEYOND.objective(save).text}`);
      const result = player.finish(move.run({ close: true }), { maxMoves: 600 });
      assert.ok(result.ok, `Abbruch nach „${move.label}“ in ${BEYOND.chapterOf(save)}: ${result.reason}`);
      save = move.run();
      steps++;
    }
    assert.ok(steps > 60, `${steps} Schritte geprüft`);
  }
});

test("Jenseits der Zeit: Bach und Brunnen folgen ihren Regeln", () => {
  assert.equal(validCrossing(BEYOND_ANSWERS["j-bach"]), true);
  // Switching time on a stone that exists only in one time ends in the water.
  assert.equal(validCrossing([{ time: "past", column: 1 }, ...BEYOND_ANSWERS["j-bach"].slice(1)]), false);
  assert.equal(validCrossing([{ time: "past", column: 0 }, { time: "future", column: 1 }, { time: "future", column: 1 }, { time: "past", column: 2 }, { time: "future", column: 2 }]), false, "auf einem Nur-Vergangenheit-Stein die Zeit gewechselt");
  assert.equal(STREAM_STONES.length, 5);
  assert.equal(WELL_ROUNDS.length, 3);
  assert.ok(WELL_ROUNDS.every((round, index) => index === 0 || round.length > WELL_ROUNDS[index - 1].length), "jede Runde ist länger");
  const well = BEYOND_PUZZLES.find(puzzle => puzzle.id === "j-brunnen");
  assert.equal(well.check([WELL_ROUNDS[0], WELL_ROUNDS[1]]).ok, false, "nur zwei Runden");
});

test("Jenseits der Zeit: jede Welt ist begehbar, jeder Hotspot und Ausgang erreichbar", () => {
  for (const place of JENSEITS_DER_ZEIT.places) {
    const spawn = SPAWNS[place];
    assert.ok(canWalk(place, spawn.x, spawn.y), `${place}: Spawn`);
    const grid = .009, points = [spawn], seen = new Set(["0,0"]), cells = [[0, 0]];
    for (let i = 0; i < cells.length; i++) {
      const [x, y] = cells[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = `${x + dx},${y + dy}`, point = { x: spawn.x + (x + dx) * grid, y: spawn.y + (y + dy) * grid };
        if (seen.has(key) || !canWalk(place, point.x, point.y)) continue;
        seen.add(key); cells.push([x + dx, y + dy]); points.push(point);
      }
    }
    const targets = [...BEYOND_HOTSPOTS.filter(spot => spot.place === place && !spot.follows), ...PLACES[place].exits];
    for (const target of targets) assert.ok(points.some(point => Math.hypot(point.x - target.x, point.y - target.y) < .1), `${place}: ${target.name ?? target.label}`);
  }
});

/* ------------------------------------------------------------ Speicherstand */

const memoryStorage = (initial = {}) => { const map = new Map(Object.entries(initial)); return { map, getItem: key => map.has(key) ? map.get(key) : null, setItem: (key, value) => { map.set(key, String(value)); }, removeItem: key => { map.delete(key); } }; };
/** Goal-directed play from a new game until the story reaches `chapter`. */
const playUntil = chapter => { let save = trusting.start(BEYOND.newAdventure(NOW)); while (BEYOND.chapterOf(save) !== chapter) save = trusting.nextMove(save).run(); return save; };

test("Jenseits der Zeit: speichert nur unter eigenen Schlüsseln – ein Stand des früheren Abenteuers bleibt liegen", () => {
  // „Die verlorenen Erinnerungen“ (bis 05.12.2026) speicherte unter felice-elias.adventure.*; solche Stände werden weder gelesen noch gelöscht.
  const old = JSON.stringify({ version: 2, chapter: "radegast", place: "radegast" });
  const storage = memoryStorage({ "felice-elias.adventure.v1": old });
  const slots = adventureSlots(BEYOND);
  assert.equal(slots.load(storage).state, "new", "der alte Stand ist kein Spielstand von „Jenseits der Zeit“");
  slots.write(storage, trusting.finish(BEYOND.newAdventure(NOW)).save, { checkpoint: true, now: NOW });
  assert.equal(slots.load(storage).save.chapter, "epilog");
  assert.deepEqual([...storage.map.keys()].sort(), ["felice-elias.adventure.v1", "felice-elias.beyond.checkpoint", "felice-elias.beyond.v1"]);
  assert.equal(storage.getItem("felice-elias.adventure.v1"), old, "alter Stand unverändert");
  // A save standing in a place outside the story is rejected, not silently moved.
  assert.throws(() => BEYOND.parseAdventure(JSON.stringify({ ...BEYOND.newAdventure(NOW), place: "radegast" })), /Unbekannter Ort/);
});

test("Jenseits der Zeit: Speicherstand – strenge Prüfung, Reparatur und Positionsprüfung", () => {
  const fresh = BEYOND.newAdventure(NOW);
  for (const raw of ["broken", "null", "[]", JSON.stringify({ ...fresh, version: 3 }), JSON.stringify({ ...fresh, place: "toString" }), JSON.stringify({ ...fresh, items: ["<script>"] }), JSON.stringify({ ...fresh, puzzles: { "j-licht": { status: "?", failures: 0, hints: 0 } } }), JSON.stringify({ ...fresh, puzzles: { "j-licht": { status: "aktiv", failures: 0, hints: 9 } } }), JSON.stringify({ ...fresh, position: { x: 4, y: 1 } })]) assert.throws(() => BEYOND.parseAdventure(raw), raw.slice(0, 40));
  const empty = BEYOND.parseAdventure(null);
  assert.equal(empty.version, 2); assert.equal(empty.chapter, "nacht"); assert.equal(empty.place, "bedroom"); assert.equal(empty.playSeconds, 0);
  // A save that marks the light signs solved but lost their rewards (interrupted write) is repaired.
  const repaired = BEYOND.parseAdventure(JSON.stringify({ ...fresh, puzzles: { "j-licht": { status: "gelöst", failures: 0, hints: 0 } } }));
  assert.ok(repaired.flags.includes("sigil-solved")); assert.ok(repaired.evidence.includes("ev-zeichen"));
  // The stored chapter is never trusted.
  assert.equal(BEYOND.parseAdventure(JSON.stringify({ ...fresh, chapter: "elyndra" })).chapter, "nacht");
  assert.equal(BEYOND.parseAdventure(JSON.stringify({ ...fresh, position: { x: .01, y: .01 } })).position, null, "Position in einer Wand fällt auf den Eingang zurück");
  const spot = { ...SPAWNS.bedroom };
  assert.deepEqual(BEYOND.parseAdventure(JSON.stringify({ ...fresh, position: spot })).position, spot, "Position bleibt erhalten");
  assert.equal(BEYOND.parseAdventure(JSON.stringify({ ...fresh, settings: { textSize: "large", effects: "reduced", thoughts: false } })).settings.textSize, "large");
  // Play time is kept per chapter.
  const timed = BEYOND.parseAdventure(JSON.stringify(addPlayTime(addPlayTime(fresh, 90, "nacht"), 30, "auralis")));
  assert.equal(timed.playSeconds, 120); assert.equal(timed.chapterSeconds.nacht, 90);
});

test("Jenseits der Zeit: Hauptslot, Checkpoint, beschädigte Stände und gesperrter Speicher", () => {
  const { main, checkpoint, damaged: aside } = BEYOND.story.keys;
  const slots = adventureSlots(BEYOND);
  const storage = memoryStorage();
  assert.equal(slots.load(storage).state, "new");
  assert.equal(slots.write(storage, BEYOND.newAdventure(NOW), { now: NOW }).ok, true);
  assert.equal(storage.getItem(checkpoint), null, "ohne Checkpoint nur der Hauptslot");
  const loaded = slots.load(storage);
  assert.equal(loaded.state, "ok"); assert.equal(loaded.save.savedAt, NOW);
  // Chapter 2 reached: checkpoint.
  const auralis = playUntil("auralis");
  slots.write(storage, auralis, { checkpoint: true, now: "2026-12-03T02:40:00.000Z" });
  assert.equal(JSON.parse(storage.getItem(checkpoint)).chapter, "auralis");
  // A half-written main save is detected; the checkpoint is offered and the damaged text is kept aside.
  storage.setItem(main, "{\"version\":2,\"place\":\"aural");
  const damaged = slots.load(storage);
  assert.equal(damaged.state, "damaged"); assert.equal(damaged.recovered.chapter, "auralis"); assert.equal(BEYOND.chapterOf(damaged.save), "auralis");
  slots.setAsideDamaged(storage);
  assert.match(storage.getItem(aside), /aural/);
  // No checkpoint at all: a damaged save starts fresh, but is still reported.
  const lonely = slots.load(memoryStorage({ [main]: "kaputt" }));
  assert.equal(lonely.state, "damaged"); assert.equal(lonely.recovered, null); assert.equal(BEYOND.chapterOf(lonely.save), "nacht");
  // Full or blocked storage never throws.
  const full = { getItem: () => null, removeItem() {}, setItem() { throw new DOMException("full", "QuotaExceededError"); } };
  const result = slots.write(full, auralis);
  assert.equal(result.ok, false); assert.match(result.error, /voll/);
  assert.equal(slots.load(null).state, "unavailable");
  assert.equal(slots.write(null, auralis).ok, false);
  const blocked = { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("SecurityError"); }, removeItem() {} };
  assert.equal(slots.load(blocked).state, "unavailable");
});
