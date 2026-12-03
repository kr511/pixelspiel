// State, saving and rules glue of a puzzle adventure. The story comes with the engine
// (engine.ts → createAdventureEngine); the world (Felice's position, movement) stays in Game.tsx
// and is reached through the small AdventureWorld interface.
//
// One hook serves every story: selectStory() switches the engine and loads that story's own save.
// All functions read the engine and the save slots through refs, so callbacks that Game.tsx keeps
// from an earlier render still talk to the story that is running now.
import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { Place, Point } from "../story";
import { SPAWNS } from "../story";
import { worldAudio } from "../audio";
import { addPlayTime, type AdventureSave, type After as AdvAfter, type Line as AdvLine, type Outcome as AdvOutcome } from "./core";
import type { AdventureEngine } from "./engine";
import { adventureSlots, browserStorage, type LoadResult } from "./storage";
import type { JournalTab } from "./AdventureUI";

/** Active play time is folded into the save at every write and at least this often. */
const ADV_AUTOSAVE_MS = 30000;
const solvedCount = (save: AdventureSave) => Object.values(save.puzzles).filter(record => record.status === "gelöst").length;
const UNAVAILABLE = "Dieser Browser erlaubt gerade kein lokales Speichern (privates Fenster oder gesperrte Websitedaten). Du kannst spielen, aber der Fortschritt geht beim Schließen verloren.";
const MIGRATED = "Dein Spielstand aus der vorherigen Version wurde übernommen.";

/** What the adventure needs from the shared world in Game.tsx. */
export type AdventureWorld = {
  playerRef: RefObject<Point>;
  /** Set while Felice sits or lies; a save then puts her back on the spot's approach point. */
  restRef: RefObject<{ spot: { approach: Point } } | null>;
  setPlayer(point: Point): void;
  setWalking(walking: boolean): void;
  clearMovement(): void;
};
/** Where a save puts Felice back: the approach point while she sits or lies, else her position. */
const savePoint = ({ playerRef, restRef }: Pick<AdventureWorld, "playerRef" | "restRef">) => restRef.current ? restRef.current.spot.approach : playerRef.current;

