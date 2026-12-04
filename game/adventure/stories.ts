// The adventures of the start menu. Every story keeps its own save slots, so the menu shows each one's
// state side by side: continue, start again or return after the ending. The chronicle is never touched.
import type { StartMode } from "../GameUI.tsx";
import { PLACES } from "../story.ts";
import { BEYOND } from "../beyond/engine.ts";
import { formatPlayTime, hasFlag, type AdventureSave } from "./core.ts";
import { ADVENTURE, type AdventureEngine } from "./engine.ts";
import { adventureSlots, browserStorage, type SaveStorage } from "./storage.ts";

/** Order in the start menu. */
export const STORIES: AdventureEngine[] = [ADVENTURE, BEYOND];

/** What the menu needs to know about one story's save. */
export type StoryStatus = { engine: AdventureEngine; save: AdventureSave; damaged: boolean; recovered: AdventureSave | null; savedAt: string | null };

/** Reads a story's save without switching to it (the menu entries of the story that is not running). */
export function peekStory(engine: AdventureEngine, storage: SaveStorage | null = browserStorage()): StoryStatus {
  const loaded = adventureSlots(engine).load(storage);
  return { engine, save: loaded.save, damaged: loaded.state === "damaged", recovered: loaded.recovered, savedAt: loaded.save.savedAt };
}

type MenuText = {
  /** Prefix of the entries' ids (data-mode), e.g. "adventure-continue". */
  prefix: string; group: string;
  fresh: string; freshDetail: string; resume: string; checkpoint: string;
  restart: string; restartDetail: string; again: string; againDetail: string; againConfirm: string;
  damagedConfirm: string; progressConfirm: (subtitle: string) => string;
  done: (save: AdventureSave) => string; doneDetail: (save: AdventureSave) => string;
};

const MENU: Record<string, MenuText> = {
  [ADVENTURE.story.id]: {
    prefix: "adventure", group: "Die verlorenen Erinnerungen",
    fresh: "Neues Spiel", freshDetail: "Die verlorenen Erinnerungen · Rette Elias · ca. 30 Minuten",
    resume: "Spiel fortsetzen", checkpoint: "Letzten Checkpoint fortsetzen",
    restart: "Neues Spiel", restartDetail: "Die verlorenen Erinnerungen · von vorn beginnen",
    again: "Neues Spiel", againDetail: "Das Abenteuer noch einmal von vorn erleben", againConfirm: "Noch einmal von vorn? Dein abgeschlossenes Abenteuer wird durch ein neues ersetzt.",
    damagedConfirm: "Ein neues Abenteuer beginnen? Der beschädigte Spielstand wird beiseitegelegt. Die Chronik „Unser Jahr“ bleibt unberührt.",
    progressConfirm: subtitle => `Wirklich neu beginnen? Dein Spielstand (${subtitle}) wird ersetzt. Die Chronik „Unser Jahr“ bleibt unberührt.`,
    done: () => "Zurück zu Elias", doneDetail: save => `Die verlorenen Erinnerungen · abgeschlossen ♥ · ${formatPlayTime(save.playSeconds)}`,
  },
  [BEYOND.story.id]: {
    prefix: "beyond", group: "Jenseits der Zeit",
    fresh: "Geschichte beginnen", freshDetail: "Um 02:17 fällt ein verletzter Zeitfuchs durch dein Fenster · 4 Kapitel · ca. 1 Stunde",
    resume: "Weiterspielen", checkpoint: "Vom letzten Checkpoint weiter",
    restart: "Von vorn beginnen", restartDetail: "Jenseits der Zeit · noch einmal um 02:17",
    again: "Von vorn beginnen", againDetail: "Die Reise mit Yuki noch einmal erleben – vielleicht mit dem anderen Ende",
    againConfirm: "Noch einmal von vorn? Deine abgeschlossene Reise wird durch eine neue ersetzt. Deine anderen Spielstände bleiben unberührt.",
    damagedConfirm: "Die Geschichte neu beginnen? Der beschädigte Spielstand wird beiseitegelegt. Deine anderen Spielstände bleiben unberührt.",
    progressConfirm: subtitle => `Wirklich neu beginnen? Dein Spielstand (${subtitle}) wird ersetzt. Deine anderen Spielstände bleiben unberührt.`,
    done: save => hasFlag(save, "ending-b") ? "Zurück zu Yuki" : "Zum neuen Stern",
    doneDetail: save => `Jenseits der Zeit · ${hasFlag(save, "ending-b") ? "Ende „Ein zweites Zuhause“" : "Ende „Das letzte Licht“"} · ${formatPlayTime(save.playSeconds)}`,
  },
};

const savedLabel = (iso: string | null) => iso ? ` · gespeichert ${new Date(iso).toLocaleDateString("de-DE")} ${new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}` : "";
/** A save counts as begun once anything happened in it. */
export const storyBegun = (save: AdventureSave) => !save.completedAt && (save.flags.length > 0 || save.evidence.length > 0);

/** A start-menu entry of a story: `fresh` starts it anew, otherwise the save continues. Game.tsx adds onSelect. */
export type StoryMode = Omit<StartMode, "onSelect"> & { fresh: boolean };

/** The start-menu entries of one story. Replacing an existing save always asks once. */
export function storyModes({ engine, save, damaged, recovered, savedAt }: StoryStatus): StoryMode[] {
  const text = MENU[engine.story.id];
  if (!text) return [];
  const id = (name: string) => `${text.prefix}-${name}`, group = text.group;
  if (damaged) return [
    ...(recovered ? [{ id: id("continue"), group, label: text.checkpoint, detail: `${engine.chapterDef(recovered).subtitle} · Spielzeit ${formatPlayTime(recovered.playSeconds)}`, primary: true, fresh: false }] : []),
    { id: id("new"), group, label: text.restart, detail: text.restartDetail, primary: !recovered, confirm: text.damagedConfirm, fresh: true },
  ];
  if (storyBegun(save)) return [
    { id: id("continue"), group, label: text.resume, detail: `${engine.chapterDef(save).subtitle} · ${PLACES[save.place].name}${savedLabel(savedAt)} · ${formatPlayTime(save.playSeconds)}`, primary: true, fresh: false },
    { id: id("new"), group, label: text.restart, detail: text.restartDetail, confirm: text.progressConfirm(engine.chapterDef(save).subtitle), fresh: true },
  ];
  if (save.completedAt) return [
    { id: id("epilog"), group, label: text.done(save), detail: text.doneDetail(save), primary: true, fresh: false },
    { id: id("new"), group, label: text.again, detail: text.againDetail, confirm: text.againConfirm, fresh: true },
  ];
  return [{ id: id("new"), group, label: text.fresh, detail: text.freshDetail, primary: true, fresh: true }];
}

/** The notice above the menu for every story whose save is damaged. */
export function storyNotices(statuses: StoryStatus[]): string[] {
  return statuses.filter(status => status.damaged).map(({ engine, recovered }) => `Der Spielstand von „${MENU[engine.story.id]?.group ?? engine.story.title}“ auf diesem Gerät ist beschädigt und kann nicht geladen werden. ${recovered ? `Der letzte Checkpoint (${engine.chapterDef(recovered).subtitle}) ist noch lesbar.` : "Es gibt keinen lesbaren Checkpoint."} Der beschädigte Stand wird nicht gelöscht, sondern beiseitegelegt.`);
}
