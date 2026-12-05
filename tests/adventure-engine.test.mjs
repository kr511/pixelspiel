// The adventure engine without a fixed story: a second, tiny story on the same engine as „Jenseits der Zeit“,
// separate save slots, and a check that engine, storage and UI carry no story content.
// The game's own story (random runs, closing the browser after every step) is tested in beyond.test.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createAdventureEngine } from "../game/adventure/engine.ts";
import { felice, narrate } from "../game/adventure/core.ts";
import { FX } from "../game/adventure/fx-sheets.ts";
import { adventureSlots } from "../game/adventure/storage.ts";
import { BEYOND } from "../game/beyond/engine.ts";
import { explorer, seeded } from "./adventure-explorer.mjs";

const NOW = "2026-11-06T10:00:00.000Z";
const memoryStorage = () => { const map = new Map(); return { map, getItem: key => map.has(key) ? map.get(key) : null, setItem: (key, value) => { map.set(key, String(value)); }, removeItem: key => { map.delete(key); } }; };

/**
 * One random playthrough: phases of random actions alternate with stretches of goal-directed play,
 * so the random player also reaches the late chapters. Then the game must still be finishable.
 */
function randomRun(play, engine, seed) {
  const rnd = seeded(seed);
  let save = play.start(engine.newAdventure(NOW), rnd);
  const log = [], chapters = new Set();
  for (let phase = 0; phase < 14; phase++) {
    const random = Math.floor(rnd() * 30), directed = Math.floor(rnd() * 12);
    for (let step = 0; step < random; step++) {
      const prior = save;
      chapters.add(engine.chapterOf(save));
      save = play.randomStep(save, rnd, log);
      const problems = play.checkSave(save, prior);
      assert.deepEqual(problems, [], `Seed ${seed}, nach „${log.at(-1)}“: ${problems.join("; ")}`);
    }
    for (let step = 0; step < directed && engine.chapterOf(save) !== engine.story.epilogue; step++) {
      const move = play.nextMove(save);
      if (!move) break;
      log.push(`(${move.label})`); save = move.run();
    }
  }
  const result = play.finish(play.roundTrip(save));
  assert.ok(result.ok, `Seed ${seed}: ${result.reason}\nZuletzt: ${log.slice(-15).join(" · ")}`);
  return { save, log, chapters };
}

/* -------------------------------------------------------- Eine zweite Geschichte */

