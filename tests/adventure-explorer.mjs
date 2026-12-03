// Plays an adventure like a player who does random things, and like one who wants to finish.
// Works for every story: it only talks to the engine (createAdventureEngine) and the world's exits.
//
// - randomStep: one random action (walk, look, use an item, combine, try a puzzle right or wrong,
//   ask for a hint, skip, save and reload). Dialogues may be skipped and the browser may be closed
//   right after an action was saved, before its scene (puzzle panel, travel, cutscene) ran.
// - nextMove / finish: a goal-directed player. If it cannot reach the epilogue, the save is a dead end.
import { PLACES } from "../game/story.ts";

/** Seeded random numbers (mulberry32), so every failing run can be replayed from its seed. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

/**
 * @param engine   createAdventureEngine(story)
 * @param answers  the right answer per puzzle id
 * @param cutscenes what the player does in a story's own cutscene, e.g. answering a message: (save, name, rnd) => save
 * @param choose   which answer the goal-directed player picks in a dialogue: (choices, save) => index (default: the first)
 */
export function explorer(engine, { answers, cutscenes = {}, choose = () => 0 }) {
  const { story } = engine;
  const order = story.chapters.map(chapter => chapter.id);
  const chapterIndex = save => order.indexOf(engine.chapterOf(save));
  const roundTrip = save => engine.parseAdventure(engine.serializeAdventure(save));
  /** Everything the story remembers; places and positions are not progress. */
  const signature = save => JSON.stringify([
    [...save.flags].sort(), [...save.items].sort(), [...save.used].sort(), [...save.evidence].sort(), [...save.conclusions].sort(), [...save.fragments].sort(),
    Object.entries(save.puzzles).map(([id, record]) => `${id}:${record.status}`).sort(), save.completedAt,
  ]);
  const openExits = save => PLACES[save.place].exits.filter(exit => { const gate = engine.exitGate(save, save.place, exit.to); return gate.visible && gate.open; });

  /** Reading a dialogue: every choice is answered (first answer, or a random one), unless the dialogue is skipped with ×. */
  function read(save, lines, rnd, skipped = false) {
    if (skipped) return save;
    let next = save;
    for (const entry of lines ?? []) {
      if (!entry.choices?.length) continue;
      const choice = rnd ? pick(rnd, entry.choices) : entry.choices[Math.min(entry.choices.length - 1, choose(entry.choices, next))];
      next = engine.chooseWords(next, choice.id);
      next = read(next, choice.reply, rnd);
    }
    return next;
  }
  /** What the interface does once the lines are read (useAdventure.runAdventureAfter, Game.tsx at the end of the credits). */
  function afterEffects(save, after, rnd) {
    if (!after) return save;
    let next = save;
    // The bus ride ends at its destination (useAdventure.finishAdventureRide).
    if (after.cutscene === "bus") return engine.enterPlace(next, after.travel ?? "school").save;
    // A mini-game always ends in success.
    if (after.minigame) { const out = engine.finishMinigame(next, after.minigame); return afterEffects(read(out.save, out.lines, rnd), out.after, rnd); }
    // A letter on paper ends with one of Felice's answers under it (useAdventure.finishLetter).
    if (after.letter) {
      const letter = story.letters?.[after.letter];
      if (!letter) return next;
      const out = engine.readLetter(next, after.letter, rnd ? Math.floor(rnd() * letter.choices.length) : 0);
      return read(out.save, out.lines, rnd);
    }
    if (after.cutscene && after.cutscene !== "credits") {
      if (cutscenes[after.cutscene]) next = cutscenes[after.cutscene](next, after.cutscene, rnd);
      // Story cutscenes end through the engine (useAdventure.finishWindow, "ending" at once); purely visual ones change nothing there.
      else { const out = engine.finishCutscene(next, after.cutscene); next = afterEffects(read(out.save, out.lines, rnd), out.after, rnd); }
    }
    if (after.travel) next = engine.enterPlace(next, after.travel).save;
    if (after.puzzle) next = engine.openPuzzleRecord(next, after.puzzle);
    // After the closing roll the game marks the adventure as finished and returns to the start (Game.tsx → finishAdventureCredits).
    if (after.cutscene === "credits") next = engine.enterPlace(engine.finishAdventure(next), story.start.place).save;
    return next;
  }
  /**
   * Applies an engine outcome. The save is written before the scene is shown, so `close`
   * (browser closed) keeps the saved state but loses the scene; `skip` (× on the dialogue)
   * loses only the choices.
   */
  function apply(outcome, rnd, { close = false, skip = false } = {}) {
    if (close) return reload(outcome.save);
    return afterEffects(read(outcome.save, outcome.lines, rnd, skip), outcome.after, rnd);
  }
  /** Starting or continuing the game: until the opening has happened, the intro and what follows it play (Game.tsx → startAdventure). */
  function start(save, rnd) {
    if (engine.introDone(save)) return save;
    return afterEffects(read(save, story.intro, rnd), story.introAfter, rnd);
  }
  /** Closing the tab and opening the game again. */
  const reload = (save, rnd) => start(roundTrip(save), rnd);

  /* ----------------------------------------------------- zufälliger Spieler */

  function randomStep(save, rnd, log = []) {
    const close = rnd() < .08, skip = rnd() < .15, mode = { close, skip };
    const here = engine.hotspotsAt(save, save.place);
    const roll = rnd();
    if (roll < .22) {
      const exits = openExits(save);
      if (exits.length) { const exit = pick(rnd, exits); log.push(`→ ${exit.to}`); return apply(engine.enterPlace(save, exit.to), rnd, mode); }
    } else if (roll < .55) {
      if (here.length) { const spot = pick(rnd, here); log.push(spot.id); return apply(engine.interact(save, spot.id), rnd, mode); }
    } else if (roll < .63) {
      if (save.items.length) { const item = pick(rnd, save.items), spot = rnd() < .7 ? pick(rnd, here) : undefined; log.push(`${item} @ ${spot?.id ?? "-"}`); return apply(engine.applyItem(save, item, spot?.id), rnd, mode); }
    } else if (roll < .71) {
      if (save.evidence.length > 1) { const a = pick(rnd, save.evidence), b = pick(rnd, save.evidence); log.push(`Akte ${a}+${b}`); return engine.combineEvidence(save, a, b).save; }
    } else if (roll < .73) {
      if (save.items.length > 1) { const a = pick(rnd, save.items), b = pick(rnd, save.items); log.push(`Tasche ${a}+${b}`); return apply(engine.combineItems(save, a, b), rnd, mode); }
    } else if (roll < .88) {
      // A puzzle panel can be opened where its puzzle lives (hotspot or hint button).
      const open = story.puzzles.filter(puzzle => puzzle.ui.type !== "world" && puzzle.place === save.place && ["verfügbar", "aktiv"].includes(engine.puzzleStatus(save, puzzle.id)));
      if (open.length) {
        const puzzle = pick(rnd, open), right = rnd() < .45;
        log.push(`${puzzle.id} ${right ? "richtig" : "falsch"}`);
        const result = engine.submitPuzzle(save, puzzle.id, right ? answers[puzzle.id] : null);
        return result.ok ? apply(result, rnd, mode) : result.save;
      }
    } else if (roll < .93) {
      const puzzle = engine.hintPuzzle(save);
      if (puzzle) {
        if (engine.canSkip(save, puzzle.id) && rnd() < .5) { log.push(`überspringen ${puzzle.id}`); return apply(engine.skipPuzzle(save, puzzle.id), rnd, mode); }
        log.push(`Hinweis ${puzzle.id}`); return engine.revealHint(save, puzzle.id);
      }
    } else {
      log.push("speichern/laden"); return reload(save, rnd);
    }
    return save;
  }

  /* ---------------------------------------------------- zielstrebiger Spieler */

  /** Which actions at `place` would change the story (evaluated as if Felice stood there). */
  function progressAt(save, place) {
    const there = { ...save, place };
    const before = signature(save);
    const moves = [];
    for (const puzzle of story.puzzles) {
      // Puzzles in the world (e.g. a trade) are solved through hotspots, not through a panel.
      if (puzzle.ui.type === "world" || puzzle.place !== place || !["verfügbar", "aktiv"].includes(engine.puzzleStatus(there, puzzle.id))) continue;
      if (!(puzzle.id in answers)) throw new Error(`Keine Antwort für ${puzzle.id}`);
      moves.push({ label: `löst ${puzzle.id}`, outcome: s => engine.submitPuzzle(s, puzzle.id, answers[puzzle.id]) });
    }
    for (const spot of engine.hotspotsAt(there, place)) {
      const out = s => engine.interact(s, spot.id);
      if (signature(apply(out(there))) !== before) moves.push({ label: spot.id, outcome: out });
      for (const item of save.items) {
        if (!spot.accepts?.[item]) continue;
        const showItem = s => engine.applyItem(s, item, spot.id);
        if (signature(apply(showItem(there))) !== before) moves.push({ label: `${item} @ ${spot.id}`, outcome: showItem });
      }
    }
    return moves;
  }
  /** The next sensible move, or undefined if nothing can change the story any more (a dead end). */
  function nextMove(save) {
    const before = signature(save);
    const make = (label, outcome) => ({ label, run: ({ close = false } = {}) => apply(outcome(save), undefined, { close }) });
    for (const conclusion of story.conclusions) {
      if (save.conclusions.includes(conclusion.id) || !conclusion.from.every(id => save.evidence.includes(id))) continue;
      return { label: `Akte ${conclusion.id}`, run: () => engine.combineEvidence(save, ...conclusion.from).save };
    }
    for (const recipe of story.recipes) if (recipe.items.every(item => save.items.includes(item))) return make(`Tasche ${recipe.result}`, s => engine.combineItems(s, ...recipe.items));
    const here = progressAt(save, save.place);
    if (here.length) return make(here[0].label, here[0].outcome);
    // Nothing to do here: walk towards the nearest place where something can happen (breadth-first over open exits).
    const seen = new Set([save.place]);
    let frontier = openExits(save).map(exit => ({ place: exit.to, first: exit.to }));
    while (frontier.length) {
      const next = [];
      for (const { place, first } of frontier) {
        if (seen.has(place)) continue;
        seen.add(place);
        const arrival = engine.enterPlace(save, place).save;
        if (signature(arrival) !== before || progressAt(save, place).length) return make(`→ ${first}`, s => engine.enterPlace(s, first));
        for (const exit of PLACES[place].exits) {
          const gate = engine.exitGate({ ...save, place }, place, exit.to);
          if (gate.visible && gate.open && !seen.has(exit.to)) next.push({ place: exit.to, first });
        }
      }
      frontier = next;
    }
    return undefined;
  }
  /** Plays on to the epilogue. `ok: false` means the save is stuck. */
  function finish(from, { maxMoves = 400 } = {}) {
    let save = start(from);
    const trail = [];
    for (let move = 0; move < maxMoves; move++) {
      if (engine.chapterOf(save) === story.epilogue) return { ok: true, save, trail };
      const next = nextMove(save);
      if (!next) return { ok: false, save, trail, reason: `Sackgasse in „${engine.chapterOf(save)}“ (${save.place}), Ziel: ${engine.objective(save).text}` };
      trail.push(next.label);
      save = next.run();
    }
    return { ok: false, save, trail, reason: `nach ${maxMoves} Zügen nicht am Ende` };
  }

  /** Rules that must hold after every single action. */
  function checkSave(save, prior) {
    const problems = [];
    let loaded = null;
    try { loaded = roundTrip(save); } catch (error) { problems.push(`Speichern/Laden schlägt fehl: ${error.message}`); }
    if (loaded && engine.chapterOf(loaded) !== engine.chapterOf(save)) problems.push(`Kapitel nach dem Laden ${engine.chapterOf(loaded)} statt ${engine.chapterOf(save)}`);
    if (prior && chapterIndex(save) < chapterIndex(prior)) problems.push(`Kapitel springt zurück: ${engine.chapterOf(prior)} → ${engine.chapterOf(save)}`);
    if (save.items.some(item => save.used.includes(item))) problems.push("Gegenstand zugleich in der Tasche und verbraucht");
    if (!engine.objective(save).text) problems.push("kein Ziel");
    return problems;
  }

  return { roundTrip, reload, start, signature, randomStep, nextMove, finish, checkSave };
}
