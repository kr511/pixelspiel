// Rules of an adventure: interactions, inventory, investigation, puzzles,
// hints, quests, world gating, atmosphere and the save boundary.
//
// The engine knows no story. createAdventureEngine(story) gets everything story-specific
// (chapters, puzzles, hotspots, texts, world rules, save keys) from one AdventureStory object.
// The named exports at the end are the engine of the first story, "Die verlorenen Erinnerungen".
import { canWalk, type Place, type Point } from "../story.ts";
import {
  ADVENTURE_KEY, DEFAULT_SETTINGS, SAVE_VERSION, addFlag, applyReward, hasFlag, hasItem, felice, narrate, newAdventure as freshAdventure, saidFlag, solved, touchPuzzle,
  type AdventureSave, type After, type Outcome, type PuzzleRecord, type PuzzleStatus,
} from "./core.ts";
import type { AdventureStory, ExitGate, Hotspot, Objective, PuzzleDef, Requirement } from "./story-def.ts";
import { VERLORENE_ERINNERUNGEN } from "./content.ts";

export type { Ambience, ExitGate, Objective } from "./story-def.ts";
export const HINT_LEVELS = 3;
export type SubmitResult = Outcome & { feedback: string };

const ID = /^[a-z0-9-]{1,48}$/;
const idList = (value: unknown, label: string, max = 96) => {
  if (!Array.isArray(value) || value.length > max || !value.every(entry => typeof entry === "string" && ID.test(entry))) throw new Error(label);
  return [...new Set(value as string[])];
};
const isoOr = (value: unknown, fallback: string | null) => typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : fallback;
const seconds = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.min(value, 360000) : 0;