/** A tiny story on the same engine: key in the bedroom, coded door in the living room, a friend, the end. */
const TINY = {
  id: "test-geschichte", title: "Testgeschichte", byline: "Felice",
  keys: { main: "test.adventure", checkpoint: "test.checkpoint", damaged: "test.damaged" },
  places: ["bedroom", "home"], start: { chapter: "a", place: "bedroom" },
  chapters: [
    { id: "a", number: 1, title: "Der Schlüssel", subtitle: "Kapitel 1", intro: "Finde den Schlüssel.", minutes: 2 },
    { id: "b", number: 2, title: "Der Freund", subtitle: "Kapitel 2", intro: "Sprich mit dem Freund.", minutes: 1 },
    { id: "ende", number: 3, title: "Ende", subtitle: "Abspann", intro: "Geschafft.", minutes: 0 },
  ],
  epilogue: "ende",
  chapterOf: save => save.completedAt ? "ende" : save.fragments.includes("f-door") ? "b" : "a",
  intro: [narrate("Ein Test beginnt.")],
  mainQuest: { title: "Testquest", text: "Öffne die Tür." },
  fragments: [{ id: "f-door", chapter: "a", title: "Die Tür", date: "heute", symbol: "◆", text: "Offen." }],
  bonusPages: [], mementos: {},
  words: { "w-yes": { chapter: "b", label: "„Ja.“", quote: "Ja." }, "w-no": { chapter: "b", label: "„Nein.“", quote: "Nein." } },
  items: { key: { id: "key", name: "Schlüssel", symbol: "⚿", description: "Ein Schlüssel.", quest: true } },
  recipes: [], evidence: [], conclusions: [],
  puzzles: [{
    id: "p-door", chapter: "a", kind: "code", title: "Die Tür", place: "home", hotspot: "t-door", prompt: "Zwei Ziffern.", clues: [], requires: { items: ["key"] },
    hints: ["Vier", "Zwei", "42"], skipAfter: 3, reward: { fragments: ["f-door"], consume: ["key"] }, solvedLines: [narrate("Die Tür ist offen.")], ui: { type: "code", length: 2, label: "Code" },
    check: answer => answer === "42" ? { ok: true, feedback: "Richtig." } : { ok: false, feedback: "Falsch." },
  }],
  mainPuzzles: [{ number: 1, chapter: "a", title: "Die Tür", genre: "Code", parts: ["p-door"], minutes: 1 }],
  hotspots: [
    { id: "t-key", place: "bedroom", x: .5, y: .7, name: "Schlüssel", kind: "item", art: "adv:spark", visible: save => !save.items.includes("key") && !save.used.includes("key"), interact: save => ({ save: { ...save, items: [...save.items, "key"] }, lines: [felice("Ein Schlüssel!")] }) },
    { id: "t-door", place: "home", x: .5, y: .6, name: "Tür", kind: "item", art: "adv:door", visible: save => !save.fragments.includes("f-door"), interact: save => save.items.includes("key") ? { save, lines: [], after: { puzzle: "p-door" } } : { save, lines: [felice("Zu.")] } },
    { id: "t-friend", place: "home", x: .3, y: .6, name: "Freund", kind: "person", art: "elias", visible: save => save.fragments.includes("f-door"),
      interact: save => ({ save, lines: [felice("Fertig?", "happy", { choices: [{ label: "„Ja.“", id: "w-yes" }, { label: "„Nein.“", id: "w-no" }] })], after: { cutscene: "credits" } }) },
  ],
  tasks: {
    a: [{ id: "t-a-key", label: "Nimm den Schlüssel", done: save => save.items.includes("key") || save.used.includes("key"), place: "bedroom", target: "t-key" }, { id: "t-a-door", label: "Öffne die Tür", done: save => save.fragments.includes("f-door"), place: "home", target: "t-door" }],
    b: [{ id: "t-b-friend", label: "Sprich mit dem Freund", done: save => Boolean(save.completedAt), place: "home", target: "t-friend" }],
    ende: [],
  },
  sideQuests: [],
  ending: { lastWords: "", letter: { button: "Weiter", title: "Ende", paragraphs: ["Danke."], close: "Schließen" }, credits: [{ role: "Test", names: "Felice" }], closing: "Ende." },
  ambience: () => ({ season: "Herbst", minute: 600, winter: false, shadow: 0, mood: "world" }),
};
const TINY_ENGINE = createAdventureEngine(TINY);
const TINY_PLAY = explorer(TINY_ENGINE, { answers: { "p-door": "42" } });

test("Abenteuer-Engine: eine zweite Geschichte läuft auf derselben Engine, mit eigenen Regeln und Standardwerten", () => {
  const start = TINY_ENGINE.newAdventure(NOW);
  assert.equal(start.place, "bedroom"); assert.equal(start.chapter, "a");
  assert.deepEqual(TINY_ENGINE.exitGate(start, "bedroom", "home"), { visible: true, open: true }, "ohne eigene Regel sind die Wege offen");
  assert.deepEqual(TINY_ENGINE.exitGate(start, "bedroom", "radegast"), { visible: false, open: false }, "Orte außerhalb der Geschichte bleiben unsichtbar");
  assert.equal(TINY_ENGINE.walkBlocked(start, "bedroom", .5, .1), false);
  assert.equal(TINY_ENGINE.enterPlace(start, "home").lines.length, 0, "ohne eigene Ankünfte keine Zeilen");
  assert.equal(TINY_ENGINE.objective(start).target, "t-key");
  assert.equal(TINY_ENGINE.hintPuzzle(start).id, "p-door");
  assert.equal(TINY_ENGINE.puzzleStatus(start, "p-door"), "gesperrt");
  assert.equal(TINY_ENGINE.puzzleById("j-licht"), undefined, "kennt keine Rätsel der anderen Geschichte");
  assert.equal(TINY_ENGINE.interact(start, "j-sigil").lines.length, 0, "kennt keine Hotspots der anderen Geschichte");
  assert.throws(() => TINY_ENGINE.parseAdventure(JSON.stringify({ ...start, place: "radegast" })), /Unbekannter Ort/, "nur eigene Orte im Spielstand");
  const result = TINY_PLAY.finish(start);
  assert.ok(result.ok, result.reason);
  assert.deepEqual(TINY_ENGINE.questLog(result.save).chapters.map(chapter => chapter.id), ["a", "b"], "der Abspann ist kein Kapitel im Tagebuch");
  assert.equal(TINY_ENGINE.plannedMinutes, 3);
  assert.deepEqual(TINY_ENGINE.spokenWords(result.save).map(word => word.id), ["w-yes"]);
  for (let run = 0; run < 300; run++) randomRun(TINY_PLAY, TINY_ENGINE, 5000 + run);
});

