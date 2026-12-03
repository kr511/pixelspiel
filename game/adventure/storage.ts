// Local save slots of an adventure. Pure functions over a Storage-like object,
// so the browser (localStorage) and the tests (an in-memory map) share one code path.
// Every story has its own keys (story.keys), so two adventures never touch each other's progress.
import type { AdventureSave } from "./core.ts";
import { ADVENTURE, type AdventureEngine } from "./engine.ts";

export type SaveStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type LoadState = "new" | "ok" | "migrated" | "damaged" | "unavailable";
export type LoadResult = {
  save: AdventureSave; state: LoadState;
  /** For a damaged main save: the last readable checkpoint, if any. */
  recovered: AdventureSave | null;
  /** Whether a save (main or checkpoint) exists at all. */
  exists: boolean;
};
export type WriteResult = { ok: true; savedAt: string } | { ok: false; error: string };

/** Main slot, checkpoint and the place for a damaged save, all under the story's own keys. */
export function adventureSlots(engine: Pick<AdventureEngine, "story" | "newAdventure" | "parseAdventure" | "serializeAdventure">) {
  const { main, checkpoint: backupKey, damaged } = engine.story.keys;
  const tryParse = (raw: string | null) => { try { return raw ? engine.parseAdventure(raw) : null; } catch { return null; } };

  function load(storage: SaveStorage | null): LoadResult {
    if (!storage) return { save: engine.newAdventure(), state: "unavailable", recovered: null, exists: false };
    let raw: string | null, backup: string | null;
    try { raw = storage.getItem(main); backup = storage.getItem(backupKey); }
    catch { return { save: engine.newAdventure(), state: "unavailable", recovered: null, exists: false }; }
    if (!raw) {
      // Main slot missing but a checkpoint survived (e.g. an interrupted first write): continue from it.
      const checkpoint = tryParse(backup);
      return checkpoint ? { save: checkpoint, state: "ok", recovered: null, exists: true } : { save: engine.newAdventure(), state: "new", recovered: null, exists: false };
    }
    try {
      const save = engine.parseAdventure(raw);
      const version = (() => { try { return JSON.parse(raw).version; } catch { return null; } })();
      return { save, state: version === 1 ? "migrated" : "ok", recovered: null, exists: true };
    } catch {
      const recovered = tryParse(backup);
      return { save: recovered ?? engine.newAdventure(), state: "damaged", recovered, exists: true };
    }
  }

  /** Writes the main slot; `checkpoint` also refreshes the fallback slot (after puzzles, chapters and manual saves). */
  function write(storage: SaveStorage | null, save: AdventureSave, { checkpoint = false, now = new Date().toISOString() } = {}): WriteResult {
    if (!storage) return { ok: false, error: "Dieser Browser erlaubt kein lokales Speichern." };
    const text = engine.serializeAdventure(save, now);
    try {
      storage.setItem(main, text);
      if (checkpoint) storage.setItem(backupKey, text);
      return { ok: true, savedAt: now };
    } catch (error) {
      const full = error instanceof DOMException && (error.name === "QuotaExceededError" || error.code === 22);
      return { ok: false, error: full ? "Der lokale Speicher dieses Browsers ist voll. Der Fortschritt bleibt nur bis zum Schließen erhalten." : "Lokales Speichern ist gerade nicht möglich (z. B. privates Fenster oder gesperrte Websitedaten). Der Fortschritt bleibt nur bis zum Schließen erhalten." };
    }
  }

  /** Keeps an unreadable save under a separate key before it is replaced, so nothing is silently destroyed. */
  function setAsideDamaged(storage: SaveStorage | null) {
    if (!storage) return;
    try { const raw = storage.getItem(main); if (raw) storage.setItem(damaged, raw); } catch { /* best effort */ }
  }

  return { load, write, setAsideDamaged };
}
export type AdventureSlots = ReturnType<typeof adventureSlots>;

/** The save slots of "Die verlorenen Erinnerungen". */
const SLOTS = adventureSlots(ADVENTURE);
export const loadAdventure = SLOTS.load;
export const writeAdventure = SLOTS.write;
export const setAsideDamaged = SLOTS.setAsideDamaged;

export function browserStorage(): SaveStorage | null {
  // Accessing localStorage throws when site data is blocked; write failures are reported by the slots' write().
  try { const storage = window.localStorage; storage.getItem(ADVENTURE.story.keys.main); return storage; }
  catch { return null; }
}