export function createAdventureEngine(story: AdventureStory) {
  const CHAPTER_ORDER = story.chapters.map(chapter => chapter.id);
  const KNOWN_PUZZLES = new Set(story.puzzles.map(puzzle => puzzle.id));
  const chapterOf = (save: AdventureSave) => story.chapterOf(save);
  const chapterDef = (save: AdventureSave) => story.chapters.find(chapter => chapter.id === chapterOf(save))!;
  const newAdventure = (now = new Date().toISOString()) => freshAdventure(now, story.start);
  const plannedMinutes = story.chapters.reduce((sum, chapter) => sum + chapter.minutes, 0);

  /* ------------------------------------------------------------ Hotspots */

  /** A companion (`follows`) is with Felice in every place of the story. */
  const hotspotsAt = (save: AdventureSave, place: Place): Hotspot[] => story.hotspots.filter(spot => (spot.place === place || spot.follows && story.places.includes(place)) && spot.visible(save));
  const endingOf = (save: AdventureSave) => story.endingFor?.(save) ?? story.ending;
  const faded = (save: AdventureSave) => story.faded?.(save) ?? false;
  const hotspotById = (id: string) => story.hotspots.find(spot => spot.id === id);

  function interact(save: AdventureSave, id: string): Outcome {
    const spot = hotspotById(id);
    if (!spot || !spot.visible(save)) return { save, lines: [] };
    return spot.interact(save);
  }

  /** Entering a place can advance the story (arrivals) and shows a short thought. */
  function enterPlace(save: AdventureSave, place: Place): Outcome {
    const moved: AdventureSave = { ...save, place, position: null };
    return story.arrive ? story.arrive(moved, place) : { save: moved, lines: [] };
  }

  /** Using a bag item, either on a nearby hotspot or on nothing in particular. */
  function applyItem(save: AdventureSave, itemId: string, hotspotId?: string): Outcome {
    if (!hasItem(save, itemId)) return { save, lines: [] };
    const spot = hotspotId ? hotspotById(hotspotId) : undefined;
    const handler = spot && spot.visible(save) ? spot.accepts?.[itemId] : undefined;
    if (handler) return handler(save);
    const item = story.items[itemId];
    return { save, ok: false, lines: [felice(spot ? `${item?.name ?? "Das"} hilft mir bei „${spot.name}“ nicht weiter.` : `Hier kann ich ${item?.name ?? "das"} nicht benutzen. Ich sollte näher an etwas Passendes herangehen.`)] };
  }

  const canCombineItems = () => story.recipes.length > 0;
  function combineItems(save: AdventureSave, a: string, b: string): Outcome {
    if (!hasItem(save, a) || !hasItem(save, b) || a === b) return { save, lines: [] };
    const recipe = story.recipes.find(entry => entry.items.includes(a) && entry.items.includes(b));
    if (!recipe) return { save, ok: false, lines: [felice("Diese beiden Dinge passen nicht zusammen.")] };
    if (recipe.puzzle) {
      const outcome = solvePuzzleInWorld(save, recipe.puzzle);
      return { ...outcome, lines: [narrate(recipe.text), ...outcome.lines] };
    }
    return { save: applyReward(save, { consume: [...recipe.items], items: [recipe.result] }), ok: true, lines: [narrate(recipe.text)] };
  }

  /** The end of a mini-game (`after.minigame`); the story decides what it reveals. */
  const finishMinigame = (save: AdventureSave, name: "targets"): Outcome => story.finishMinigame ? story.finishMinigame(save, name) : { save, lines: [] };
  /** The end of a story cutscene (e.g. the letter blowing in); without a story rule nothing changes. */
  const finishCutscene = (save: AdventureSave, name: NonNullable<After["cutscene"]>): Outcome => story.finishCutscene ? story.finishCutscene(save, name) : { save, lines: [] };
  /** Whether the opening already happened. Until then, starting or continuing the game plays it (again). */
  const introDone = (save: AdventureSave) => story.introDone ? story.introDone(save) : save.flags.length > 0 || save.items.length > 0 || save.evidence.length > 0;
  /** Felice puts a letter away after reading it: her answer is remembered, then come the answer's and the letter's lines. */
  function readLetter(save: AdventureSave, letterId: string, choice: number): Outcome {
    const picked = story.letters?.[letterId]?.choices[choice];
    if (!picked) return { save, lines: [] };
    return { save: chooseWords(save, picked.id), ok: true, lines: [...picked.reply ?? [], ...story.letters![letterId].then] };
  }
  /** Remembers one of Felice's answers; only the story's known words count. */
  const rememberWords = (save: AdventureSave, id: string) => story.words[id] ? addFlag(save, saidFlag(id)) : save;
  /** Felice's chosen answer in a dialogue (kept for „Deine Worte“ in the ending). */
  const chooseWords = (save: AdventureSave, id: string | undefined) => id ? rememberWords(save, id) : save;
  /** Felice's chosen words in story order (for the ending). */
  const spokenWords = (save: AdventureSave) => Object.entries(story.words).filter(([id]) => hasFlag(save, saidFlag(id))).map(([id, word]) => ({ id, ...word }));

  function combineEvidence(save: AdventureSave, a: string, b: string): Outcome {
    if (a === b || !save.evidence.includes(a) || !save.evidence.includes(b)) return { save, lines: [] };
    const conclusion = story.conclusions.find(entry => entry.from.includes(a) && entry.from.includes(b));
    if (!conclusion) return { save, ok: false, lines: [felice("Diese beiden Hinweise ergeben zusammen noch kein Bild.")] };
    if (save.conclusions.includes(conclusion.id)) return { save, ok: true, lines: [felice(`Das habe ich schon herausgefunden: ${conclusion.title}.`)] };
    return { save: { ...save, conclusions: [...save.conclusions, conclusion.id] }, ok: true, lines: [narrate(`Schlussfolgerung: ${conclusion.title}`), felice(conclusion.text, "thoughtful")] };
  }

  /* -------------------------------------------------------------- Rätsel */

  const puzzleById = (id: string): PuzzleDef | undefined => story.puzzles.find(puzzle => puzzle.id === id);
  function mainPuzzleOf(id: string) {
    const main = story.mainPuzzles.find(entry => entry.parts.includes(id));
    return main ? { ...main, part: main.parts.indexOf(id) + 1, total: main.parts.length } : undefined;
  }
  /** Solving a puzzle: marks it solved and grants its reward (no-op if already solved). */
  function solvePuzzleInWorld(save: AdventureSave, id: string, skipped = false): Outcome {
    const puzzle = puzzleById(id)!;
    if (solved(save, id)) return { save, lines: [] };
    const next = applyReward({ ...save, puzzles: { ...save.puzzles, [id]: { ...(save.puzzles[id] ?? { failures: 0, hints: 0 }), status: "gelöst", ...(skipped ? { skipped: true } : {}) } } }, puzzle.reward);
    return { save: next, lines: puzzle.solvedLines, after: puzzle.after, ok: true };
  }
  function requirementsMet(save: AdventureSave, requirement: Requirement) {
    return (requirement.flags ?? []).every(flag => hasFlag(save, flag))
      && (requirement.items ?? []).every(item => hasItem(save, item))
      && (requirement.evidence ?? []).every(id => save.evidence.includes(id))
      && (requirement.conclusions ?? []).every(id => save.conclusions.includes(id))
      && (requirement.puzzles ?? []).every(id => solved(save, id))
      && (requirement.fragments ?? []).every(id => save.fragments.includes(id));
  }
  function puzzleStatus(save: AdventureSave, id: string): PuzzleStatus {
    const puzzle = puzzleById(id);
    if (!puzzle) return "gesperrt";
    if (solved(save, id)) return "gelöst";
    const chapter = CHAPTER_ORDER.indexOf(chapterOf(save)), own = CHAPTER_ORDER.indexOf(puzzle.chapter);
    if (own > chapter || !requirementsMet(save, puzzle.requires)) return "gesperrt";
    return save.puzzles[id] ? "aktiv" : "verfügbar";
  }
  const openPuzzleRecord = (save: AdventureSave, id: string) => puzzleStatus(save, id) === "gesperrt" ? save : touchPuzzle(save, id);

  function submitPuzzle(save: AdventureSave, id: string, answer: unknown): SubmitResult {
    const puzzle = puzzleById(id);
    const status = puzzleStatus(save, id);
    if (!puzzle || status === "gesperrt") return { save, lines: [], ok: false, feedback: "Dieses Rätsel ist noch verschlossen." };
    if (status === "gelöst") return { save, lines: [], ok: true, feedback: "Bereits gelöst." };
    const result = puzzle.check(answer);
    if (!result.ok) {
      const prior = touchPuzzle(save, id).puzzles[id];
      return { save: { ...save, puzzles: { ...save.puzzles, [id]: { ...prior, failures: Math.min(999, prior.failures + 1) } } }, lines: [], ok: false, feedback: result.feedback };
    }
    const outcome = solvePuzzleInWorld(touchPuzzle(save, id), id);
    return { ...outcome, feedback: result.feedback };
  }
  function revealHint(save: AdventureSave, id: string): AdventureSave {
    const puzzle = puzzleById(id);
    if (!puzzle || puzzleStatus(save, id) === "gelöst") return save;
    const record: PuzzleRecord = save.puzzles[id] ?? { status: "aktiv", failures: 0, hints: 0 };
    return { ...save, puzzles: { ...save.puzzles, [id]: { ...record, hints: Math.min(HINT_LEVELS, record.hints + 1) } } };
  }
  const hintsShown = (save: AdventureSave, id: string) => puzzleById(id)?.hints.slice(0, save.puzzles[id]?.hints ?? 0) ?? [];
  /** Skipping is offered after repeated failures or once every hint was read and one more try failed. */
  function canSkip(save: AdventureSave, id: string) {
    const puzzle = puzzleById(id), record = save.puzzles[id];
    if (!puzzle || !record || puzzleStatus(save, id) === "gelöst" || puzzleStatus(save, id) === "gesperrt") return false;
    return record.failures >= puzzle.skipAfter || record.hints >= HINT_LEVELS && record.failures >= 1;
  }
  function skipPuzzle(save: AdventureSave, id: string): Outcome {
    if (!canSkip(save, id)) return { save, lines: [] };
    const outcome = solvePuzzleInWorld(save, id, true);
    return { ...outcome, lines: [narrate("Felice atmet durch und findet die Lösung trotzdem. (Rätsel übersprungen)"), ...outcome.lines] };
  }
  /**
   * The puzzle the hint button talks about: the first unsolved, unlocked puzzle of
   * the current chapter. If none is open yet, the next locked one explains what is missing.
   */
  function hintPuzzle(save: AdventureSave): PuzzleDef | undefined {
    const chapter = chapterOf(save);
    const own = story.puzzles.filter(puzzle => puzzle.chapter === chapter && !solved(save, puzzle.id));
    return own.find(puzzle => puzzleStatus(save, puzzle.id) !== "gesperrt") ?? own[0];
  }
  /** Progress over the main puzzles (a main puzzle counts once all of its stages are solved). */
  const mainProgress = (save: AdventureSave) => story.mainPuzzles.map(main => ({ ...main, solved: main.parts.every(id => solved(save, id)), stages: main.parts.filter(id => solved(save, id)).length }));

  /* ------------------------------------------------------------- Aufgaben */

  function objective(save: AdventureSave): Objective {
    const chapter = chapterOf(save), def = chapterDef(save);
    const task = (story.tasks[chapter] ?? []).find(entry => !entry.done(save));
    const derived: Objective = { chapter, title: def.title, text: task?.label ?? def.intro, place: task?.place, target: task?.target };
    return story.objective?.(save, derived, task) ?? derived;
  }
  function questLog(save: AdventureSave) {
    const current = CHAPTER_ORDER.indexOf(chapterOf(save));
    return {
      main: { ...story.mainQuest, fragments: save.fragments.filter(id => story.fragments.some(fragment => fragment.id === id)).length, puzzles: mainProgress(save).filter(entry => entry.solved).length },
      chapters: story.chapters.filter(chapter => chapter.id !== story.epilogue).map(chapter => ({
        ...chapter, state: CHAPTER_ORDER.indexOf(chapter.id) < current ? "abgeschlossen" as const : CHAPTER_ORDER.indexOf(chapter.id) === current ? "aktiv" as const : "gesperrt" as const,
        tasks: CHAPTER_ORDER.indexOf(chapter.id) <= current ? (story.tasks[chapter.id] ?? []).map(task => ({ id: task.id, label: task.label, done: task.done(save) })) : [],
        seconds: save.chapterSeconds[chapter.id] ?? 0,
      })),
      side: story.sideQuests.map(quest => { const [have, total] = quest.progress(save); return { id: quest.id, title: quest.title, text: quest.text, have, total, done: have >= total }; }),
    };
  }
  const album = (save: AdventureSave) => [...story.fragments, ...story.bonusPages].map(fragment => ({ ...fragment, unlocked: save.fragments.includes(fragment.id) }));
  function caseFile(save: AdventureSave) {
    return {
      evidence: story.evidence.filter(entry => save.evidence.includes(entry.id)),
      conclusions: story.conclusions.filter(entry => save.conclusions.includes(entry.id)),
      open: story.conclusions.filter(entry => !save.conclusions.includes(entry.id) && entry.chapter === chapterOf(save)).length,
    };
  }

  /* ----------------------------------------------------------- Welt-Regeln */

  /** Places outside the story are never shown: a save there could not be loaded again. */
  const exitGate = (save: AdventureSave, from: Place, to: Place): ExitGate => !story.places.includes(to) ? { visible: false, open: false } : story.exitGate ? story.exitGate(save, from, to) : { visible: true, open: true };
  const walkBlocked = (save: AdventureSave, place: Place, x: number, y: number) => story.walkBlocked ? story.walkBlocked(save, place, x, y) : false;
  const ambience = (save: AdventureSave, place: Place) => story.ambience(save, place);
  function thought(save: AdventureSave): { key: string; text: string } {
    const goal = objective(save);
    return { key: `${goal.chapter}:${goal.text}`, text: goal.text };
  }
  const finishAdventure = (save: AdventureSave, now = new Date().toISOString()): AdventureSave => save.completedAt ? save : { ...addFlag(save, "completed"), completedAt: now };

  /* ----------------------------------------------------------- Speicherstand */

  /**
   * Strict boundary: unknown versions and broken data are rejected (the caller keeps them
   * untouched). Version-1 saves (12-puzzle edition) are migrated. Valid saves are repaired
   * so solved puzzles always carry their rewards – an interrupted write can never leave the story stuck.
   */
  function parseAdventure(raw: string | null): AdventureSave {
    if (!raw) return newAdventure();
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value) || (value.version !== 1 && value.version !== SAVE_VERSION)) throw new Error("Unbekannter Abenteuer-Spielstand");
    if (!story.places.includes(value.place)) throw new Error("Unbekannter Ort");
    const position = value.position === null || value.position === undefined ? null : value.position;
    if (position !== null && (!Number.isFinite(position.x) || !Number.isFinite(position.y) || position.x < 0 || position.x > 1 || position.y < 0 || position.y > 1)) throw new Error("Beschädigte Position");
    if (!value.puzzles || typeof value.puzzles !== "object" || Array.isArray(value.puzzles)) throw new Error("Beschädigte Rätsel");
    const puzzles: Record<string, PuzzleRecord> = {};
    for (const [id, record] of Object.entries(value.puzzles) as [string, PuzzleRecord][]) {
      if (!ID.test(id) || !record || !["aktiv", "gelöst"].includes(record.status) || !Number.isInteger(record.failures) || record.failures < 0 || !Number.isInteger(record.hints) || record.hints < 0 || record.hints > HINT_LEVELS || record.skipped !== undefined && typeof record.skipped !== "boolean") throw new Error("Beschädigter Rätselzustand");
      // Puzzles the story no longer has (e.g. the former 12-puzzle edition) are dropped; their rewards live on in flags and fragments.
      if (!KNOWN_PUZZLES.has(id)) continue;
      puzzles[id] = { status: record.status, failures: Math.min(999, record.failures), hints: record.hints, ...(record.skipped ? { skipped: true } : {}) };
    }
    const settings = value.settings && typeof value.settings === "object" ? value.settings : DEFAULT_SETTINGS;
    const chapterSeconds: AdventureSave["chapterSeconds"] = {};
    if (value.chapterSeconds && typeof value.chapterSeconds === "object") for (const id of CHAPTER_ORDER) if (value.chapterSeconds[id] !== undefined) chapterSeconds[id] = seconds(value.chapterSeconds[id]);
    const known = (list: string[]) => list.filter(id => story.items[id]);
    const point = position ? { x: position.x, y: position.y } as Point : null;
    const save: AdventureSave = {
      version: SAVE_VERSION, chapter: story.start.chapter, place: value.place,
      // A position inside furniture (e.g. after a map change) falls back to the entrance of the place.
      position: point && canWalk(value.place, point.x, point.y) ? point : null,
      items: known(idList(value.items, "Beschädigtes Inventar")), used: known(idList(value.used, "Beschädigtes Inventar")), evidence: idList(value.evidence, "Beschädigte Hinweise"),
      conclusions: idList(value.conclusions, "Beschädigte Schlussfolgerungen"), flags: idList(value.flags, "Beschädigte Markierungen", 160), fragments: idList(value.fragments, "Beschädigte Fragmente"), puzzles,
      settings: { textSize: settings.textSize === "large" ? "large" : "normal", effects: settings.effects === "reduced" ? "reduced" : "full", thoughts: settings.thoughts !== false },
      startedAt: isoOr(value.startedAt, new Date(0).toISOString())!,
      completedAt: isoOr(value.completedAt, null),
      savedAt: isoOr(value.savedAt, null),
      playSeconds: seconds(value.playSeconds), chapterSeconds,
    };
    const repaired = repairAdventure(save);
    return { ...repaired, chapter: chapterOf(repaired) };
  }
  function repairAdventure(save: AdventureSave): AdventureSave {
    let next = save;
    // Rewards of solved puzzles are re-applied (idempotent), oldest chapter first.
    for (const puzzle of story.puzzles) if (solved(next, puzzle.id)) next = applyReward(next, puzzle.reward);
    // Items can't be both in the bag and used up.
    next = { ...next, items: next.items.filter(item => !next.used.includes(item)) };
    // Story rules last, e.g. a place the player would have no way out of.
    return story.repair ? story.repair(next) : next;
  }
  /** The stored form always carries the current chapter so the continue screen can show it. */
  const serializeAdventure = (save: AdventureSave, now?: string) => JSON.stringify({ ...save, version: SAVE_VERSION, chapter: chapterOf(save), ...(now ? { savedAt: now } : {}) });

  return {
    story, plannedMinutes, endingOf, faded,
    chapterOf, chapterDef, newAdventure,
    hotspotsAt, hotspotById, interact, enterPlace, applyItem, canCombineItems, combineItems, finishMinigame, finishCutscene, introDone, readLetter,
    rememberWords, chooseWords, spokenWords, combineEvidence,
    puzzleById, mainPuzzleOf, solvePuzzleInWorld, requirementsMet, puzzleStatus, openPuzzleRecord, submitPuzzle, revealHint, hintsShown, canSkip, skipPuzzle, hintPuzzle, mainProgress,
    objective, questLog, album, caseFile,
    exitGate, walkBlocked, ambience, thought, finishAdventure,
    parseAdventure, repairAdventure, serializeAdventure,
  };
}
export type AdventureEngine = ReturnType<typeof createAdventureEngine>;

/** The engine of "Die verlorenen Erinnerungen". */
export const ADVENTURE = createAdventureEngine(VERLORENE_ERINNERUNGEN);
export const {
  chapterOf, chapterDef, newAdventure,
  hotspotsAt, hotspotById, interact, enterPlace, applyItem, canCombineItems, combineItems, finishMinigame, finishCutscene, introDone, readLetter, chooseWords, combineEvidence,
  requirementsMet, puzzleStatus, openPuzzleRecord, submitPuzzle, revealHint, hintsShown, canSkip, skipPuzzle, hintPuzzle, mainProgress,
  objective, questLog, album, caseFile,
  exitGate, walkBlocked, ambience, thought, finishAdventure,
  parseAdventure, repairAdventure, serializeAdventure,
} = ADVENTURE;
export { ADVENTURE_KEY };