test("Abenteuer-Engine: jede Geschichte speichert unter eigenen Schlüsseln und berührt den Spielstand der anderen nicht", () => {
  const storage = memoryStorage();
  const beyond = adventureSlots(BEYOND);
  assert.ok(beyond.write(storage, BEYOND.newAdventure(NOW), { now: NOW }).ok);
  const stored = storage.getItem(BEYOND.story.keys.main);
  const tiny = adventureSlots(TINY_ENGINE);
  assert.equal(tiny.load(storage).state, "new", "der Spielstand von „Jenseits der Zeit“ ist für die zweite Geschichte kein Spielstand");
  assert.ok(tiny.write(storage, TINY_PLAY.finish(TINY_ENGINE.newAdventure(NOW)).save, { checkpoint: true, now: NOW }).ok);
  assert.deepEqual([...storage.map.keys()].sort(), [BEYOND.story.keys.main, "test.adventure", "test.checkpoint"].sort());
  assert.equal(storage.getItem(BEYOND.story.keys.main), stored, "Spielstand von „Jenseits der Zeit“ unverändert");
  assert.equal(storage.getItem(BEYOND.story.keys.checkpoint), null);
  assert.equal(tiny.load(storage).save.completedAt !== null, true);
  assert.equal(beyond.load(storage).save.chapter, "nacht", "„Jenseits der Zeit“ lädt weiter seinen eigenen Stand");
});

/* ------------------------------------------------------------------ Trennung */

test("Abenteuer-Engine: Engine, Speicher und Oberfläche enthalten keine Inhalte einer Geschichte", () => {
  const source = file => readFileSync(new URL(`../game/adventure/${file}`, import.meta.url), "utf8");
  const engine = source("engine.ts");
  const rules = engine.slice(engine.indexOf("export function createAdventureEngine"), engine.indexOf("export type AdventureEngine"));
  assert.doesNotMatch(rules, /"(nacht|auralis|veyra|elyndra|epilog|bedroom)"|"(j|tf|ev|adv)-[a-z]/, "keine Kapitel, Orte, Rätsel oder Hotspots in den Regeln");
  for (const file of ["engine.ts", "core.ts", "storage.ts", "useAdventure.ts", "AdventureUI.tsx", "PuzzlePanel.tsx", "LetterScenes.tsx"]) {
    const text = source(file);
    assert.doesNotMatch(text, /felice-elias\.(adventure|beyond)/, `${file}: keine festen Speicherschlüssel`);
    // The story is bound in one place only (engine-context.ts and Game.tsx); these files get it handed in.
    assert.doesNotMatch(text, /^import (?!type )[^;]*from "\.\.\/beyond\//m, `${file} importiert Inhalte direkt aus game/beyond`);
  }
});

/* ------------------------------------------------------------------ Effekte */

test("Blender-Effekte: Sprite-Sheets existieren und passen zu den Frame-Angaben", () => {
  for (const [name, fx] of Object.entries(FX)) {
    const png = readFileSync(new URL(`../public${fx.src}`, import.meta.url));
    assert.equal(png.readUInt32BE(16), fx.frames * fx.size, `${name}: Breite`);
    assert.equal(png.readUInt32BE(20), fx.size, `${name}: Höhe`);
  }
  assert.ok(readFileSync(new URL("../scripts/blender/render_fx.py", import.meta.url)).length > 0);
});