/** `initial` is the story the game opens with; selectStory() switches to another one. */
export function useAdventure(world: AdventureWorld, initial: AdventureEngine) {
  const [engine, setEngine] = useState(initial);
  const engineRef = useRef(initial);
  // Saves: main slot + checkpoint slot in localStorage; a damaged main save is never overwritten without the player's choice.
  const slotsRef = useRef(adventureSlots(initial));
  const [advInitial, setAdvInitial] = useState<LoadResult>(() => slotsRef.current.load(browserStorage()));
  const [adv, setAdv] = useState<AdventureSave>(advInitial.save);
  const advRef = useRef(advInitial.save);
  const advReadable = useRef(advInitial.state !== "damaged");
  const [advDamaged, setAdvDamaged] = useState(advInitial.state === "damaged");
  const [advError, setAdvError] = useState<string | null>(advInitial.state === "unavailable" ? UNAVAILABLE : null);
  const [advSavedAt, setAdvSavedAt] = useState<string | null>(advInitial.save.savedAt);
  const [advSaveMessage, setAdvSaveMessage] = useState<string | null>(advInitial.state === "migrated" ? MIGRATED : null);
  const playAcc = useRef(0);
  const [advRide, setAdvRide] = useState<AdvAfter | null>(null);
  const [advMinigame, setAdvMinigame] = useState(false);
  const [advReward, setAdvReward] = useState<{ key: number; title: string; symbol: string; main?: string; fragment: boolean } | null>(null);
  const [advFx, setAdvFx] = useState<{ key: number; name: "shadow-dissolve" | "heart-burst" } | null>(null);
  /** A scene change that waits until Elias' message was answered. */
  const advPendingTravel = useRef<Place | null>(null);
  const [advScript, setAdvScript] = useState<{ lines: AdvLine[]; index: number; after?: AdvAfter } | null>(null);
  const [advPuzzle, setAdvPuzzle] = useState<string | null>(null);
  const [advJournal, setAdvJournal] = useState<JournalTab | null>(null);
  const [advBag, setAdvBag] = useState(false);
  const [advHint, setAdvHint] = useState(false);
  const [advCutscene, setAdvCutscene] = useState<"elias-message" | "credits" | "window" | null>(null);
  /** A letter shown on paper (story.letters); Felice's answer ends it. */
  const [advLetter, setAdvLetter] = useState<string | null>(null);
  const [glitch, setGlitch] = useState(0);

  /** Switches to another story and loads its own save (each story has its own slots). */
  function selectStory(next: AdventureEngine) {
    if (engineRef.current === next) return;
    engineRef.current = next; slotsRef.current = adventureSlots(next);
    const loaded = slotsRef.current.load(browserStorage());
    setAdvInitial(loaded); advRef.current = loaded.save; setAdv(loaded.save);
    advReadable.current = loaded.state !== "damaged"; setAdvDamaged(loaded.state === "damaged");
    setAdvError(loaded.state === "unavailable" ? UNAVAILABLE : null); setAdvSavedAt(loaded.save.savedAt);
    setAdvSaveMessage(loaded.state === "migrated" ? MIGRATED : null);
    playAcc.current = 0; advPendingTravel.current = null;
    setAdvScript(null); setAdvPuzzle(null); setAdvJournal(null); setAdvBag(false); setAdvHint(false); setAdvCutscene(null); setAdvLetter(null); setAdvRide(null); setAdvMinigame(false);
    setEngine(next);
  }
  /**
   * Every adventure change is written at once. Solved puzzles, chapter changes and manual saves
   * also refresh the checkpoint slot. Active play time collected since the last write is folded in.
   */
  const persistAdventure = useCallback((raw: AdventureSave, options: { checkpoint?: boolean } = {}) => {
    const story = engineRef.current, prior = advRef.current;
    const next = addPlayTime(raw, playAcc.current, story.chapterOf(prior)); playAcc.current = 0;
    const checkpoint = options.checkpoint || story.chapterOf(prior) !== story.chapterOf(next) || solvedCount(next) > solvedCount(prior);
    const result = advReadable.current ? slotsRef.current.write(browserStorage(), next, { checkpoint }) : null;
    const stored = result?.ok ? { ...next, savedAt: result.savedAt, chapter: story.chapterOf(next) } : next;
    advRef.current = stored; setAdv(stored);
    // Rewards that are felt, not only read: a returning fragment spins up to the HUD, a finished main puzzle is announced.
    const newFragment = story.story.fragments.find(fragment => next.fragments.includes(fragment.id) && !prior.fragments.includes(fragment.id));
    const doneBefore = story.mainProgress(prior).filter(entry => entry.solved).length, doneNow = story.mainProgress(next).filter(entry => entry.solved);
    if (newFragment || doneNow.length > doneBefore) {
      const main = doneNow.length > doneBefore ? `Haupt-Rätsel ${doneNow.length}/${story.story.mainPuzzles.length} gelöst` : undefined;
      setAdvReward({ key: Date.now(), title: newFragment?.title ?? doneNow[doneNow.length - 1].title, symbol: newFragment?.symbol ?? "✦", main, fragment: Boolean(newFragment) });
      if (next.settings.effects !== "reduced") { try { navigator.vibrate?.([30, 50, 70]); } catch { /* optional */ } }
    }
    if (!result) return null;
    if (result.ok) { setAdvSavedAt(result.savedAt); setAdvError(null); } else setAdvError(result.error);
    return result;
  }, []);
  /** Moves Felice to another place of the adventure (exits, travel after a puzzle, the bus ride). */
  const advTravel = useCallback((place: Place, spawn: Point = SPAWNS[place]) => {
    const outcome = engineRef.current.enterPlace(advRef.current, place);
    persistAdventure({ ...outcome.save, position: spawn });
    world.playerRef.current = spawn; world.setPlayer(spawn); world.setWalking(false); world.clearMovement();
    if (outcome.lines.length) setAdvScript({ lines: outcome.lines, index: 0, after: outcome.after });
  }, [persistAdventure]);
  /* ------------------------------------------------ Ablauf eines Abenteuers */
  /** Applies an engine outcome: autosave first (so a skipped dialogue never loses progress), then show it. */
  function runAdventure(outcome: AdvOutcome) {
    persistAdventure({ ...outcome.save, position: world.playerRef.current });
    if (outcome.lines.length) setAdvScript({ lines: outcome.lines, index: 0, after: outcome.after });
    else runAdventureAfter(outcome.after);
  }
  function runAdventureAfter(after?: AdvAfter) {
    const story = engineRef.current;
    if (!after) return;
    if ((after.glitch || after.cutscene === "shadow" || after.cutscene === "barrier") && advRef.current.settings.effects !== "reduced") setGlitch(Date.now());
    if (after.cutscene === "bus") { world.clearMovement(); setAdvRide(after); return; }
    if (after.cutscene === "barrier") setAdvFx({ key: Date.now(), name: "shadow-dissolve" });
    if (after.minigame) { world.clearMovement(); setAdvMinigame(true); return; }
    // A story step without a picture of its own: the story decides at once what follows (e.g. which ending).
    if (after.cutscene === "ending") { runAdventure(story.finishCutscene(advRef.current, "ending")); return; }
    // Story cutscenes in the world and letters on paper end with their own outcome (finishWindow, finishLetter).
    if (after.cutscene === "window") {
      // The window is in the room the story starts in; an older save standing elsewhere gets the letter without the scene.
      if (advRef.current.place !== story.story.start.place) { runAdventure(story.finishCutscene(advRef.current, "window")); return; }
      world.clearMovement(); setAdvCutscene("window"); return;
    }
    if (after.letter) { world.clearMovement(); setAdvLetter(after.letter); return; }
    // Elias' message comes first; a scene change waits until Felice has answered.
    if (after.cutscene === "elias-message" && after.travel) { advPendingTravel.current = after.travel; setAdvCutscene("elias-message"); return; }
    if (after.travel) advTravel(after.travel);
    if (after.puzzle) { persistAdventure(story.openPuzzleRecord(advRef.current, after.puzzle)); setAdvPuzzle(after.puzzle); }
    if (after.cutscene === "elias-message" || after.cutscene === "credits") setAdvCutscene(after.cutscene);
  }
  function answerElias(wordId: string) {
    persistAdventure(engineRef.current.chooseWords(advRef.current, wordId));
    setAdvCutscene(null); world.clearMovement();
    const travel = advPendingTravel.current; advPendingTravel.current = null;
    if (travel) advTravel(travel);
  }
  /** The letter has landed on the rug (or the scene was skipped). */
  function finishWindow() {
    setAdvCutscene(null); world.clearMovement();
    runAdventure(engineRef.current.finishCutscene(advRef.current, "window"));
  }
  /** Felice put the letter away with one of her answers. */
  function finishLetter(choice: number) {
    const id = advLetter; setAdvLetter(null); world.clearMovement();
    if (!id) return;
    if (engineRef.current.story.letters?.[id]?.choices[choice]?.id) setAdvFx({ key: Date.now(), name: "heart-burst" });
    runAdventure(engineRef.current.readLetter(advRef.current, id, choice));
  }
  function finishTargets() {
    setAdvMinigame(false); worldAudio.play("complete");
    runAdventure(engineRef.current.finishMinigame(advRef.current, "targets"));
  }
  function finishAdventureRide() {
    const ride = advRide; setAdvRide(null);
    advTravel(ride?.travel ?? "school");
  }
  function advanceAdventureScript(choice?: string) {
    const script = advScript;
    if (!script) return;
    const current = script.lines[script.index];
    const picked = current?.choices?.find(entry => entry.label === choice);
    if (picked?.id) { persistAdventure(engineRef.current.chooseWords(advRef.current, picked.id)); setAdvFx({ key: Date.now(), name: "heart-burst" }); }
    const lines = picked?.reply?.length ? [...script.lines.slice(0, script.index + 1), ...picked.reply, ...script.lines.slice(script.index + 1)] : script.lines;
    if (script.index + 1 >= lines.length) { setAdvScript(null); world.clearMovement(); runAdventureAfter(script.after); return; }
    setAdvScript({ lines, index: script.index + 1, after: script.after });
  }
  /** × on a dialogue. In a story whose decisions matter, it only skips ahead to the next answer. */
  function skipAdventureScript() {
    const script = advScript;
    if (script && engineRef.current.story.choicesRequired) {
      const next = script.lines.findIndex((entry, index) => index >= script.index && entry.choices?.length);
      if (next >= 0) { if (next !== script.index) setAdvScript({ ...script, index: next }); return; }
    }
    setAdvScript(null); world.clearMovement(); runAdventureAfter(script?.after);
  }
  function submitAdventurePuzzle(id: string, answer: unknown) {
    const result = engineRef.current.submitPuzzle(advRef.current, id, answer);
    persistAdventure(result.save);
    if (result.ok) {
      worldAudio.play("complete");
      window.setTimeout(() => { setAdvPuzzle(null); runAdventure({ save: advRef.current, lines: result.lines, after: result.after }); }, 700);
    } else {
      worldAudio.play("interact");
      if (advRef.current.settings.effects !== "reduced") { try { navigator.vibrate?.(60); } catch { /* optional */ } }
    }
    return { ok: Boolean(result.ok), feedback: result.feedback };
  }
  function skipAdventurePuzzle(id: string) {
    const outcome = engineRef.current.skipPuzzle(advRef.current, id);
    if (outcome.save === advRef.current) return;
    setAdvPuzzle(null); setAdvHint(false); worldAudio.play("complete"); runAdventure(outcome);
  }
  function combineAdventureItems(a: string, b: string) {
    const outcome = engineRef.current.combineItems(advRef.current, a, b);
    const text = outcome.lines.map(entry => entry.text).join(" ");
    if (outcome.ok) { worldAudio.play("complete"); setAdvBag(false); runAdventure(outcome); } else persistAdventure(outcome.save);
    return { ok: outcome.ok, text };
  }
  function combineAdventureEvidence(a: string, b: string) {
    const outcome = engineRef.current.combineEvidence(advRef.current, a, b);
    persistAdventure(outcome.save);
    if (outcome.ok) worldAudio.play("complete");
    return { ok: outcome.ok, text: outcome.lines.map(entry => entry.text).join(" ") };
  }
  useEffect(() => {
    if (!glitch) return;
    const timer = window.setTimeout(() => setGlitch(0), 900);
    return () => window.clearTimeout(timer);
  }, [glitch]);
  useEffect(() => {
    if (!advReward) return;
    const timer = window.setTimeout(() => setAdvReward(null), 3400);
    return () => window.clearTimeout(timer);
  }, [advReward]);
  useEffect(() => {
    if (!advFx) return;
    const timer = window.setTimeout(() => setAdvFx(null), 2200);
    return () => window.clearTimeout(timer);
  }, [advFx]);
  /** The player chose how to go on from a damaged save: keep the damaged text aside and save normally again. */
  function acceptDamagedSave() { slotsRef.current.setAsideDamaged(browserStorage()); advReadable.current = true; setAdvDamaged(false); }
  /** "Neues Spiel": a fresh save that keeps the settings, written to both slots. */
  function beginFreshAdventure() {
    playAcc.current = 0;
    const current = { ...engineRef.current.newAdventure(), settings: advRef.current.settings };
    advRef.current = current; persistAdventure(current, { checkpoint: true }); setAdvSaveMessage(null);
    return current;
  }
  return {
    engine, engineRef, selectStory, advInitial, adv, advRef, advReadable, advDamaged, acceptDamagedSave, beginFreshAdventure, advError, advSavedAt, advSaveMessage, setAdvSaveMessage, playAcc,
    advRide, advMinigame, setAdvMinigame, advReward, setAdvReward, advFx, setAdvFx, advScript, setAdvScript, advPuzzle, setAdvPuzzle,
    advJournal, setAdvJournal, advBag, setAdvBag, advHint, setAdvHint, advCutscene, setAdvCutscene, advLetter, setAdvLetter, glitch, setGlitch,
    persistAdventure, advTravel, runAdventure, runAdventureAfter, answerElias, finishTargets, finishAdventureRide, finishWindow, finishLetter,
    advanceAdventureScript, skipAdventureScript, submitAdventurePuzzle, skipAdventurePuzzle, combineAdventureItems, combineAdventureEvidence,
  };
}

