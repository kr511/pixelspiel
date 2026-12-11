// The shape of an adventure story. The engine (engine.ts → createAdventureEngine) knows no story:
// chapters, puzzles, hotspots, items, texts, world rules and save keys all come from one
// AdventureStory object. The game's story is „Jenseits der Zeit“ (game/beyond/content.ts).
//
// Chapter ids are plain strings here; a story narrows them for itself (see BeyondChapter in beyond/content.ts).
import type { Place, Point } from "../story.ts";
import type { Season } from "../day.ts";
import type { AdventureSave, After, Line, Outcome, PuzzleKind } from "./core.ts";
import type { FilmDef } from "./film.ts";

/* ---------------------------------------------------------------- Inhalte */

/** `minutes` is the planned share of a first playthrough. */
export type ChapterDef = { id: string; number: number; title: string; subtitle: string; intro: string; minutes: number };
export type FragmentDef = { id: string; chapter: string; title: string; date: string; symbol: string; text: string; bonus?: boolean };
export type Memento = { photo?: string; audio?: string; caption?: string };
/** Felice's own words: a chosen answer is remembered (flag `said-<id>`) and quoted in the ending. */
export type WordDef = { chapter: string; label: string; quote: string };
export type AdventureItem = { id: string; name: string; symbol: string; description: string; quest: boolean };
/** Item combination in the bag (order does not matter). */
export type Recipe = { items: [string, string]; result: string; puzzle?: string; text: string };
export type EvidenceDef = { id: string; chapter: string; title: string; text: string; source: string };
export type ConclusionDef = { id: string; chapter: string; from: [string, string]; title: string; text: string };

export type Requirement = { flags?: string[]; items?: string[]; evidence?: string[]; conclusions?: string[]; puzzles?: string[]; fragments?: string[] };
export type Reward = { flags?: string[]; fragments?: string[]; items?: string[]; consume?: string[]; evidence?: string[] };
export type PuzzleUI =
  | { type: "world" }
  | { type: "code"; length: number; label: string }
  | { type: "pattern"; size: number; start: boolean[] }
  | { type: "combination"; dials: { label: string; options: string[]; start: number }[] }
  | { type: "sequence"; length: number; cards: { id: string; label: string; detail?: string }[] }
  | { type: "questions"; submit?: string; questions: { id: string; question: string; options: { id: string; label: string }[] }[] }
  | { type: "truth"; statements: { id: string; text: string }[] }
  | { type: "switch"; lamps: string[]; switches: { label: string; toggles: number[] }[]; start: boolean[] }
  /** Listen and play back (Simon): the bells light up and sound; each round is longer. The answer is every round played back. */
  | { type: "melody"; bells: { id: string; label: string; color: string; note: number }[]; rounds: string[][] }
  /**
   * Cross a stream on stones that exist only in one time: `stones[row]` lists, per column, in which time a stone lies there
   * ("past", "future", "both" or null). The answer is the list of steps { time, column }, one per row.
   */
  | { type: "stream"; columns: string[]; stones: ("past" | "future" | "both" | null)[][]; times: { past: string; future: string } };
export type CheckResult = { ok: boolean; feedback: string };
export type PuzzleDef = {
  id: string; chapter: string; kind: PuzzleKind; title: string; place: Place; hotspot: string;
  prompt: string; clues: string[]; requires: Requirement; hints: [string, string, string];
  /** Failed attempts after which skipping is offered. */
  skipAfter: number; reward: Reward; solvedLines: Line[]; after?: After; ui: PuzzleUI;
  check: (answer: unknown) => CheckResult;
};
/** A main puzzle can have several stages (`parts`); it counts once all of them are solved. */
export type MainPuzzle = { number: number; chapter: string; title: string; genre: string; parts: string[]; minutes: number };

export type Hotspot = {
  id: string; place: Place; x: number; y: number; display?: Point; name: string; kind: "person" | "item"; art: string;
  visible: (save: AdventureSave) => boolean;
  interact: (save: AdventureSave) => Outcome;
  /** Items that can be used here (from the bag). */
  accepts?: Record<string, (save: AdventureSave) => Outcome>;
  /** A figure that changes with the story (Brumo before and after he wakes); otherwise `art`. */
  artFor?: (save: AdventureSave) => string;
  /** Shown frozen, ghostly, glowing, limping (a hurt companion) or asleep. */
  look?: (save: AdventureSave) => "frozen" | "ghost" | "glow" | "limp" | undefined;
  /** A companion: walks behind Felice in every place of the story (`place` is only where it starts); Game.tsx moves it. */
  follows?: boolean;
};
export type Task = { id: string; label: string; done: (save: AdventureSave) => boolean; place?: Place; target?: string };
export type SideQuest = { id: string; title: string; text: string; progress: (save: AdventureSave) => [number, number] };

/** One side of a letter, shown on paper. `hand` picks the writing: Henrik's slanted ink or a gold song sheet. */
export type LetterPage = { lines: string[]; signature?: string; hand: "henrik" | "song" };
/**
 * A letter Felice reads as a cutscene instead of dialogue lines. Under it she reacts with one of
 * `choices` (remembered like a dialogue answer); a choice with `turn` shows the back first.
 */