export type Adventure = ReturnType<typeof useAdventure>;

/** Counts active play time and autosaves while the adventure runs; flushes the save when the page is hidden. */
export function useAdventureAutosave({ advReadable, advRef, playAcc, persistAdventure }: Pick<Adventure, "advReadable" | "advRef" | "playAcc" | "persistAdventure">, world: Pick<AdventureWorld, "playerRef" | "restRef">, active: boolean, running: boolean) {
  // Active play time (no pause, no hidden tab, no rotate prompt) plus a quiet autosave of position and time.
  useEffect(() => {
    if (!active || !running) return;
    let last = performance.now();
    const tick = window.setInterval(() => { const now = performance.now(); if (!document.hidden) playAcc.current += Math.min(5, (now - last) / 1000); last = now; }, 1000);
    const autosave = window.setInterval(() => { if (!document.hidden && advReadable.current) persistAdventure({ ...advRef.current, position: savePoint(world) }); }, ADV_AUTOSAVE_MS);
    return () => { window.clearInterval(tick); window.clearInterval(autosave); };
  }, [active, running, persistAdventure]);
  // Closing the tab, switching apps on the phone or locking the screen writes the latest state.
  useEffect(() => {
    if (!active) return;
    const flush = () => { if (advReadable.current) persistAdventure({ ...advRef.current, position: savePoint(world) }); };
    const hidden = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush); document.addEventListener("visibilitychange", hidden);
    return () => { window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", hidden); };
  }, [active, persistAdventure]);
}