export type LetterDef = {
  title: string;
  front: LetterPage;
  back?: LetterPage;
  /** Label above the back side and the button that ends the reading (defaults: „Rückseite“, „Brief einstecken“). */
  backLabel?: string;
  doneLabel?: string;
  /** Felice's thought above her answers. */
  prompt?: string;
  choices: { label: string; id?: string; turn?: boolean; reply?: Line[] }[];
  /** Lines once the letter is put away. */
  then: Line[];
};

/* ------------------------------------------------------------ Welt-Regeln */

export type Objective = { chapter: string; title: string; text: string; place?: Place; target?: string };
export type ExitGate = { visible: boolean; open: boolean; reason?: string };
/**
 * `shadow`: a vignette closing in from the edges. `dark`: the whole room dimmed evenly (a room without light).
 * `weather: "storm"`: rain on the window, lightning and thunder (Game.tsx → StormLayer).
 */
export type Ambience = { season: Season; minute: number; winter: boolean; shadow: number; mood: "world" | "evening" | "love" | "shadow"; weather?: "storm"; dark?: number };
/** What the closing roll shows: „Deine Worte“, a letter or song, the credits and the last card. */
export type StoryEnding = {
  lastWords: string;
  /** `figures`: who is drawn above the letter (default Felice and Elias). */
  letter: { button: string; title: string; paragraphs: string[]; close: string; figures?: string[] };
  credits: { role: string; names: string }[];
  closing: string;
};

/* ------------------------------------------------------------ Geschichte */

export type AdventureStory = {
  id: string;
  /** Menus and the closing roll show it, e.g. "Jenseits der Zeit". */
  title: string;
  /** Line above the title, e.g. "BEYOND". */
  byline: string;
  /** Own save slots, so stories never touch each other's progress. */
  keys: { main: string; checkpoint: string; damaged: string };
  /** Places a save of this story may stand in; others are rejected on load. */
  places: Place[];
  /** Where a new game begins. */
  start: { chapter: string; place: Place };
  /** In story order; the last one is the epilogue after the ending. */
  chapters: ChapterDef[];
  /** The chapter after the ending: it has no tasks and is left out of the quest log. */
  epilogue: string;
  /** The chapter follows the story flags; it is never trusted from storage and therefore cannot drift. */
  chapterOf(save: AdventureSave): string;
  /** Opening lines of a new game, and what follows them (e.g. a cutscene). */
  intro: Line[];
  introAfter?: After;
  /** A film shown before the opening lines of a new game. */
  introFilm?: string;
  /** Filmed scenes (After.film). They change nothing in the save. */
  films?: Record<string, FilmDef>;
  /** Whether the opening has happened; until then, starting or continuing plays it again. Default: the save is still untouched. */
  introDone?(save: AdventureSave): boolean;
  /** Letters read as a cutscene (After.letter). */
  letters?: Record<string, LetterDef>;
  mainQuest: { title: string; text: string };
  fragments: FragmentDef[];
  bonusPages: FragmentDef[];
  /** Optional real photos and voice notes per fragment. */
  mementos: Record<string, Memento>;
  words: Record<string, WordDef>;
  items: Record<string, AdventureItem>;
  recipes: Recipe[];
  evidence: EvidenceDef[];
  conclusions: ConclusionDef[];
  puzzles: PuzzleDef[];
  mainPuzzles: MainPuzzle[];
  hotspots: Hotspot[];
  tasks: Record<string, Task[]>;
  sideQuests: SideQuest[];
  /** „Deine Worte“, the letter and the closing roll. */
  ending: StoryEnding;
  /** A story with several endings picks the closing roll by the save (default: `ending`). */
  endingFor?(save: AdventureSave): StoryEnding;
  /** Where Felice stands after the closing roll, and what she thinks there. */
  afterCredits: { place: Place; position: Point; lines: (save: AdventureSave) => Line[] };
  /** Decisions matter: skipping a dialogue with × stops at the next answer instead of jumping over it. */
  choicesRequired?: boolean;
  /** While true, the album and the fragments in the HUD look faded (memories slipping away). */
  faded?(save: AdventureSave): boolean;

  /* Story rules the engine asks for. Left out, the engine uses a neutral default. */
  /** Arriving somewhere (the save already stands in `place`): may set flags and say something. */
  arrive?(save: AdventureSave, place: Place): Outcome;
  /** Default: every exit is visible and open. */
  exitGate?(save: AdventureSave, from: Place, to: Place): ExitGate;
  /** Extra collisions on top of the world's (default: none). */
  walkBlocked?(save: AdventureSave, place: Place, x: number, y: number): boolean;
  ambience(save: AdventureSave, place: Place): Ambience;
  /** Replaces the objective the engine derived from the open task; undefined keeps it. */
  objective?(save: AdventureSave, derived: Objective, task: Task | undefined): Objective | undefined;
  /** End of a story cutscene that changes the story (e.g. "ending": which ending follows). */
  finishCutscene?(save: AdventureSave, name: NonNullable<After["cutscene"]>): Outcome;
  /** Story-specific repair after loading, after the engine re-applied the rewards. */
  repair?(save: AdventureSave): AdventureSave;
};
