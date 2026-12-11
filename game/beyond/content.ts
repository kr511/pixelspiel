// „Jenseits der Zeit“ – die Geschichte aus BEYOND als dritter Modus des Pixelspiels.
//
// Grundlage ist die Story-Bibel von BEYOND (STORY.md im privaten Repo kr511/beyond): Kapitel 1 ist aus BEYOND
// übernommen (src/data/chapter1.ts, src/game/Chapter1Logic.ts), Kapitel 2–4 und die Enden folgen der Bibel.
// Lücken der Bibel sind hier geschlossen und in game/beyond/README.md aufgeschrieben, u. a.:
// - Die drei Zeitfragmente [PERSÖNLICH] sind Momente, die das Pixelspiel bereits als echt führt
//   (19.11.2025 in Radegast, der gemeinsame Schulweg, Weihnachten am 25.12.2025). Die Uhrzeiten sind nachgestellt.
// - Die drei Vertrauensentscheidungen und die Wahl am Ende stellt Yuki, solange sie offen sind (story.choicesRequired).
// - Lumi ist eine leuchtende Füchsin (eigenes Bild); die erstarrten Füchse teilen sich ein bereiftes Fuchsbild.
// - Das Archiv unter dem Brunnen leiht sich das Erinnerungsarchiv.
import type { Place } from "../story.ts";
import {
  addEvidence, addFlag, addFragment, applyReward, consumeItem, everHad, giveItem, hasEvidence, hasFlag, hasItem, line, markSolved, narrate, saidFlag, solved,
  type AdventureSave, type After, type Line, type Outcome,
} from "../adventure/core.ts";
import { BEYOND_FILMS } from "./films.ts";
import type { AdventureStory, Ambience, ChapterDef, ConclusionDef, EvidenceDef, ExitGate, FragmentDef, Hotspot, LetterDef, MainPuzzle, PuzzleDef, SideQuest, StoryEnding, Task, WordDef } from "../adventure/story-def.ts";

/* ------------------------------------------------------------- Sprecher */

const felice = (text: string, emotion: Line["emotion"] = "thoughtful", extra: Partial<Line> = {}) => line("Felice", text, emotion, { art: "felice", ...extra });
const yuki = (text: string, emotion: Line["emotion"] = "neutral", extra: Partial<Line> = {}) => line("Yuki", text, emotion, { art: "yuki", ...extra });
const elara = (text: string, emotion: Line["emotion"] = "happy") => line("Elara", text, emotion, { art: "elara" });
// Brumo has two figures: moss-covered and dark while he waits (`brumoAsleep`), then awake with a glowing core.
const brumo = (text: string, emotion: Line["emotion"] = "neutral") => line("Brumo", text, emotion, { art: "brumo-awake" });
const brumoAsleep = (text: string, emotion: Line["emotion"] = "neutral") => line("Brumo", text, emotion, { art: "brumo" });
const piko = (text: string, emotion: Line["emotion"] = "happy") => line("Piko", text, emotion, { art: "piko" });
const chronist = (text: string, emotion: Line["emotion"] = "neutral") => line("Der Chronist", text, emotion, { art: "chronist" });
const henrik = (text: string, emotion: Line["emotion"] = "neutral") => line("Henrik", text, emotion, { art: "henrik" });
const lumi = (text: string) => line("Lumi", text, "love", { art: "lumi" });
const villager = (name: string, art: string) => (text: string, emotion: Line["emotion"] = "neutral") => line(name, text, emotion, { art });
const lia = villager("Lia", "veyra-lia"), tobi = villager("Tobi", "veyra-tobi"), jonas = villager("Jonas", "veyra-jonas"), anselm = villager("Anselm", "veyra-anselm"), haendlerin = villager("Laternenhändlerin", "veyra-haendlerin");

const CONTROLS = narrate("Steuerung: Am Handy läufst du mit dem Joystick unten links und tippst auf den Aktionsknopf unten rechts. Am Computer: WASD oder Pfeiltasten und E. Gegenstände benutzt du über die Tasche – auch bei Yuki, der dir überallhin folgt.");

/* ------------------------------------------------------------- Kapitel */

export type BeyondChapter = "nacht" | "auralis" | "veyra" | "elyndra" | "heimkehr" | "epilog";
const ORDER: BeyondChapter[] = ["nacht", "auralis", "veyra", "elyndra", "heimkehr", "epilog"];
export const BEYOND_CHAPTERS: (ChapterDef & { id: BeyondChapter })[] = [
  { id: "nacht", number: 1, title: "Die Nacht, in der alles begann", subtitle: "Kapitel 1 · 02:17 Uhr", minutes: 15, intro: "Ein Kratzen um 02:17 Uhr. Unter deinem Bett versteckt sich etwas mit bernsteinfarbenen Augen." },
  { id: "auralis", number: 2, title: "Auralis", subtitle: "Kapitel 2 · Die zerbrochene Zeit", minutes: 25, intro: "Eine schwebende Insel, deren Uhren stottern. Eine Uhrmacherin, ein Golem und ein Versprechen, das ein ganzes Leben gedauert hat." },
  { id: "veyra", number: 3, title: "Veyra", subtitle: "Kapitel 3 · Die vergessene Stadt", minutes: 25, intro: "Ein Dorf, in dem niemand mehr weiß, wer er ist – und du vergisst plötzlich selbst etwas." },
  { id: "elyndra", number: 4, title: "Elyndra", subtitle: "Kapitel 4 · Der letzte Zeitanker", minutes: 25, intro: "Yukis Heimat ist eingefroren. Im Tempel wartet der Zeitanker – und eine Entscheidung." },
  { id: "heimkehr", number: 5, title: "02:18", subtitle: "Epilog · Felices Zimmer", minutes: 3, intro: "Die Zeit läuft wieder." },
  { id: "epilog", number: 6, title: "Zuhause", subtitle: "Abspann", minutes: 0, intro: "Die Geschichte ist erzählt." },
];
/** The chapter follows the story flags; it is never trusted from storage. */
export function beyondChapter(save: AdventureSave): BeyondChapter {
  if (save.completedAt) return "epilog";
  if (hasFlag(save, "ending-a") || hasFlag(save, "ending-b")) return "heimkehr";
  if (!hasFlag(save, "k1-done")) return "nacht";
  if (!hasFlag(save, "k2-done")) return "auralis";
  if (!hasFlag(save, "k3-done")) return "veyra";
  return "elyndra";
}
const inChapter = (save: AdventureSave, ...chapters: BeyondChapter[]) => chapters.includes(beyondChapter(save));
/** Chapters in story order (the epilogue last). */
export const BEYOND_ORDER = ORDER;

/* ---------------------------------------------- Felices Worte, Vertrauen */

export const BEYOND_WORDS: Record<string, WordDef> = {
  "w-believe": { chapter: "nacht", label: "„Ich glaube dir.“", quote: "Ich glaube dir." },
  "w-dream": { chapter: "nacht", label: "„Ich bin mir ziemlich sicher, dass ich träume.“", quote: "Ich bin mir ziemlich sicher, dass ich träume." },
  "w-promise": { chapter: "nacht", label: "„Versprochen. Ich lass dich nicht allein.“", quote: "Versprochen. Ich lass dich nicht allein." },
  "w-try": { chapter: "nacht", label: "„Ich weiß nicht, ob ich das kann. Aber ich versuche es.“", quote: "Ich weiß nicht, ob ich das kann. Aber ich versuche es." },
  "w-distant": { chapter: "nacht", label: "„Du findest den Weg bestimmt auch ohne mich.“", quote: "Du findest den Weg bestimmt auch ohne mich." },
  "w-go": { chapter: "nacht", label: "„Lass uns gehen.“", quote: "Lass uns gehen." },
  "w-paw": { chapter: "nacht", label: "„Halt meine Hand. Pfote. Was auch immer.“", quote: "Halt meine Hand. Pfote. Was auch immer." },
  "w-honest": { chapter: "auralis", label: "„Dann sagt man es ehrlich. Und bleibt trotzdem.“", quote: "Dann sagt man es ehrlich. Und bleibt trotzdem." },
  "w-together": { chapter: "auralis", label: "„Dann findet man einen anderen Weg. Zusammen.“", quote: "Dann findet man einen anderen Weg. Zusammen." },
  "w-letgo": { chapter: "auralis", label: "„Manchmal muss man loslassen.“", quote: "Manchmal muss man loslassen." },
  "w-stay": { chapter: "veyra", label: "„Ich hab dir was versprochen. Ich bleibe bis zum Ende.“", quote: "Ich hab dir was versprochen. Ich bleibe bis zum Ende." },
  "w-way": { chapter: "veyra", label: "„Es muss einen Weg geben, bei dem keiner verloren geht. Den suchen wir.“", quote: "Es muss einen Weg geben, bei dem keiner verloren geht." },
  "w-temple": { chapter: "veyra", label: "„Vielleicht hast du recht. Aber erst bringe ich dich noch bis zum Tempel.“", quote: "Erst bringe ich dich noch bis zum Tempel." },
  "w-hum": { chapter: "elyndra", label: "Die letzte Zeile mitsummen", quote: "… kommt die Sonne immer als Letzte nach Hause." },
  "w-wait": { chapter: "elyndra", label: "„Yuki – warte!“", quote: "Yuki – warte!" },
  "w-share": { chapter: "elyndra", label: "„Du musst das nicht allein tragen. Wir alle haben Erinnerungen.“", quote: "Du musst das nicht allein tragen. Wir alle haben Erinnerungen." },
};
const said = (id: string, reply?: Line[]) => ({ id, label: BEYOND_WORDS[id].label, ...(reply ? { reply } : {}) });
const spoke = (save: AdventureSave, id: string) => hasFlag(save, saidFlag(id));
/** The three decisions of trust: each has two trusting answers and one that keeps a distance. */
export const DECISIONS = [["w-promise", "w-try", "w-distant"], ["w-honest", "w-together", "w-letgo"], ["w-stay", "w-way", "w-temple"]] as const;
export const decided = (save: AdventureSave, index: number) => DECISIONS[index].some(id => spoke(save, id));
/** Trust 0–3: one point for every decision answered with one of its two trusting answers. */
export const trust = (save: AdventureSave) => DECISIONS.filter(options => options.slice(0, 2).some(id => spoke(save, id))).length;
const endingChosen = (save: AdventureSave) => hasFlag(save, "ending-a") || hasFlag(save, "ending-b");

/* -------------------------------------------------------- Zeitfragmente */

/**
 * Felices eigene Erinnerungen, die die Risse ihr genommen haben. Die Momente stammen aus dem, was das Pixelspiel
 * bereits als echt führt (Chronik „Unser Jahr“ und das frühere Abenteuer, das „Jenseits der Zeit“ am 05.12.2026 ersetzt hat);
 * die Uhrzeiten sind nachgestellt.
 * Die Stunde jedes Fragments braucht das Rätsel am Zeitanker.
 */
export const BEYOND_FRAGMENTS: FragmentDef[] = [
  { id: "tf-anfang", chapter: "auralis", title: "Ein Anfang", date: "19.11.2025 · halb vier · Radegast", symbol: "✦", text: "Ein kalter Novembernachmittag in Radegast. Elias kommt mit dem Fahrrad aus Zörbig und hält dir verlegen eine Tafel Schokolade hin. Du isst sie nicht – und trotzdem hilft dir schon, dass er da ist." },
  { id: "tf-moment", chapter: "veyra", title: "Ein Lieblingsmoment", date: "Herbst 2025 · halb acht · der Schulweg", symbol: "✿", text: "Haltestelle Radegast, der Bus nach Zörbig, der Markt, St. Mauritius, der Pausenhof. Ein ganz gewöhnlicher Schulweg – und zusammen fühlt er sich völlig anders an." },
  { id: "tf-zuhause", chapter: "elyndra", title: "Zuhause", date: "25.12.2025 · halb sieben · bei dir zu Hause", symbol: "♥", text: "Acht Menschen am Tisch, warmes Licht, ein Platz für Elias direkt neben dir. Und später der erste richtige Kuss. Zuhause ist kein Ort. Es sind die Menschen, zu denen du zurückwillst." },
];
export const BEYOND_BONUS: FragmentDef[] = [
  { id: "b-kekse", chapter: "epilog", bonus: true, title: "Butterkekse", date: "Nebenaufgabe", symbol: "◉", text: "Ein Keks in jeder Welt. Yuki behauptet, das sei die wichtigste Regel für Zeitreisen. Er hat sie gerade erfunden." },
  { id: "b-kiri", chapter: "epilog", bonus: true, title: "Die Füchse von Elyndra", date: "Nebenaufgabe · Leuchtwald", symbol: "❄", text: "Kiri, der Beeren klaut. Zwei Junge mitten im Spiel. Eine Mutter, die ihr Kleines zudeckt. Erstarrt – aber nicht vergessen." },
];

/* ----------------------------------------------------------- Gegenstände */

const item = (id: string, name: string, symbol: string, description: string, quest = true) => ({ id, name, symbol, description, quest });
export const BEYOND_ITEMS: AdventureStory["items"] = {
  kekse: item("kekse", "Butterkekse", "◉", "Mein geheimer Keksvorrat aus der Schublade. Yuki findet, dass das die wichtigste Erfindung meiner Welt ist."),
  taschentuch: item("taschentuch", "Omas Taschentuch", "▢", "Weich, sauber und mit einem kleinen Stickstern in der Ecke."),
  wasserglas: item("wasserglas", "Wasserglas", "◫", "Mein Wasserglas vom Nachttisch, halb voll."),
  "feuchtes-tuch": item("feuchtes-tuch", "Feuchtes Tuch", "≈", "Omas Taschentuch, nass und kalt. Gut, um eine Wunde zu säubern."),
  pflaster: item("pflaster", "Fuchs-Pflaster", "✚", "Ein Pflaster mit kleinen Füchsen drauf. Passt ja."),
  gluehbirne: item("gluehbirne", "Glühbirne", "☼", "Die Birne der Stehlampe. Yuki hat unter dem Bett darauf gelegen."),
  sanduhr: item("sanduhr", "Yukis Sanduhr", "⧗", "Die goldene Sanduhr von Yukis Halsband. Ihr Sand fließt nach oben. Halt sie an etwas, das „aus der Zeit gefallen“ aussieht: Sie dreht seine Zeit vor oder zurück."),
  "splitter-blume": item("splitter-blume", "Splitter: Die Blume", "◆", "Ein Mädchen mit Zahnrädern im Haar schenkt einem Golem eine Blume."),
  "splitter-abschied": item("splitter-abschied", "Splitter: Der Abschied", "◆", "Dasselbe Mädchen, älter, winkt von der Brücke: „Ich komme zurück!“"),
  "splitter-warten": item("splitter-warten", "Splitter: Das Warten", "◆", "Ein Golem allein auf einer Brücke. Schnee auf den Schultern, Jahr um Jahr."),
  zeitkristall: item("zeitkristall", "Zeitkristall", "◇", "Ein Stern, der in meinen Händen zu Kristall geworden ist. Der Schlüssel nach Elyndra – und für die Mitte des Zeitankers."),
  taschenuhr: item("taschenuhr", "Elaras Taschenuhr", "◷", "„Sie geht immer richtig. Auch wenn alles andere falsch geht.“"),
  murmel: item("murmel", "Glasmurmel", "●", "Eine Murmel mit einem kleinen Stern darin. Von Tobi, für einen Keks."),
  sternenstaub: item("sternenstaub", "Glas mit Sternenstaub", "✧", "Von der Laternenhändlerin. Es glitzert, als hätte jemand den Nachthimmel abgefüllt."),
  sternbrot: item("sternbrot", "Sternbrot", "◓", "Das erste Sternbrot seit Jahren, noch warm. Lia hat es gebacken."),
  karte: item("karte", "Pikos Karte", "▧", "Die Karte, die Piko nicht verkauft. Sie zeigt den Weg unter den Brunnen: „Er öffnet sich nur für ein Lied.“"),
};
const RECIPES: AdventureStory["recipes"] = [
  { items: ["taschentuch", "wasserglas"], result: "feuchtes-tuch", text: "Ein paar Tropfen Wasser auf Omas Taschentuch. Kalt, aber sauber." },
];
const SHARDS = ["splitter-blume", "splitter-abschied", "splitter-warten"];

/* ------------------------------------------------------------- Hinweise */

const evidenceDef = (id: string, chapter: BeyondChapter, title: string, source: string, text: string): EvidenceDef => ({ id, chapter, title, source, text });
export const BEYOND_EVIDENCE: EvidenceDef[] = [
  evidenceDef("ev-spuren", "nacht", "Leuchtende Pfotenabdrücke", "Fußboden · dein Zimmer", "Sie führen vom Fenster zum Bett und schimmern wie Sternenlicht."),
  evidenceDef("ev-wecker", "nacht", "Die stehende Uhr", "Nachttisch", "Der Wecker zeigt seit dem Kratzen ununterbrochen 02:17. Opa hat immer gesagt, in diesem Haus bleibt nachts manchmal die Zeit stehen."),
  evidenceDef("ev-initialen", "nacht", "Initialen im Fensterrahmen", "Fenster", "Alte, eingeritzte Buchstaben im Rahmen: „H. 1926“. Die waren schon immer da."),
  evidenceDef("ev-lampen", "nacht", "Drei Lampen", "Dein Zimmer", "Die Nachttischlampe steht so nah an der Wand, dass sie nur ganz links etwas erreicht. Der Arm der Schminktischlampe dreht sich nicht weit nach rechts. Nur die Stehlampe reicht bis ganz nach rechts."),
  evidenceDef("ev-zeichen", "nacht", "Das Wandzeichen", "Wand über dem Schminktisch", "Ein Kreis mit drei Zeichen: Stern, Mond und Sonne. Eine Reihenfolge ist nicht zu erkennen."),
  evidenceDef("ev-sternbuch", "nacht", "Das Sternbuch", "Bücherregal", "„Der Abendstern erscheint stets, bevor der Mond aufgeht.“ Mit acht Jahren unterstrichen."),
  evidenceDef("ev-lied", "nacht", "Yukis Erinnerung", "Yuki", "„… und wenn die Nacht vorbei ist, kommt die Sonne immer als Letzte nach Hause.“ Das Ende eines Wiegenlieds."),
  evidenceDef("ev-notiz", "auralis", "Elaras Notiz", "Werkstatt", "„Von groß zu klein wird es schnell. Von klein zu groß wird es stark. Mein Sternzeiger ist schwer: Die zweite Achse will das Doppelte des Antriebs, die dritte das Dreifache.“ Der Antrieb hat 8 Zähne."),
  evidenceDef("ev-sternkarte", "auralis", "Das Sternbild des Fuchses", "Astronomische Uhr", "Ein eingerollter, schlafender Fuchs aus sieben Sternen, die im Takt der Sanduhr pulsieren. Der hellste ist das Auge; von dort über Kopf und Ohr den Rücken entlang bis zur Schwanzspitze, dann zur Pfote und zuletzt zur Schnauze."),
  evidenceDef("ev-inschrift", "auralis", "Die Inschrift am Pfeiler", "Brumos Brücke", "„E + B“ – und darunter, in Mädchenschrift: „Wer wartet, ist nie allein.“"),
  evidenceDef("ev-lied-herz", "auralis", "Eine Zeile mehr", "Yuki, im Schlaf", "„… das Herz hält die Zeit …“ – Yuki hat es im Schlaf gesummt."),
  evidenceDef("ev-namensschild", "veyra", "Ein mehliges Namensschild", "Bäckerei", "Auf dem Schild über den Broten steht noch „…ia“. Der Rest ist mit Mehl verwischt."),
  evidenceDef("ev-brief-tobi", "veyra", "Ein Brief im Brunnenrand", "Dorfbrunnen", "„Für Papa – von Tobi.“ Gefaltet, ein bisschen verwischt, nie abgeholt."),
  evidenceDef("ev-kreide", "veyra", "Ein Kreidebild", "Hauswand", "Ein Kind auf den Schultern eines Mannes mit Laternenstange. Daneben: „Tobi + Papa Jonas“."),
  evidenceDef("ev-haken", "veyra", "Ein Lampenhaken", "Haus des alten Mannes", "In den Haken ist eingeritzt: „Anselm & Mira“. Der Kater auf der Mauer trägt ein Halsband: „Miras Kater“."),
  evidenceDef("ev-taschenuhr", "veyra", "Elaras Taschenuhr bleibt stehen", "Das Archiv", "Die Uhr, die immer richtig geht, steht hier unten still. Auf 02:17."),
  evidenceDef("ev-zettel", "veyra", "Ein Zettel des Chronisten", "Das Archiv", "„Veyra – genommen in der Nacht des Risses.“"),
  evidenceDef("ev-henrik", "veyra", "Henriks Buch", "Das Archiv", "„02:17 – Henrik, 1926.“ Ein Junge, ein Fenster, eine Zeitfüchsin namens Lumi und ein Versprechen zu bleiben."),
  evidenceDef("ev-reim", "elyndra", "Ein Kinderreim im Stein", "Leuchtwald", "„Stern oben, Mond links, Herz in der Mitte, Sonne unten rechts.“ Ein Spiel der Fuchskinder."),
  evidenceDef("ev-wiegenlied", "elyndra", "Das ganze Wiegenlied", "Yuki", "Stern, Mond, Herz, Sonne – jede Zeile nennt ein Zeichen, in dieser Reihenfolge."),
];
export const BEYOND_CONCLUSIONS: ConclusionDef[] = [
  { id: "c-henrik", chapter: "veyra", from: ["ev-initialen", "ev-henrik"], title: "H. 1926", text: "Die Buchstaben in meinem Fensterrahmen hat Henrik geritzt. Der Chronist hat in meinem Zimmer gewohnt – vor fast hundert Jahren." },
];
const evidence = (save: AdventureSave, id: string, ...lines: Line[]): Outcome => {
  const known = hasEvidence(save, id);
  const def = BEYOND_EVIDENCE.find(entry => entry.id === id)!;
  return { save: addEvidence(save, id), lines: known ? lines : [...lines, narrate(`Neuer Hinweis in der Akte: „${def.title}“.`)] };
};

/* ---------------------------------------------------------------- Rätsel */

const asStrings = (answer: unknown) => Array.isArray(answer) ? answer.map(value => String(value)) : [];
const asBools = (answer: unknown) => Array.isArray(answer) ? answer.map(value => value === true) : [];
const sameOrder = (answer: unknown, expected: string[]) => { const order = asStrings(answer); return order.length === expected.length && order.every((id, index) => id === expected[index]); };
const firstWrong = (answer: unknown, expected: string[]) => asStrings(answer).findIndex((id, index) => id !== expected[index]);
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const SYMBOLS = ["★ Stern", "☾ Mond", "♥ Herz", "☀ Sonne"];
const LAMP_SPOTS = [{ id: "s1", label: "ganz links" }, { id: "s2", label: "links der Mitte" }, { id: "s3", label: "rechts der Mitte" }, { id: "s4", label: "ganz rechts" }];
const BELLS = [
  { id: "rot", label: "Rot", color: "#d9584a", note: 523.25 }, { id: "orange", label: "Orange", color: "#e89a3c", note: 587.33 },
  { id: "gelb", label: "Gelb", color: "#e9cf4a", note: 659.25 }, { id: "gruen", label: "Grün", color: "#6fb35a", note: 783.99 }, { id: "blau", label: "Blau", color: "#5a8fd6", note: 880 },
];
/** Round three is the melody of Yuki's lullaby (E D C D E E – „Schlaf ein, kleiner Fuchs …“). */
export const WELL_ROUNDS = [["rot", "gelb", "blau"], ["orange", "gruen", "rot", "blau"], ["gelb", "orange", "rot", "orange", "gelb", "gelb"]];
/** The frozen stream: per row (near bank first) and column, in which time a stone lies there. */
export const STREAM_STONES: ("past" | "future" | "both" | null)[][] = [
  ["both", null, "future"], ["past", "future", "past"], ["future", "both", null], ["future", null, "past"], [null, "past", "future"],
];
/** A crossing is valid if every stone exists when Felice steps on it, and she only switches time standing on a stone that is there in both times. */
export function validCrossing(answer: unknown) {
  const steps = Array.isArray(answer) ? answer as { time?: string; column?: number }[] : [];
  if (steps.length !== STREAM_STONES.length) return false;
  return steps.every((step, row) => {
    const stone = STREAM_STONES[row][step?.column ?? -1];
    if (!(stone === "both" || stone === step?.time)) return false;
    const next = steps[row + 1];
    return !next || next.time === step.time || stone === "both";
  });
}
const MUSHROOMS = [false, true, false, true, true, false, false, false, true];

const puzzle = (def: Omit<PuzzleDef, "skipAfter" | "clues"> & { skipAfter?: number; clues?: string[] }): PuzzleDef => ({ skipAfter: 4, clues: [], ...def });
export const BEYOND_PUZZLES: PuzzleDef[] = [
  /* ---- Kapitel 1 ---- */
  puzzle({
    id: "j-licht", chapter: "nacht", kind: "deduction", title: "Die Lichtzeichen", place: "bedroom", hotspot: "j-sigil",
    prompt: "Der Sternstaub an der Wand wird nur sichtbar, wenn jede Lampe die richtige Stelle trifft. Drei Stellen glitzern: ganz links, links der Mitte und ganz rechts.",
    clues: ["Jede Lampe erreicht nur bestimmte Stellen der Wand. Deine Akte weiß, welche."], requires: { flags: ["dust-known", "light-on", "desk-lamp-on", "floor-lamp-fixed"] },
    hints: ["Jede Lampe erreicht nur bestimmte Stellen der Wand. Lies in der Akte nach, was du über die drei Lampen weißt.", "Nur die Stehlampe reicht ganz nach rechts. Die Nachttischlampe erreicht nur ganz links etwas.", "Nachttischlampe → ganz links, Schminktischlampe → links der Mitte, Stehlampe → ganz rechts."],
    reward: { flags: ["sigil-solved", "collar-known"], evidence: ["ev-zeichen"] },
    solvedLines: [narrate("Im Licht der drei Lampen leuchtet der Sternstaub auf. Ein Kreis erscheint – darin ein Stern, ein Mond und eine Sonne."), felice("Wow …", "surprised"), yuki("Das sind die Zeichen meiner Sanduhr! Die am Halsband. Wenn sie in der richtigen Reihenfolge stehen, öffnet sie einen Weg.", "happy"), felice("Und welche Reihenfolge ist die richtige?"), yuki("… Ich hab da beim Fallen vielleicht ein paar Erinnerungen verloren. Frag mich gleich noch mal, ich denk nach.", "sad")],
    ui: { type: "questions", submit: "Lampen ausrichten", questions: [
      { id: "nacht", question: "Die Nachttischlampe leuchtet auf …", options: LAMP_SPOTS },
      { id: "schmink", question: "Die Lampe am Schminktisch leuchtet auf …", options: LAMP_SPOTS },
      { id: "steh", question: "Die Stehlampe leuchtet auf …", options: LAMP_SPOTS },
    ] },
    check(answer) {
      const value = answer && typeof answer === "object" ? answer as Record<string, string> : {};
      if (!value.nacht || !value.schmink || !value.steh) return { ok: false, feedback: "Richte zuerst alle drei Lampen aus." };
      if (value.nacht === "s1" && value.schmink === "s2" && value.steh === "s4") return { ok: true, feedback: "Alle drei Stellen leuchten." };
      if (Object.values(value).includes("s3")) return { ok: false, feedback: "Rechts der Mitte glitzert nichts. Dort verschwindet das Licht einfach." };
      return { ok: false, feedback: "Das Glitzern flackert auf und erlischt wieder. Nicht jede Lampe erreicht jede Stelle." };
    },
  }),
  puzzle({
    id: "j-halsband", chapter: "nacht", kind: "combination", title: "Das Halsband", place: "bedroom", hotspot: "j-yuki",
    prompt: "Die kleine goldene Sanduhr an Yukis Halsband hat drei leere Fassungen. Die Zeichen von der Wand müssen in der richtigen Reihenfolge hinein.",
    clues: ["Das Sternbuch im Regal und Yukis Erinnerung verraten die Reihenfolge."], requires: { evidence: ["ev-zeichen"] },
    hints: ["Das Wandzeichen verrät, welche drei Symbole gebraucht werden: Stern, Mond und Sonne.", "Das Sternbuch sagt: Der Stern erscheint vor dem Mond. Yuki erinnert sich: Die Sonne kommt zuletzt.", "Von links nach rechts: Stern – Mond – Sonne."],
    reward: { flags: ["collar-solved"] },
    solvedLines: [narrate("Die winzige Sanduhr beginnt zu glühen. Der Sand darin fließt – nach oben."), yuki("Es funktioniert … es funktioniert wirklich!", "happy"), narrate("Ein Lichtstrahl schießt aus der Sanduhr direkt in den Spiegel. Das Glas beginnt zu wogen wie Wasser."), felice("Mein Spiegel. Mein Spiegel ist ein Portal. Natürlich ist er das.", "surprised"), narrate("Dann wird Yuki still. Er sieht zu dir hoch, als wollte er dich etwas fragen.")],
    ui: { type: "combination", dials: [0, 1, 2].map(index => ({ label: `Fassung ${index + 1}`, options: ["★ Stern", "☾ Mond", "☀ Sonne"], start: [2, 0, 1][index] })) },
    check(answer) {
      const right = ["★ Stern", "☾ Mond", "☀ Sonne"].filter((symbol, index) => asStrings(answer)[index] === symbol).length;
      return right === 3 ? { ok: true, feedback: "Die Sanduhr klickt." } : { ok: false, feedback: `${right} von 3 Zeichen sitzen richtig.` };
    },
  }),
  /* ---- Kapitel 2 ---- */
  puzzle({
    id: "j-zahnrad", chapter: "auralis", kind: "sequence", title: "Das Zahnradwerk", place: "auralis-workshop", hotspot: "j-astro",
    prompt: "Elaras astronomische Uhr steht still. Drei leere Achsen, links der Antrieb, rechts der schwere Sternzeiger. Setz drei Zahnräder vom Antrieb zum Zeiger.",
    clues: ["Elaras Notiz hängt an der Wand über der Werkbank."], requires: { flags: ["elara-told", "gear-fixed"], evidence: ["ev-notiz"] },
    hints: ["Lies Elaras Notiz an der Wand: Der Zeiger braucht Kraft, also von klein zu groß.", "Der Antrieb hat 8 Zähne. Die zweite Achse will das Doppelte, die dritte das Dreifache. Das gesprungene Rad greift nie.", "8 – 16 (repariert) – 24."],
    reward: { flags: ["clock-running"], evidence: ["ev-sternkarte"] },
    solvedLines: [narrate("Die Uhr erwacht. Alle hundert Uhren in der Werkstatt schlagen gleichzeitig."), elara("Oh. Oh, das ist … nur Staub. Im Auge. Lauter Staub.", "sad"), narrate("Auf ein Blatt unter der Uhr fällt ein Bild aus Licht: ein eingerollter, schlafender Fuchs aus sieben Sternen."), elara("Das Sternbild des Fuchses! Man sieht es nur von Brumos Brücke aus. Und die ist kaputt."), narrate("Neuer Hinweis in der Akte: „Das Sternbild des Fuchses“.")],
    ui: { type: "sequence", length: 3, cards: [
      { id: "z24", label: "24 Zähne", detail: "groß und schwer" }, { id: "z8", label: "8 Zähne", detail: "klein und flink" }, { id: "zx", label: "Gesprungenes Rad", detail: "ein Riss quer durch" },
      { id: "z16", label: "16 Zähne", detail: "repariert" }, { id: "z12", label: "12 Zähne", detail: "glänzt neu" },
    ] },
    check(answer) {
      const order = asStrings(answer);
      if (order.length !== 3) return { ok: false, feedback: "Drei Achsen, drei Räder." };
      if (order.includes("zx")) return { ok: false, feedback: "Das gesprungene Rad greift nicht. Es klackert nur." };
      if (sameOrder(order, ["z8", "z16", "z24"])) return { ok: true, feedback: "Die Räder greifen ineinander." };
      if (order.includes("z12")) return { ok: false, feedback: "Das 12er-Rad dreht sich mit – aber die zweite Achse will das Doppelte des Antriebs." };
      return { ok: false, feedback: "Die Räder drehen sich, aber der Sternzeiger ist zu schwer. Von klein zu groß wird es stark." };
    },
  }),
  puzzle({
    id: "j-kern", chapter: "auralis", kind: "sequence", title: "Brumos Erinnerungskern", place: "auralis-bridge", hotspot: "j-brumo",
    prompt: "Der Kristall in Brumos Brust ist gesprungen. Die drei Splitter zeigen Bilder aus einem Leben. Setz sie in der Reihenfolge ein, in der es geschah.",
    clues: ["Jeder Splitter zeigt einen Moment."], requires: { items: SHARDS },
    hints: ["Drei Dinge auf der Insel sahen „aus der Zeit gefallen“ aus. Mit der Sanduhr hast du ihre Splitter gefunden.", "Die Splitter zeigen ein Leben: Was kam zuerst, was kam danach, was blieb?", "Blume – Abschied – Warten."],
    reward: { consume: SHARDS, flags: ["brumo-awake"] },
    solvedLines: [narrate("Der Kern leuchtet. Brumo richtet sich auf, Moos rieselt von seinen Schultern."), brumo("Die Kleine … mit den Zahnrädern im Haar. Sie hat versprochen … wiederzukommen."), brumo("Ich warte. Sie kommt … bestimmt bald."), yuki("Felice … ich glaube, ich weiß, wer die Kleine ist.", "surprised")],
    ui: { type: "sequence", length: 3, cards: [
      { id: "warten", label: "Das Warten", detail: "Ein Golem allein, Schnee auf den Schultern" }, { id: "blume", label: "Die Blume", detail: "Ein Mädchen schenkt einem Golem eine Blume" }, { id: "abschied", label: "Der Abschied", detail: "„Ich komme zurück!“" },
    ] },
    check: answer => sameOrder(answer, ["blume", "abschied", "warten"]) ? { ok: true, feedback: "Der Kern fügt sich zusammen." } : { ok: false, feedback: firstWrong(answer, ["blume", "abschied", "warten"]) === 0 ? "So hat es nicht angefangen." : "Der Kern flackert. Die Zeit läuft hier in eine andere Richtung." },
  }),
  puzzle({
    id: "j-bruecke", chapter: "auralis", kind: "sequence", title: "Die schwebende Brücke", place: "auralis-bridge", hotspot: "j-stones",
    prompt: "Brumo kann die fünf schwebenden Brückensteine heranziehen – aber nur in der richtigen Reihenfolge, sonst stoßen sie sich ab. Auf jedem Stein steht ein Wort.",
    clues: ["Die Steine ergeben einen Satz."], requires: { flags: ["reunion"], evidence: ["ev-inschrift"] },
    hints: ["Die Steine ergeben einen Satz. Ihr habt ihn schon einmal gesehen.", "Er stand am Brückenpfeiler, unter „E + B“.", "Wer – wartet – ist – nie – allein."],
    reward: { flags: ["bridge-built"] },
    solvedLines: [narrate("Ein Stein nach dem anderen dockt mit einem tiefen Klang an. Brumo brummt zufrieden. Die Brücke ist wieder ganz."), narrate("Auf einer fernen Felsinsel steht eine Gestalt in Kapuze, umkreist von schwebenden Uhrzeigern. Sie schreibt etwas in ein Buch. Dann ist sie weg."), elara("Der Chronist. Er schreibt auf, was verloren geht. Wo er auftaucht, ist etwas kaputt.", "thoughtful"), narrate("Über Auralis wird es Nacht.")],
    ui: { type: "sequence", length: 5, cards: [{ id: "allein", label: "allein" }, { id: "wer", label: "Wer" }, { id: "nie", label: "nie" }, { id: "wartet", label: "wartet" }, { id: "ist", label: "ist" }] },
    check: answer => sameOrder(answer, ["wer", "wartet", "ist", "nie", "allein"]) ? { ok: true, feedback: "Die Steine docken an." } : { ok: false, feedback: `Ein Stein schwebt freundlich zurück. ${Math.max(0, firstWrong(answer, ["wer", "wartet", "ist", "nie", "allein"]))} Wörter halten.` },
  }),
  puzzle({
    id: "j-sternbild", chapter: "auralis", kind: "sequence", title: "Das Sternbild des Fuchses", place: "auralis-bridge", hotspot: "j-sky",
    prompt: "Über und unter der Brücke nur Sterne. Verbinde die sieben Sterne des schlafenden Fuchses in der Reihenfolge seiner Linie.",
    clues: ["Nur sieben Sterne pulsieren im Takt von Yukis Sanduhr."], requires: { flags: ["bridge-built"], evidence: ["ev-sternkarte"] },
    hints: ["Schau auf Elaras Sternkarte in der Akte.", "Nur sieben Sterne pulsieren mit der Sanduhr. Fang beim hellsten an: dem Auge.", "Auge – Kopf – Ohr – Rücken – Schwanzspitze – Pfote – Schnauze."],
    reward: { items: ["zeitkristall"], flags: ["crystal"] },
    solvedLines: [narrate("Die sieben Sterne verbinden sich zu einem eingerollten Fuchs. Einer löst sich, fällt langsam herab – und wird in deinen Händen zu Kristall."), felice("Ein Zeitkristall. Aus einem Stern.", "surprised"), narrate("Yuki legt sich neben dich auf die Brücke. Er will etwas fragen, das sieht man.")],
    ui: { type: "sequence", length: 7, cards: [
      { id: "ruecken", label: "Rücken", detail: "pulsiert" }, { id: "krone", label: "Ein heller Wanderstern", detail: "leuchtet ruhig" }, { id: "auge", label: "Auge", detail: "pulsiert, der hellste" },
      { id: "pfote", label: "Pfote", detail: "pulsiert" }, { id: "rot", label: "Ein rötlicher Stern", detail: "leuchtet ruhig" }, { id: "kopf", label: "Kopf", detail: "pulsiert" },
      { id: "schnauze", label: "Schnauze", detail: "pulsiert" }, { id: "ohr", label: "Ohr", detail: "pulsiert" }, { id: "fern", label: "Ein ferner Nebel", detail: "leuchtet ruhig" }, { id: "schwanz", label: "Schwanzspitze", detail: "pulsiert" },
    ] },
    check(answer) {
      const expected = ["auge", "kopf", "ohr", "ruecken", "schwanz", "pfote", "schnauze"];
      if (sameOrder(answer, expected)) return { ok: true, feedback: "Der Fuchs am Himmel ist vollständig." };
      if (asStrings(answer).some(id => ["krone", "rot", "fern"].includes(id))) return { ok: false, feedback: "Einer deiner Sterne pulsiert nicht mit der Sanduhr." };
      return { ok: false, feedback: "Die Linie verknotet sich. Folge dem Fuchs vom Auge aus." };
    },
  }),
  /* ---- Kapitel 3 ---- */
  puzzle({
    id: "j-namen", chapter: "veyra", kind: "deduction", title: "Wer bin ich?", place: "veyra", hotspot: "j-well",
    prompt: "Vier Menschen am Brunnen haben ihre Namen vergessen. Auf dem Platz liegen Spuren ihres Lebens. Gib jedem seinen Namen zurück.",
    clues: ["Jeder Gegenstand auf dem Platz gehört zu jemandem."], requires: { evidence: ["ev-namensschild", "ev-brief-tobi", "ev-kreide", "ev-haken"] },
    hints: ["Jeder Gegenstand auf dem Platz gehört zu jemandem. Alles steht in deiner Akte.", "Der Brief am Brunnen verbindet zwei Menschen, das Kreidebild verrät den Namen des Vaters.", "Bäckerin: Lia · Kind: Tobi · Lampenanzünder: Jonas · alter Mann: Anselm."],
    reward: { flags: ["names-back"] },
    solvedLines: [narrate("Ein Name nach dem anderen. Jonas sieht Tobi an. Er erkennt ihn nicht ganz – aber er hebt ihn hoch, weil es sich richtig anfühlt."), anselm("Mira … hatte eine Katze. Ich glaube, das war ihre.", "sad"), narrate("Oben in der Marktgasse gehen die Lichterketten an, eine nach der anderen.")],
    ui: { type: "questions", submit: "Namen zurückgeben", questions: ([["baeckerin", "Die Bäckerin heißt …"], ["kind", "Das Kind am Brunnen heißt …"], ["lampe", "Der Lampenanzünder heißt …"], ["alt", "Der alte Mann mit dem Kater heißt …"]] as const).map(([id, question]) => ({ id, question, options: ["Lia", "Tobi", "Jonas", "Anselm", "Mira"].map(name => ({ id: name.toLowerCase(), label: name })) })) },
    check(answer) {
      const value = answer && typeof answer === "object" ? answer as Record<string, string> : {};
      const expected: Record<string, string> = { baeckerin: "lia", kind: "tobi", lampe: "jonas", alt: "anselm" };
      if (Object.keys(expected).some(key => !value[key])) return { ok: false, feedback: "Gib allen vieren einen Namen." };
      if (value.alt === "mira") return { ok: false, feedback: "Der alte Mann schüttelt den Kopf: „Mira … nein. Das ist nicht mein Name. Aber er tut weh, als wäre er wichtig.“" };
      const right = Object.entries(expected).filter(([key, name]) => value[key] === name).length;
      return right === 4 ? { ok: true, feedback: "Vier Namen, vier Menschen." } : { ok: false, feedback: `${right} von 4 Namen passen. Die anderen sehen dich ratlos an.` };
    },
  }),
  puzzle({
    id: "j-tausch", chapter: "veyra", kind: "sequence", title: "Pikos Tauschkette", place: "veyra-market", hotspot: "j-piko-market",
    prompt: "Piko gibt die Karte nur gegen „etwas, das niemand verkaufen würde“. Jeder auf dem Markt vermisst etwas.",
    requires: { flags: ["names-back", "piko-market-met"] },
    hints: ["Jeder am Markt vermisst etwas. Fang mit dem an, was du von zu Hause dabeihast.", "Tobi hatte seit „immer“ nichts Süßes. Die Laternenhändlerin sucht ein Herz für ihre Laterne. Lia weiß ihr Rezept nicht mehr.", "Keks → Tobi, Murmel → Laternenhändlerin, Sternenstaub → Lia, Sternbrot → Piko."],
    reward: { items: ["karte"], consume: ["sternbrot"], flags: ["map"] },
    solvedLines: [], ui: { type: "world" },
    check: () => ({ ok: false, feedback: "Das löst sich auf dem Markt, nicht hier." }),
  }),
  puzzle({
    id: "j-brunnen", chapter: "veyra", kind: "melody", title: "Der Brunnen der Erinnerungen", place: "veyra", hotspot: "j-well",
    prompt: "Laut Pikos Karte öffnet sich der Brunnen nur für ein Lied. Fünf Glocken hängen am Rand. Hör, was der Brunnen vorspielt, und spiel es nach.",
    clues: ["Die Glocken leuchten beim Spielen. Du kannst dir jede Melodie so oft anhören, wie du willst."], requires: { items: ["karte"], flags: ["names-back"] },
    hints: ["Hör genau hin – und schau auf die Farben.", "Die letzte Melodie kennst du von Yuki: das Wiegenlied.", "Rot, Gelb, Blau · Orange, Grün, Rot, Blau · Gelb, Orange, Rot, Orange, Gelb, Gelb."],
    reward: { flags: ["well-open"] },
    solvedLines: [narrate("Die letzte Melodie verklingt. Yuki hat die Ohren aufgestellt – und singt zum ersten Mal laut:"), yuki("„Der Mond hält die Wacht und zählt jede Stund', das Herz hält die Zeit …“", "sad"), yuki("Woher kennt ein Brunnen in Veyra das Lied meiner Mama?", "surprised"), narrate("Mit einem Seufzen gibt der Brunnen eine Wendeltreppe frei. Sie führt hinab ins Dunkle.")],
    ui: { type: "melody", bells: BELLS, rounds: WELL_ROUNDS },
    check(answer) {
      const rounds = Array.isArray(answer) ? answer as string[][] : [];
      if (rounds.length === WELL_ROUNDS.length && rounds.every((round, index) => sameOrder(round, WELL_ROUNDS[index]))) return { ok: true, feedback: "Der Brunnen singt mit." };
      return { ok: false, feedback: "Die Glocke klingt schief. Das Wasser wird still – hör noch einmal hin." };
    },
  }),
  puzzle({
    id: "j-archiv", chapter: "veyra", kind: "code", title: "Das Buch von Veyra", place: "veyra-archive", hotspot: "j-desk",
    prompt: "Die Bücher sind nach dem Moment geordnet, in dem ihre Erinnerungen genommen wurden. Das Pult will eine Uhrzeit.",
    clues: ["Vier Ziffern: Stunde und Minute."], requires: { evidence: ["ev-zettel", "ev-taschenuhr"] },
    hints: ["Wann ist der Riss passiert? Du kennst diese Uhrzeit.", "Schau auf Elaras Taschenuhr. Hier unten ist sie stehen geblieben.", "02:17."],
    reward: { flags: ["archive-open"] },
    solvedLines: [narrate("Ein Regal schwingt auf. Ein dickes Buch leuchtet: „Veyra“."), narrate("Daneben steht ein schmales, abgegriffenes Buch. Auf dem Rücken: „02:17 – Felice“. Es ist schon halb voll."), felice("Das … bin ich.", "surprised"), narrate("Irgendwo zwischen den Regalen kratzt eine Feder. Dann schwirren Uhrzeiger auf.")],
    ui: { type: "code", length: 4, label: "Uhrzeit · hh mm" },
    check(answer) {
      const code = asStrings(answer).join("");
      if (code === "0217") return { ok: true, feedback: "Die Zeiger rasten ein." };
      if (code === "0218") return { ok: false, feedback: "Eine Minute zu spät. Die Bücher bleiben still." };
      return { ok: false, feedback: "Die Zeiger zittern und springen zurück." };
    },
  }),
  /* ---- Kapitel 4 ---- */
  puzzle({
    id: "j-pilze", chapter: "elyndra", kind: "pattern", title: "Der Pfad der Glühpilze", place: "elyndra-forest", hotspot: "j-mushrooms",
    prompt: "Neun Gruppen Glühpilze auf der Lichtung, in der Zeit stecken geblieben. Mit der Sanduhr leuchtet eine Gruppe oder erlischt. Der Weg öffnet sich, wenn genau das richtige Muster leuchtet.",
    clues: ["Ein Kinderspiel ist in den Stein am Weg geritzt."], requires: { evidence: ["ev-reim"], items: ["sanduhr"] },
    hints: ["Lies den Stein an der Lichtung.", "Jedes Zeichen hat einen Platz im Raster: oben, links, Mitte, unten rechts.", "Leuchten: oben Mitte, Mitte links, Mitte, unten rechts. Alle anderen dunkel."],
    reward: { flags: ["path-lit"] },
    solvedLines: [narrate("Vier Gruppen leuchten auf. Von ihnen aus springt das Licht von Pilz zu Pilz – bis zum stillen Bach."), yuki("Den Weg sind wir früher im Dunkeln gerannt. Ohne Licht. Mama war immer schneller.", "sad")],
    ui: { type: "pattern", size: 3, start: [true, false, false, false, false, false, false, true, false] },
    check(answer) {
      const grid = asBools(answer);
      if (grid.length === 9 && grid.every((lit, index) => lit === MUSHROOMS[index])) return { ok: true, feedback: "Der Pfad leuchtet." };
      return { ok: false, feedback: `${grid.filter(Boolean).length} Gruppen leuchten – aber nicht im Muster des Kinderspiels.` };
    },
  }),
  puzzle({
    id: "j-bach", chapter: "elyndra", kind: "path", title: "Der stille Bach", place: "elyndra-forest", hotspot: "j-stream",
    prompt: "Der Bach ist mitten im Fließen erstarrt, und die Brücke ist in einer Zeitschleife gefangen. Trittsteine gibt es nur in der Vergangenheit oder der Zukunft. Die Sanduhr wechselt den ganzen Bach.",
    clues: ["Wechsle die Zeit nur auf einem Stein, der in beiden Zeiten liegt."], requires: { flags: ["path-lit"] },
    hints: ["Die Sanduhr verändert den ganzen Bach – auch den Stein, auf dem du stehst.", "Wechsel die Zeit nur auf einem Stein, den es in beiden Zeiten gibt (er schimmert doppelt), und bevor du springst, nicht danach.", "Vergangenheit: links. Dort Sanduhr → Zukunft: Mitte, Mitte. Dort Sanduhr → Vergangenheit: rechts, dann Mitte."],
    reward: { flags: ["stream-crossed"] },
    solvedLines: [narrate("Ein letzter Sprung – trockene Füße am anderen Ufer. Hinter euch löst sich die Zeitschleife der Brücke."), yuki("Elegant. Sehr elegant. Fast so elegant wie ich.", "laughing")],
    ui: { type: "stream", columns: ["links", "Mitte", "rechts"], stones: STREAM_STONES, times: { past: "Vergangenheit", future: "Zukunft" } },
    check: answer => validCrossing(answer) ? { ok: true, feedback: "Ihr seid drüben." } : { ok: false, feedback: "Platsch! Nasse Füße. Yuki: „Elegant. Sehr elegant.“" },
  }),
  puzzle({
    id: "j-tor", chapter: "elyndra", kind: "combination", title: "Das Tempeltor", place: "elyndra-forest", hotspot: "j-gate",
    prompt: "Das Tor trägt vier leere Mulden und vier Steinplatten: Stern, Mond, Herz und Sonne. Diesmal mit dem ganzen Lied.",
    clues: ["Jede Zeile des Wiegenlieds nennt ein Zeichen."], requires: { flags: ["bell-given"] },
    hints: ["Das Lied ist jetzt vollständig. Es steht in deiner Akte.", "Jede Zeile nennt ein Zeichen: zuerst geht der Stern voraus, die Sonne kommt zuletzt.", "Stern – Mond – Herz – Sonne."],
    reward: { flags: ["gate-open"] },
    solvedLines: [narrate("Die Platten sinken in ihre Mulden. Das Tor öffnet sich nach innen. Warmes Licht fällt heraus – zum ersten Mal in Elyndra.")],
    ui: { type: "combination", dials: [0, 1, 2, 3].map(index => ({ label: `Mulde ${index + 1}`, options: SYMBOLS, start: [3, 2, 0, 1][index] })) },
    check(answer) {
      const right = SYMBOLS.filter((symbol, index) => asStrings(answer)[index] === symbol).length;
      return right === 4 ? { ok: true, feedback: "Das Tor erkennt das Lied." } : { ok: false, feedback: `${right} von 4 Platten sitzen.` };
    },
  }),
  puzzle({
    id: "j-anker", chapter: "elyndra", kind: "combination", title: "Der letzte Zeitanker", place: "elyndra-temple", hotspot: "j-anchor",
    prompt: "Das Zifferblatt hat zwölf Mulden. Der Anker braucht gelebte Zeit: jedes Zeitfragment in die Stunde, zu der es geschah, den Zeitkristall in die Mitte – und zuletzt den großen Zeiger.",
    clues: ["Im Erinnerungsalbum steht bei jedem Fragment seine Uhrzeit."], requires: { fragments: ["tf-anfang", "tf-moment", "tf-zuhause"], items: ["zeitkristall"] },
    hints: ["Jedes Fragment trägt eine Uhrzeit. Schau im Tagebuch ins Erinnerungsalbum.", "Halb vier, halb acht, halb sechs? Nein: halb sieben. Der Kristall gehört in die Mitte.", "III · VII · VI · Mitte · der Zeiger auf 02:17 – und dann einen Schritt weiter: 02:18."],
    reward: { flags: ["anchor-set"] },
    solvedLines: [narrate("Licht fließt aus den Fragmenten in den Anker. Er erwacht – aber er flackert. Der Sprung schließt sich nur halb."), henrik("Es fehlt Licht. So viel, wie ein ganzes Leben hat.", "sad"), yuki("Ich weiß. Ich hab das Ende des Liedes nie vergessen, weil ich wusste, dass es um mich geht.", "sad"), narrate("Yuki dreht sich zu dir um und versucht ein Grinsen.")],
    ui: { type: "combination", dials: [
      { label: "Ein Anfang", options: ROMAN, start: 11 }, { label: "Ein Lieblingsmoment", options: ROMAN, start: 11 }, { label: "Zuhause", options: ROMAN, start: 11 },
      { label: "Zeitkristall", options: ["XII", "III", "Mitte", "VI", "IX"], start: 0 }, { label: "Großer Zeiger", options: ["02:16", "02:17", "02:18"], start: 0 },
    ] },
    check(answer) {
      const [anfang, moment, zuhause, kristall, zeiger] = asStrings(answer);
      if (anfang === "III" && moment === "VII" && zuhause === "VI" && kristall === "Mitte" && zeiger === "02:18") return { ok: true, feedback: "Der Anker nimmt die Zeit an." };
      if (kristall !== "Mitte") return { ok: false, feedback: "Der Kristall gehört in die Mitte des Zifferblatts." };
      if (zeiger === "02:17") return { ok: false, feedback: "Der Zeiger bleibt auf dem Riss stehen. Einen Schritt weiter." };
      if (zeiger !== "02:18") return { ok: false, feedback: "Der große Zeiger sucht den Moment des Risses – und den danach." };
      return { ok: false, feedback: `${[anfang === "III", moment === "VII", zuhause === "VI"].filter(Boolean).length} von 3 Fragmenten liegen in ihrer Stunde.` };
    },
  }),
];
export const beyondPuzzle = (id: string) => BEYOND_PUZZLES.find(entry => entry.id === id)!;
export const BEYOND_MAIN_PUZZLES: MainPuzzle[] = BEYOND_PUZZLES.map((entry, index) => ({ number: index + 1, chapter: entry.chapter, title: entry.title, genre: ({ deduction: "Logik", combination: "Kombination", sequence: "Reihenfolge", code: "Uhrzeit", pattern: "Muster", melody: "Melodie", path: "Zeitweg" } as Record<string, string>)[entry.kind] ?? "Rätsel", parts: [entry.id], minutes: 3 }));
/** Solving a puzzle that lives in the world (Piko's trade): marks it solved and grants its reward. */
const solveInWorld = (save: AdventureSave, id: string) => solved(save, id) ? save : applyReward(markSolved(save, id), beyondPuzzle(id).reward);

/* ------------------------------------------------------------- Briefe */

export const LULLABY = ["Schlaf ein, kleiner Fuchs, jetzt wird es still,", "der Stern geht voraus, weil er leuchten will.", "Der Mond hält die Wacht und zählt jede Stund',", "das Herz hält die Zeit, ganz warm und ganz rund.", "… und wenn die Nacht vorbei ist,", "kommt die Sonne immer als Letzte nach Hause."];
export const BEYOND_LETTERS: Record<string, LetterDef> = {
  "henrik-buch": {
    title: "Ein abgegriffenes Buch · 02:17 – Henrik, 1926",
    front: { hand: "henrik", lines: ["02:17. Regen. Ein Fuchs aus Licht in meinem Fenster.", "Sie heißt Lumi. Sie sagt, der Anker braucht einen Hüter.", "Ich habe ihr versprochen zu bleiben."], signature: "H." },
    back: { hand: "henrik", lines: ["Heute hat Mutter mich nicht mehr erkannt."] },
    backLabel: "Die letzte Seite · zittrige Buchstaben", doneLabel: "Das Buch zuklappen",
    prompt: "Das Buch lag auf dem Pult des Chronisten. Du liest leise vor.",
    choices: [{ label: "Die letzte Seite aufschlagen", turn: true }],
    then: [
      felice("H. 1926. Die Buchstaben in meinem Fensterrahmen. Das waren Sie.", "sad"),
      chronist("Ich habe alles aufgeschrieben, damit nichts verloren geht. Damit es niemandem so geht wie mir.", "sad"),
      chronist("… Aber ein Buch kann sich nicht erinnern, Felice. Nur Menschen können das.", "sad"),
      narrate("Er klappt das Buch von Veyra auf. Hunderte Lichter steigen auf, durch die Decke, zurück in die Stadt. Oben läuten alle Glocken."),
      narrate("Der Chronist dreht sich zu Yuki."), chronist("Und du, kleiner Fuchs. Du bist Lumis Sohn. Sie hat den Anker mit ihrem Licht gehalten. Du weißt, was das heißt. Du hast es immer gewusst."),
      chronist("Ein Zeitfuchs kann den Anker heilen. Einer. Mit allem, was er ist."),
      narrate("Dann ist er fort. Yukis Ohren liegen flach."),
      felice("Deswegen bist du weggelaufen.", "sad"),
      yuki("Ich war klein. Mama hat gesagt „Lauf“, und ich bin gelaufen. Und dann bin ich gefallen. Und dann war da dein Fenster und deine Kekse und du hast mich verbunden, und ich dachte … vielleicht muss ich nie zurück.", "sad"),
    ],
  },
  wiegenlied: {
    title: "Das Wiegenlied der Zeitfüchse",
    front: { hand: "song", lines: LULLABY },
    prompt: "Das Glöckchen klingt – und Yuki erinnert sich an den Anfang. Er singt das ganze Lied, zum ersten Mal.",
    choices: [said("w-hum", [yuki("Du kannst es auch. Die letzte Zeile. Mama hat sie immer am leisesten gesungen.", "love")])],
    then: [narrate("Stern, Mond, Herz, Sonne. Jede Zeile nennt ein Zeichen. Neuer Hinweis in der Akte: „Das ganze Wiegenlied“.")],
  },
};

/* --------------------------------------------------------------- Hotspots */

const say = (save: AdventureSave, ...lines: Line[]): Outcome => ({ save, lines });
const go = (save: AdventureSave, after: After, ...lines: Line[]): Outcome => ({ save, lines, after });
const open = (save: AdventureSave, id: string, ...lines: Line[]): Outcome => ({ save, lines, after: { puzzle: id } });
const lightOn = (save: AdventureSave) => hasFlag(save, "light-on");
const dark = (save: AdventureSave, ...lines: Line[]): Outcome | null => lightOn(save) ? null : say(save, felice("Viel zu dunkel. Ich stoße mir hier nur den Zeh an.", "neutral"), ...lines);
/** The hourglass works on things that look „out of time“: forward (blooms, melts) or back (mended, readable). */
const hourglass = (flag: string, outcome: (save: AdventureSave) => Outcome, already: string) => (save: AdventureSave): Outcome =>
  hasFlag(save, flag) ? say(save, felice(already)) : outcome(addFlag(save, flag));
/** Cookies are never used up: Felice always has one more for Yuki (side quest: one in every world). */
function cookieForYuki(save: AdventureSave): Outcome {
  const chapter = beyondChapter(save), flag = `keks-${chapter}`;
  if (!["nacht", "auralis", "veyra", "elyndra"].includes(chapter) || hasFlag(save, flag)) return say(save, yuki("Noch einer? … Nein. Ich spare mir den für die nächste Welt. Ich bin ein vernünftiger Fuchs.", "laughing"));
  let next = addFlag(save, flag);
  const count = ["nacht", "auralis", "veyra", "elyndra"].filter(world => hasFlag(next, `keks-${world}`)).length;
  const lines = [yuki(["Ein Keks! Du bist mein Lieblingsmensch. Mit Abstand.", "Butterkekse schmecken auf Auralis noch besser. Das ist Wissenschaft.", "Ein Keks in Veyra. Den vergesse ich garantiert nicht.", "Ein Keks zu Hause. Also … in meinem Zuhause. Danke, Felice."][count - 1] ?? "Danke.", "happy"), narrate(`Ein Keks in jeder Welt (${count}/4).`)];
  if (count === 4) { next = addFragment(next, "b-kekse"); lines.push(narrate("Nebenaufgabe erfüllt: Eine neue Seite im Erinnerungsalbum.")); }
  return { save: next, lines };
}
const FOXES = ["fox-kiri", "fox-spiel", "fox-mutter"];
function frozenFox(save: AdventureSave, id: string, ...lines: Line[]): Outcome {
  let next = addFlag(save, id);
  const extra: Line[] = [];
  if (FOXES.every(fox => hasFlag(next, fox)) && !next.fragments.includes("b-kiri")) { next = addFragment(next, "b-kiri"); extra.push(narrate("Nebenaufgabe erfüllt: Eine neue Seite im Erinnerungsalbum.")); }
  return { save: next, lines: [...lines, ...extra] };
}
/** Piko trades a hint for a cookie: the next hint of the first open puzzle of the chapter. */
function pikoHint(save: AdventureSave): Outcome {
  const open = BEYOND_PUZZLES.find(entry => entry.chapter === beyondChapter(save) && !solved(save, entry.id));
  return say(save, piko("Ein Keks? Für Piko? … Piko nimmt an. Hier ist ein Tipp, gratis, nur heute:"), piko(open ? open.hints[1] : "Ihr braucht keinen Tipp. Ihr braucht ein Abendessen.", "thoughtful"));
}

/* Yuki: the companion. He asks the decisions while they are open, so none is ever lost. */
function yukiTalk(save: AdventureSave): Outcome {
  const chapter = beyondChapter(save);
  if (!hasFlag(save, "yuki-healed")) return say(save, yuki("Erst die Pfote, dann reden. Ich bin verletzt und sehr dramatisch.", "sad"), felice("Erst säubern, dann verbinden. In der Truhe ist Mamas Erste-Hilfe-Dose."));
  // Decision 1/3: after the collar opened the way.
  if (hasFlag(save, "collar-solved") && !decided(save, 0)) return say(save,
    yuki("Felice? Wenn wir es schaffen … bringst du mich wirklich nach Hause?", "sad", { choices: [
      said("w-promise", [yuki("…", "surprised"), yuki("Okay. Dann … halt dich an das Versprechen. Ich merk mir sowas.", "happy")]),
      said("w-try", [yuki("Ehrlich. Das mag ich. Versuchen ist mehr, als die meisten tun würden.", "happy")]),
      said("w-distant", [yuki("… Klar. Natürlich. Ich bin ja ein Zeitfuchs. Wir finden immer alles.", "sad"), narrate("Seine Ohren hängen ein kleines bisschen tiefer als vorher.")]),
    ] }),
    narrate("Das Portal im Spiegel wartet."));
  // Decision 2/3: under the stars of Auralis; then the night, the song and the first time fragment.
  if (hasFlag(save, "crystal") && !decided(save, 1)) {
    const next = addFlag(addEvidence(addFragment(save, "tf-anfang"), "ev-lied-herz"), "k2-night");
    return say(next,
      yuki("Felice? Die Elara-Sache. Wenn man ein Versprechen gibt … und dann merkt, dass man es nicht halten kann. Was macht man dann?", "thoughtful"),
      felice("Warum fragst du?"),
      yuki("Nur so. Hypothetisch. Für einen Freund. Einen anderen Fuchs.", "shy", { choices: [
        said("w-honest", [yuki("… Trotzdem bleiben. Okay. Das merk ich mir.", "thoughtful")]),
        said("w-together", [yuki("Du sagst „zusammen“, als wär das ganz einfach.", "shy")]),
        said("w-letgo", [narrate("Yuki schweigt lange."), yuki("Ja. Wahrscheinlich hast du recht.", "sad")]),
      ] }),
      narrate("Yuki schläft an deiner Schulter ein. Ganz leise summt er im Schlaf eine Melodie – eine Zeile mehr als bisher: „… das Herz hält die Zeit …“"),
      narrate("Am Morgen schimmert der Zeitkristall. Darin flackert ein Bild – eine Erinnerung von dir selbst, die du vergessen hattest, ohne es zu merken."),
      narrate(`Zeitfragment „${BEYOND_FRAGMENTS[0].title}“: ${BEYOND_FRAGMENTS[0].text}`),
      felice("Das … hatte ich vergessen. Wie konnte ich das vergessen?", "sad"),
      elara("Die Risse nehmen sich, was sie kriegen. Halt gut fest, was dir wichtig ist, Kind.", "thoughtful"));
  }
  // Decision 3/3: after the truth in the archive. Then up the stairs into the celebrating town.
  if (hasFlag(save, "k3-truth") && !decided(save, 2)) return go(save, { film: "lichter", travel: "veyra" },
    yuki("Felice. Geh nach Hause. Du hast gehört, was er gesagt hat. Ein Buch mit deinem Namen. Ich will nicht, dass du vergessen wirst. Nicht wegen mir.", "sad", { choices: [
      said("w-stay", [yuki("Du bist so stur.", "sad"), felice("Von wem hab ich das wohl.", "happy")]),
      said("w-way", [yuki("Und wenn es keinen gibt?", "sad"), felice("Dann suchen wir länger.", "neutral")]),
      said("w-temple", [narrate("Yuki nickt. Erleichtert und traurig zugleich.")]),
    ] }),
    narrate("Ihr steigt die Wendeltreppe hinauf. Von oben hört man Glocken – und Lachen."));
  // The choice at the anchor. With full trust, Yuki hesitates and a second way appears.
  if (hasFlag(save, "anchor-set") && !endingChosen(save)) return go(save, { cutscene: "ending" },
    yuki("Hey. Du hast dein Versprechen gehalten. Du hast mich nach Hause gebracht. Jetzt bin ich dran.", "love"),
    ...(trust(save) === 3 ? [narrate("Yuki zögert. Er sieht dich an, als hoffe er auf einen anderen Weg.")] : []),
    felice("…", "sad", { choices: trust(save) === 3 ? [said("w-wait"), said("w-share")] : [said("w-wait")] }));
  if (hasFlag(save, "collar-known") && !hasEvidence(save, "ev-lied")) return evidence(save, "ev-lied",
    felice("Yuki, erinnerst du dich an irgendwas? Stern, Mond, Sonne?"),
    yuki("Hm. Da war ein Lied. Mama hat es gesungen, wenn ich nicht einschlafen konnte.", "sad"),
    yuki("„… und wenn die Nacht vorbei ist, kommt die Sonne immer als Letzte nach Hause.“", "sad"),
    yuki("Den Anfang weiß ich nicht mehr. Nur das Ende.", "sad"));
  if (hasFlag(save, "collar-known") && !solved(save, "j-halsband")) return open(save, "j-halsband", felice("Darf ich mir deine Sanduhr ansehen?"), yuki("Finger weg, die ist wichtig! … Na gut. Gucken darfst du.", "laughing"));
  const talk: Record<BeyondChapter, Line[]> = {
    nacht: [yuki(hasFlag(save, "dust-known") && !hasFlag(save, "bulb-found") ? "Unter deinem Bett lag übrigens was Hartes, Rundes. Nur so als Info." : "Das Zeichen an der Wand braucht Licht. Viel Licht. Aus verschiedenen Richtungen.", "thoughtful")],
    auralis: [yuki(hasFlag(save, "brumo-awake") ? "Elara und Brumo … Sie hat es geschafft. Nach einem ganzen Leben." : "Auralis. Früher haben hier die Uhren der Welt getickt. Jetzt stottern sie.", "thoughtful")],
    veyra: [yuki(hasFlag(save, "names-back") ? "Die Leute hier tragen ihre Namen, als wären sie neu. Vielleicht sind sie das auch." : "Die Risse haben hier nicht die Zeit gefressen. Sondern das, was die Zeit hinterlassen hat.", "thoughtful")],
    elyndra: [yuki("Hier haben wir gewohnt. Unter dem großen Baum. Es war nie so still.", "sad")],
    heimkehr: [yuki("…", "love")], epilog: [yuki("…", "love")],
  };
  const pets = ["Mmh. Hinter den Ohren. Genau da. Nicht aufhören.", "Ich bin ein mächtiger Zeitfuchs. Mächtige Zeitfüchse werden nicht gestreichelt. … Mach weiter.", "Deine Hände sind warm. Das ist gut."];
  return say(save, ...talk[chapter], yuki(pets[save.flags.length % pets.length], "happy"));
}

const H = (spot: Hotspot) => spot;
const NOWHERE = "adv:none";
export const BEYOND_HOTSPOTS: Hotspot[] = [
  /* ---- Yuki, der Begleiter ---- */
  H({
    id: "j-yuki", place: "bedroom", x: .5, y: .6, name: "Yuki", kind: "person", art: "yuki", follows: true,
    visible: save => hasFlag(save, "yuki-out") && !endingChosen(save),
    look: save => hasFlag(save, "yuki-healed") ? undefined : "limp",
    interact: yukiTalk,
    accepts: {
      "feuchtes-tuch": save => hasFlag(save, "yuki-cleaned") ? say(save, yuki("Ist schon sauber. Bitte nicht nochmal. Es war kalt.", "sad"))
        : { save: consumeItem(addFlag(save, "yuki-cleaned"), "feuchtes-tuch"), lines: [yuki("Kalt! Kalt, kalt, kalt!", "surprised"), felice("Nicht zappeln. Gleich vorbei.", "neutral"), yuki("… Okay. Das war erträglich. Gerade so.", "laughing")] },
      pflaster: save => !hasFlag(save, "yuki-cleaned") ? say(save, felice("Erst muss die Wunde sauber sein. Sonst entzündet sie sich."))
        : { save: consumeItem(addFlag(save, "yuki-healed", "dust-known"), "pflaster"), lines: [
          narrate("Das Pflaster sitzt. Der kleine Fuchs dreht vorsichtig seine Pfote hin und her."),
          yuki("Oh. Das fühlt sich … viel besser an.", "happy"), yuki("Ich bin übrigens Yuki.", "neutral"), felice("Felice.", "neutral"),
          yuki("Felice. Schöner Name. Klingt nach jemandem, der noch mehr Kekse besitzt.", "laughing"),
          felice("Und woher kommst du, Yuki?"),
          yuki("Elyndra. Das ist … weit weg. Nicht weit weg wie „anderes Land“. Weit weg wie „andere Zeit“.", "sad"),
          yuki("Bei uns ist etwas kaputtgegangen. Der Himmel hat Risse bekommen, und dann bin ich gefallen. Und gefallen. Und dann war da dein Fenster.", "sad"),
          felice("Das klingt verrückt.", "thoughtful", { choices: [
            said("w-believe", [yuki("Wirklich? Einfach so? … Du bist seltsam, Felice. Auf die gute Art.", "happy")]),
            said("w-dream", [yuki("Dann träumst du sehr detailliert. Mit Pflastern.", "laughing")]),
          ] }),
          narrate("Yuki hebt plötzlich die Nase. Seine Ohren stellen sich auf."),
          yuki("Da, an der Wand über deinem Schminktisch. Sternstaub. Als ich durchgefallen bin, muss ich ein Zeichen hinterlassen haben.", "surprised"),
          yuki("Aber es ist zu schwach. Man kann es nur sehen, wenn genug Licht aus den richtigen Richtungen darauf fällt.", "thoughtful"),
        ] },
      kekse: cookieForYuki,
      taschentuch: save => say(save, yuki("Trocken bringt mir das nichts. Und Wasser allein tropft nur.", "thoughtful")),
      wasserglas: save => say(save, yuki("Trocken bringt mir das nichts. Und Wasser allein tropft nur.", "thoughtful")),
      sanduhr: save => say(save, yuki("Die gehört eigentlich an mein Halsband. Aber bei dir ist sie gerade gut aufgehoben.", "shy")),
    },
  }),
  /* ---- Kapitel 1: Felices Zimmer, 02:17 ---- */
  H({ id: "j-lamp-night", place: "bedroom", x: .265, y: .605, display: { x: .27, y: .45 }, name: "Nachttischlampe", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact: save => lightOn(save) ? evidence(save, "ev-lampen", felice("Die Nachttischlampe. Sie steht so nah an der Wand, dass sie nur ganz links etwas erreicht."))
      : say(addFlag(save, "light-on"), felice("Besser. Viel besser.", "neutral"), felice("Moment … was ist das auf dem Boden? Das leuchtet ja.", "surprised")) }),
  H({ id: "j-clock", place: "bedroom", x: .325, y: .61, display: { x: .31, y: .49 }, name: "Wecker", kind: "item", art: NOWHERE, visible: () => true,
    interact(save) {
      if (inChapter(save, "heimkehr", "epilog")) return say(save, felice(hasFlag(save, "ending-b") ? "07:30. Die Zeit läuft. Ganz normal. Fast schon langweilig." : "02:18. Eine Minute weiter. Die Zeit läuft wieder.", "love"));
      if (!hasFlag(save, "clock-seen")) return say(addFlag(save, "clock-seen"), felice("02:17 Uhr. Mitten in der Nacht. Na toll.", "neutral"));
      if (!hasEvidence(save, "ev-wecker")) return evidence(save, "ev-wecker", felice("Moment. Immer noch 02:17? Die Uhr läuft nicht weiter. Aber die Batterie ist neu …"), felice("Komisch. Opa hat immer gesagt, in diesem Haus bleibt nachts manchmal die Zeit stehen."), ...(hasFlag(save, "yuki-out") ? [yuki("Ähm. Das war vermutlich ich. Die Zeit und ich haben gerade … Streit.", "laughing")] : []));
      return say(save, felice("02:17. Die Zeit in meinem Zimmer steht still. Wortwörtlich."));
    } }),
  H({ id: "j-glass", place: "bedroom", x: .39, y: .555, display: { x: .345, y: .47 }, name: "Wasserglas", kind: "item", art: "adv:glass", visible: save => inChapter(save, "nacht") && !everHad(save, "wasserglas"),
    interact: save => dark(save) ?? say(giveItem(save, "wasserglas"), felice("Mein Wasserglas. Nehm ich mal mit.")) }),
  H({ id: "j-window", place: "bedroom", x: .265, y: .71, name: "Fenster", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact: save => hasFlag(save, "yuki-out")
      ? evidence(save, "ev-initialen", felice("Es regnet immer noch. Und da sind die Kratzspuren am Rahmen."), yuki("Ja, äh. Ich bezahl das. Irgendwann. In Keksen.", "laughing"), felice("Und daneben, ganz alt, eingeritzt: „H. 1926“. Die waren schon immer da. Hab nie drüber nachgedacht."))
      : say(save, felice("Regen. Und am Fensterrahmen … sind das Kratzspuren?"), felice("Von außen? Wir wohnen im zweiten Stock.", "surprised")) }),
  H({ id: "j-footprints", place: "bedroom", x: .40, y: .655, display: { x: .33, y: .67 }, name: "Leuchtende Spuren", kind: "item", art: "adv:paws", visible: save => inChapter(save, "nacht") && lightOn(save),
    look: save => hasFlag(save, "footprints-seen") ? undefined : "glow",
    interact: save => hasFlag(save, "footprints-seen") ? say(save, felice("Die Abdrücke glitzern immer noch. Wie Sternenstaub auf dem Teppich."))
      : evidence(addFlag(save, "footprints-seen"), "ev-spuren", felice("Pfotenabdrücke. Klein. Und sie … glitzern? Wie Sternenstaub.", "surprised"), felice("Sie kommen vom Fenster. Und sie führen …"), felice("… unter mein Bett. Natürlich führen sie unter mein Bett.", "sad")) }),
  H({ id: "j-bed", place: "bedroom", x: .40, y: .455, name: "Bett", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht") && !(hasFlag(save, "bed-checked") && !hasFlag(save, "yuki-out")),
    interact(save) {
      if (!lightOn(save)) return say(save, felice("Das Geräusch kam von unter dem Bett. Glaube ich. Im Dunkeln schaue ich da ganz sicher nicht nach.", "sad"));
      if (!hasFlag(save, "footprints-seen")) return say(save, felice("Bevor ich unter mein Bett krieche, will ich wissen, was da auf dem Boden leuchtet."));
      if (!hasFlag(save, "bed-checked")) return say(addFlag(save, "bed-checked"), felice("Okay. Ich zähle bis drei. Eins … zwei …", "sad"), narrate("Zwei bernsteinfarbene Augen blinzeln aus der Dunkelheit."), yuki("Grrrrr…", "surprised"), felice("Oh. Hallo. Du zitterst ja.", "surprised"), felice("Ich tu dir nichts, versprochen. Vielleicht hast du Hunger? Ich hab irgendwo noch was …", "neutral"));
      if (!everHad(save, "gluehbirne")) return say(giveItem(save, "gluehbirne"), felice("Da liegt noch was unter dem Bett … die Birne der Stehlampe!", "surprised"), yuki("Ach, das. Darauf hab ich gelegen. War extrem unbequem.", "laughing"));
      return say(save, felice("Mein Bett. Ich vermisse es jetzt schon."));
    } }),
  H({ id: "j-eyes", place: "bedroom", x: .40, y: .455, display: { x: .40, y: .42 }, name: "Unter dem Bett", kind: "item", art: "adv:eyes", visible: save => hasFlag(save, "bed-checked") && !hasFlag(save, "yuki-out"),
    interact: save => say(save, felice("Hey, du da unten. Ich tu dir nichts."), yuki("Grrr…", "surprised"), felice("Vielleicht kann ich es mit etwas Essbarem hervorlocken. In meiner Schublade am Schminktisch …")),
    accepts: { kekse: save => say(addFlag(save, "yuki-out"),
      narrate("Ein kleiner, dunkelblauer Fuchs kriecht hervor. Er schnappt sich den Keks, schneller als man blinzeln kann."),
      felice("Was bist du denn?", "surprised"), yuki("Das ist gerade wirklich nicht wichtig."), felice("Du kannst sprechen?!", "surprised"),
      yuki("Und du kannst offensichtlich schreien. Können wir uns jetzt gegenseitig helfen?", "laughing"),
      felice("Ich … ja. Okay. Eine sprechende Fuchs-Halluzination. Kann passieren.", "thoughtful", { choices: [
        { label: "„Bist du verletzt? Du humpelst.“", reply: [yuki("Nur ein Kratzer. Ein … ziemlich großer Kratzer. Au.", "sad")] },
        { label: "„Wie bist du überhaupt hier reingekommen?“", reply: [yuki("Durchs Fenster. Mehr oder weniger. Eher weniger. Die Landung war … unelegant.", "laughing"), felice("Deine Pfote! Du bist ja verletzt.", "surprised"), yuki("Ach das. Ist nur ein Kratzer. Au.", "sad")] },
      ] }),
      felice("Halt still. Ich mach das sauber und verbinde es. Erst säubern, dann verbinden.", "neutral"),
      narrate("Ab jetzt folgt dir Yuki. Gegenstände gibst du ihm über die Tasche: in seiner Nähe „Hier benutzen“.")) },
  }),
  H({ id: "j-drawer", place: "bedroom", x: .715, y: .345, display: { x: .70, y: .25 }, name: "Schublade am Schminktisch", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact: save => dark(save) ?? (hasFlag(save, "desk-opened") ? say(save, felice("Hausaufgaben. Die ignoriere ich heute Nacht mal ganz bewusst."))
      : say(giveItem(giveItem(addFlag(save, "desk-opened"), "kekse"), "taschentuch"), felice("Die Schublade. Mein geheimer Keksvorrat … und Omas Taschentuch. Beides kommt mit."))) }),
  H({ id: "j-lamp-desk", place: "bedroom", x: .545, y: .345, display: { x: .60, y: .13 }, name: "Lampe am Schminktisch", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact: save => dark(save) ?? evidence(addFlag(save, "desk-lamp-on"), "ev-lampen", felice(hasFlag(save, "desk-lamp-on") ? "Die Lampe am Schminktisch. Ihr Arm dreht sich nicht weit nach rechts." : "Klick. Die Lampe am Schminktisch. Ihr Arm lässt sich drehen – aber nicht weit nach rechts.")) }),
  H({ id: "j-shelf", place: "bedroom", x: .665, y: .45, display: { x: .74, y: .44 }, name: "Bücherregal", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact: save => dark(save) ?? evidence(save, "ev-sternbuch", felice("Mein altes Sternbuch. Auf einer Seite habe ich mit acht Jahren einen Satz unterstrichen:"), felice("„Der Abendstern erscheint stets, bevor der Mond aufgeht.“"), ...(hasFlag(save, "collar-known") ? [yuki("Stern vor Mond … das könnte passen!", "happy")] : [])) }),
  H({ id: "j-chest", place: "bedroom", x: .62, y: .765, display: { x: .62, y: .83 }, name: "Truhe", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact(save) {
      const blocked = dark(save); if (blocked) return blocked;
      if (!hasFlag(save, "yuki-out")) return say(save, felice("Monopoly, die Gitarre, alte Hefte und Mamas Erste-Hilfe-Dose. Nichts, was um zwei Uhr nachts Geräusche macht."));
      if (!everHad(save, "pflaster")) return say(giveItem(save, "pflaster"), felice("Die Erste-Hilfe-Dose! Ein Pflaster … mit kleinen Füchsen drauf. Passt ja.", "happy"));
      return say(save, felice("Mehr brauche ich aus der Truhe nicht."));
    } }),
  H({ id: "j-floorlamp", place: "bedroom", x: .33, y: .83, display: { x: .29, y: .86 }, name: "Stehlampe", kind: "item", art: "adv:floorlamp", visible: save => inChapter(save, "nacht"),
    look: save => hasFlag(save, "floor-lamp-fixed") ? "glow" : undefined,
    interact: save => dark(save) ?? (hasFlag(save, "floor-lamp-fixed") ? evidence(save, "ev-lampen", felice("Die Stehlampe leuchtet wieder. Sie ist die einzige, die bis ganz nach rechts reicht.")) : say(save, felice("Der Stehlampe fehlt seit Wochen die Birne. Keine Ahnung, wo die hingerollt ist."))),
    accepts: { gluehbirne: save => evidence(consumeItem(addFlag(save, "floor-lamp-fixed"), "gluehbirne"), "ev-lampen", felice("Reindrehen … und: Licht! Ich bin offiziell Elektrikerin.", "happy"), ...(hasFlag(save, "dust-known") ? [yuki("Jetzt haben wir drei Lampen. Probier es an der Wand!", "happy")] : [])) } }),
  H({ id: "j-sigil", place: "bedroom", x: .63, y: .41, display: { x: .70, y: .07 }, name: "Sternstaub an der Wand", kind: "item", art: "adv:sigil", visible: save => inChapter(save, "nacht") && hasFlag(save, "dust-known") && !hasFlag(save, "collar-solved"),
    look: save => solved(save, "j-licht") ? "glow" : "ghost",
    interact(save) {
      if (solved(save, "j-licht")) return say(save, felice("Der Kreis mit Stern, Mond und Sonne. Er leuchtet immer noch ganz schwach."));
      if (!hasFlag(save, "floor-lamp-fixed") || !hasFlag(save, "desk-lamp-on")) return say(save, felice("Da ist ein ganz schwaches Glitzern. Mehr nicht."), yuki("Zu wenig Licht. Es braucht alle drei Lampen. Die Stehlampe da unten ist ja kaputt – und die am Schminktisch ist aus.", "thoughtful"));
      return open(evidence(save, "ev-lampen").save, "j-licht", felice("Drei Lampen, drei Stellen. Jetzt muss jede die richtige treffen."));
    } }),
  H({ id: "j-mirror", place: "bedroom", x: .63, y: .41, display: { x: .63, y: .13 }, name: "Das Portal im Spiegel", kind: "item", art: "adv:portal", visible: save => decided(save, 0) && (!hasFlag(save, "k1-done") || !hasFlag(save, "arrived-auralis")),
    look: () => "glow",
    interact: save => go(addFlag(save, "k1-done"), { film: "spiegel", travel: "auralis", glitch: true },
      yuki("Bereit?"),
      felice("Nein. Überhaupt nicht.", "surprised", { choices: [said("w-go", [yuki("Das ist die richtige Antwort. Bleib dicht bei mir.", "happy")]), said("w-paw", [yuki("Pfote. Eindeutig Pfote. … Okay. Ich halt dich fest.", "love")])] }),
      narrate("Du trittst in den Spiegel. Er ist kühl wie Wasser – und dann fällst du.")) }),
  H({ id: "j-door", place: "bedroom", x: .70, y: .66, name: "Zimmertür", kind: "item", art: NOWHERE, visible: save => inChapter(save, "nacht"),
    interact: save => say(save, felice("Wenn ich jetzt rausgehe und jemanden wecke, muss ich erklären, warum ich um zwei Uhr nachts … ja, was eigentlich?")) }),
  /* ---- Kapitel 2: Auralis ---- */
  H({ id: "j-gear", place: "auralis", x: .72, y: .40, display: { x: .73, y: .33 }, name: "Das große Zahnrad", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis"),
    interact: save => say(save, narrate("Ein Zahnrad, groß wie ein Haus. Es dreht sich ruckelnd – rückwärts."), yuki("Früher hat es die Stunden für alle Welten gezählt. Jetzt zählt es irgendwas. Rückwärts.", "thoughtful")) }),
  H({ id: "j-tree", place: "auralis", x: .56, y: .30, display: { x: .58, y: .18 }, name: "Ein blühender Baum", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis"),
    interact: save => say(save, narrate("Ein Blatt löst sich von einem Zweig – und fällt nach oben."), felice("Ich bin im Schlafanzug auf einer fliegenden Insel. Ich möchte das bitte schriftlich.", "surprised")) }),
  H({ id: "j-stairs", place: "auralis", x: .50, y: .68, name: "Treppe ins Nichts", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis"),
    interact: save => say(save, narrate("Die Treppe führt hinunter – und hört einfach auf. Darunter nur Wolken."), yuki("Da lang nicht. Ich hab genug vom Fallen.", "sad")) }),
  H({ id: "j-elara", place: "auralis-workshop", x: .58, y: .48, name: "Elara", kind: "person", art: "elara", visible: save => inChapter(save, "auralis") && !hasFlag(save, "brumo-awake"),
    interact(save) {
      if (!hasFlag(save, "elara-met")) return say(giveItem(addFlag(save, "elara-met"), "sanduhr"),
        narrate("Eine alte Frau stolpert aus einem Berg Zahnräder. Silbernes Haar, runde Brille, ein Zahnrad-Ohrring."),
        elara("Besuch! Und ein Zeitfuchs! Ach, du meine Güte – ist die Sanduhr echt? Darf ich? Nein, ich darf nicht. Doch, ich darf.", "surprised"),
        elara("Ich bin Elara. Uhrmacherin. Seit … sehr lange."),
        elara("Diese Sanduhr kann die Zeit einzelner Dinge vor- und zurückdrehen. Probier es aus: Die zerbrochene Tasse dort – zurück. Der Samen im Blumentopf – vor."),
        yuki("Du darfst sie benutzen, Felice. Nur nicht verlieren. Und nicht essen.", "laughing"),
        narrate("Neu in der Tasche: Yukis Sanduhr. Halt sie an Dinge, die „aus der Zeit gefallen“ aussehen."));
      if (!hasFlag(save, "cup-fixed") || !hasFlag(save, "seed-bloomed")) return say(save, elara("Die Tasse zurück, den Samen vor. Dann reden wir. Ich rede gern. Meine Uhren hören nicht mehr zu."));
      if (!hasFlag(save, "elara-told")) return say(addFlag(save, "elara-told"),
        elara("Sehr gut! Siehst du – Zeit ist nur eine Richtung, die man sich aussucht."),
        elara("Die Risse kommen aus Elyndra. Um dorthin zu gelangen, braucht man einen Zeitkristall – und der wächst nur unter dem Sternbild des Fuchses.", "thoughtful"),
        elara("Das sieht man nur von Brumos Brücke aus. Aber die Brücke ist kaputt, und der Golem rührt sich seit gestern nicht mehr."),
        elara("Gestern. Oder vor fünfzig Jahren. Auf Auralis ist das manchmal dasselbe.", "sad"),
        elara("Erst muss meine astronomische Uhr wieder laufen. Ohne sie lässt sich das Sternbild nicht berechnen. Das 16er-Rad auf der Werkbank ist verbogen …"));
      if (!solved(save, "j-zahnrad")) return say(save, elara("Meine Notiz hängt an der Wand. Ich schreibe mir alles auf. Sonst vergesse ich, was ich vergessen wollte.", "laughing"));
      return say(save, elara("Geht zur Brücke. Ich komme nach. Ich muss nur … meinen Mut zusammensuchen.", "sad"));
    } }),
  H({ id: "j-cup", place: "auralis-workshop", x: .64, y: .58, display: { x: .71, y: .54 }, name: "Zerbrochene Tasse", kind: "item", art: "adv:cup", visible: save => inChapter(save, "auralis") && hasFlag(save, "elara-met"),
    look: save => hasFlag(save, "cup-fixed") ? undefined : "glow",
    interact: save => say(save, felice(hasFlag(save, "cup-fixed") ? "Die Tasse ist wieder heil. Als wäre nie etwas passiert." : "Eine Tasse in drei Scherben. Sie sieht aus, als wäre sie aus der Zeit gefallen.")),
    accepts: { sanduhr: hourglass("cup-fixed", save => say(save, narrate("Der Sand fließt zurück. Die Scherben springen zusammen, der Riss schließt sich."), elara("Zurückgedreht! Siehst du? Kaputtes wird heil.", "happy")), "Die Tasse ist schon heil. Zweimal heil wird sie nicht.") } }),
  H({ id: "j-seed", place: "auralis-workshop", x: .32, y: .66, display: { x: .11, y: .68 }, name: "Blumentopf mit Samen", kind: "item", art: "adv:seed", visible: save => inChapter(save, "auralis") && hasFlag(save, "elara-met"),
    look: save => hasFlag(save, "seed-bloomed") ? undefined : "glow",
    interact: save => say(save, felice(hasFlag(save, "seed-bloomed") ? "Eine Blüte, so blau wie Yukis Fell." : "Ein einzelner Samen in trockener Erde.")),
    accepts: { sanduhr: hourglass("seed-bloomed", save => say(save, narrate("Der Sand fließt nach oben. Ein Keim, ein Stängel, eine Knospe – und eine Blüte, so blau wie Yukis Fell."), elara("Vorgedreht! Samen blühen, Eis schmilzt.", "happy")), "Mehr als blühen kann sie nicht.") } }),
  H({ id: "j-bench", place: "auralis-workshop", x: .31, y: .46, display: { x: .17, y: .47 }, name: "Werkbank", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis"),
    interact: save => say(save, felice(hasFlag(save, "gear-fixed") ? "Fünf Zahnräder: 8, 12, 16 (jetzt gerade), 24 – und eins mit einem Riss." : "Fünf Zahnräder liegen auf der Werkbank: 8, 12, 16 und 24 Zähne – und eins mit einem Riss. Das 16er ist verbogen.")),
    accepts: { sanduhr: save => !hasFlag(save, "elara-met") ? say(save, felice("Erst sollte ich herausfinden, wem die Werkbank gehört.")) : hourglass("gear-fixed", next => say(next, narrate("Das verbogene 16er-Rad biegt sich zurück, Zahn für Zahn, bis es wieder rund ist.")), "Das 16er-Rad ist schon repariert.")(save) } }),
  H({ id: "j-note", place: "auralis-workshop", x: .31, y: .37, display: { x: .13, y: .36 }, name: "Elaras Notiz", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis"),
    interact: save => evidence(save, "ev-notiz", narrate("Ein Zettel über der Werkbank, in winziger Schrift: „Von groß zu klein wird es schnell. Von klein zu groß wird es stark. Mein Sternzeiger ist schwer: Die zweite Achse will das Doppelte des Antriebs, die dritte das Dreifache.“"), felice("Und der Antrieb hat 8 Zähne.")) }),
  H({ id: "j-astro", place: "auralis-workshop", x: .52, y: .37, display: { x: .52, y: .18 }, name: "Astronomische Uhr", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis"),
    interact(save) {
      if (solved(save, "j-zahnrad")) return say(save, narrate("Die Uhr tickt. Sonne, Monde und Sterne drehen sich, als hätten sie nie aufgehört."));
      if (!hasFlag(save, "elara-told")) return say(save, felice("Eine riesige Uhr mit Sonne, Monden und Sternen. Sie steht still."));
      if (!hasFlag(save, "gear-fixed")) return say(save, felice("Drei leere Achsen. Und das 16er-Rad auf der Werkbank ist verbogen. Vielleicht hilft die Sanduhr?"));
      return open(save, "j-zahnrad", felice("Drei Achsen vom Antrieb zum Sternzeiger."));
    } }),
  H({ id: "j-brumo", place: "auralis-bridge", x: .40, y: .44, name: "Brumo", kind: "person", art: "brumo", artFor: save => hasFlag(save, "brumo-awake") ? "brumo-awake" : "brumo", visible: save => inChapter(save, "auralis") || inChapter(save, "veyra") && !hasFlag(save, "arrived-veyra"),
    look: save => hasFlag(save, "brumo-awake") ? undefined : "frozen",
    interact(save) {
      if (hasFlag(save, "k2-done")) return go(save, { travel: "veyra", glitch: true }, brumo("Komm wieder … kleiner Fuchs."), narrate("Brumo trägt euch über die Brücke bis zum Riss nach Veyra."));
      if (!hasFlag(save, "brumo-met")) return say(addFlag(save, "brumo-met"),
        narrate("Ein Steingolem, moosbewachsen, Blumen auf den Schultern. Eine Hand ausgestreckt, als wolle er jemandem helfen. Der Kristall in seiner Brust ist gesprungen und dunkel. Yuki versteckt sich hinter deinem Bein."),
        brumoAsleep("… Bist … du … es?"), felice("Ich glaube nicht. Wer soll ich denn sein?"), brumoAsleep("… Ich weiß … es … nicht mehr.", "sad"),
        yuki(hasFlag(save, "elara-told") ? "Drei Dinge hier sehen aus, als wären sie aus der Zeit gefallen. Die Blume auf seiner Schulter. Die Schrift am Pfeiler. Die Laterne." : "Vielleicht weiß die Uhrmacherin, was mit ihm ist. Sie hat bestimmt eine Theorie. Uhrmacher haben immer Theorien.", "thoughtful"));
      if (!hasFlag(save, "elara-told")) return say(save, brumoAsleep("… Ich warte. Auf … jemanden.", "sad"), felice("Elara weiß bestimmt mehr über ihn."));
      if (!solved(save, "j-kern")) return SHARDS.every(shard => hasItem(save, shard)) ? open(save, "j-kern", felice("Drei Splitter, drei Bilder. In der richtigen Reihenfolge …")) : say(save, brumoAsleep("… Ich warte. Auf … jemanden.", "sad"), felice(`Ich brauche alle drei Splitter für seinen Kern. ${SHARDS.filter(shard => hasItem(save, shard)).length} von 3 habe ich.`));
      if (!hasFlag(save, "reunion")) return say(save, brumo("Die Kleine … kommt bestimmt bald."), felice("Elara … Ich hole sie."));
      if (!hasFlag(save, "k2-night")) return say(save, brumo("Wer wartet … ist nie allein. Denn er denkt an jemanden.", "love"));
      return go(giveItem(addFlag(save, "k2-done"), "taschenuhr"), { travel: "veyra", glitch: true },
        elara("Bevor ihr geht. Nimm sie, Kind.", "love"), narrate("Elara legt dir ihre Taschenuhr in die Hand."), elara("Sie geht immer richtig. Auch wenn alles andere falsch geht.", "love"),
        brumo("Wer wartet … ist nie allein. Komm wieder … kleiner Fuchs.", "love"),
        narrate("Brumo hebt euch beide auf seine Hand und trägt euch über die Brücke – bis zu einem Riss, hinter dem Laternen leuchten."));
    } }),
  // The three shards show only once Elara has explained the rifts: woken too early, Brumo would take her away from her workshop.
  H({ id: "j-flower", place: "auralis-bridge", x: .47, y: .51, display: { x: .43, y: .29 }, name: "Verwelkte Blume", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis") && hasFlag(save, "brumo-met") && hasFlag(save, "elara-told") && !everHad(save, "splitter-blume"),
    interact: save => say(save, felice("Eine verwelkte Blume auf Brumos Schulter. Sie sieht aus, als wäre sie aus der Zeit gefallen.")),
    accepts: { sanduhr: save => say(giveItem(save, "splitter-blume"), narrate("Der Sand fließt nach oben. Die Blume blüht auf – und im Blütenkelch liegt ein leuchtender Splitter."), narrate("Darin: ein Mädchen mit Zahnrädern im Haar schenkt einem Golem eine Blume.")) } }),
  H({ id: "j-inscription", place: "auralis-bridge", x: .62, y: .37, display: { x: .665, y: .29 }, name: "Verwitterte Inschrift", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis") && hasFlag(save, "brumo-met") && hasFlag(save, "elara-told"),
    interact: save => everHad(save, "splitter-abschied") ? evidence(save, "ev-inschrift", felice("„E + B“. Und darunter: „Wer wartet, ist nie allein.“")) : say(save, felice("Eine Inschrift am Brückenpfeiler, so verwittert, dass man nichts mehr lesen kann.")),
    accepts: { sanduhr: save => everHad(save, "splitter-abschied") ? say(save, felice("Die Inschrift ist schon lesbar.")) : evidence(giveItem(save, "splitter-abschied"), "ev-inschrift", narrate("Der Sand fließt zurück. Die Buchstaben werden wieder scharf: „E + B“ – und darunter, in Mädchenschrift: „Wer wartet, ist nie allein.“"), narrate("Aus einer Ritze fällt ein Splitter: dasselbe Mädchen, älter, winkt von der Brücke – „Ich komme zurück!“")) } }),
  H({ id: "j-lantern", place: "auralis-bridge", x: .52, y: .61, display: { x: .565, y: .59 }, name: "Erloschene Laterne", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis") && hasFlag(save, "brumo-met") && hasFlag(save, "elara-told") && !everHad(save, "splitter-warten"),
    interact: save => say(save, felice("Eine erloschene Laterne am Brückenrand. Kalt, als wäre sie seit Jahren aus.")),
    accepts: { sanduhr: save => say(giveItem(save, "splitter-warten"), narrate("Der Sand fließt zurück. Die Laterne brennt wieder – und darunter liegt ein Splitter."), narrate("Darin: Brumo allein auf der Brücke, Schnee auf den Schultern. Jahr um Jahr.")) } }),
  H({ id: "j-elara-bridge", place: "auralis-bridge", x: .28, y: .50, name: "Elara", kind: "person", art: "elara", visible: save => inChapter(save, "auralis") && hasFlag(save, "brumo-awake"),
    interact(save) {
      if (!hasFlag(save, "reunion")) return go(addFlag(save, "reunion"), { film: "wiedersehen" },
        narrate("Elara ist mitgekommen. Sie bleibt stehen. Brumo sieht sie an – und erkennt sie nicht. Eine alte Frau."),
        elara("Brumo. Du hast immer gesagt, ich trage die Zeit im Haar.", "sad"),
        narrate("Pause. Brumos Hand senkt sich, ganz langsam, bis sie vor Elara liegt. Wie früher."),
        brumo("… Du bist … zurückgekommen.", "love"), elara("Ich habe nie aufgehört, zurückzukommen. Ich war nur sehr, sehr langsam.", "love"),
        narrate("Du siehst Yuki an. Yuki sieht weg."),
        elara("Ich war siebzehn. Auf meiner Seite der Brücke lief die Zeit schneller. Für ihn vergingen Tage, für mich ein ganzes Leben.", "sad"));
      if (hasFlag(save, "k2-night")) return say(save, elara("Brumo trägt euch, wenn ihr bereit seid. Er hat sehr lange geübt, geduldig zu sein.", "love"));
      return say(save, elara(hasFlag(save, "bridge-built") ? "Bleibt heute Nacht auf der Brücke. Von hier sieht man das Sternbild des Fuchses." : "Die Worte auf den Steinen – ich habe sie als Mädchen in den Pfeiler geritzt.", "thoughtful"));
    } }),
  H({ id: "j-stones", place: "auralis-bridge", x: .71, y: .31, display: { x: .84, y: .22 }, name: "Schwebende Brückensteine", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis") && hasFlag(save, "brumo-awake") && !solved(save, "j-bruecke"),
    interact: save => !hasFlag(save, "reunion") ? say(save, felice("Fünf Steine schweben neben der zerbrochenen Brücke. Allein bewege ich die nie.")) : open(save, "j-bruecke", narrate("Brumo streckt die Hände aus. Auf jedem Stein steht ein Wort.")) }),
  H({ id: "j-sky", place: "auralis-bridge", x: .71, y: .31, display: { x: .72, y: .12 }, name: "Der Sternenhimmel", kind: "item", art: NOWHERE, visible: save => inChapter(save, "auralis") && solved(save, "j-bruecke") && !solved(save, "j-sternbild"),
    interact: save => open(save, "j-sternbild", narrate("Ihr liegt auf der neuen Brücke. Über und unter euch nur Sterne. Sieben davon pulsieren im Takt der Sanduhr.")) }),
  H({ id: "j-piko-bridge", place: "auralis-bridge", x: .30, y: .64, name: "Piko", kind: "person", art: "piko", visible: save => inChapter(save, "auralis") && solved(save, "j-bruecke"),
    interact: save => hasFlag(save, "piko-met") ? say(save, piko("Piko hat Seile, Laternen, Sternbonbons. Und Geduld. Viel Geduld. Für Butterkekse gibt es Tipps.", "happy")) : say(addFlag(save, "piko-met"),
      narrate("Am Brückenende sitzt plötzlich ein Roter Panda mit Rucksack, Markise und Monokel."),
      piko("Piko grüßt! Piko hat Seile, Laternen, Sternbonbons und eine Karte nach Veyra, die Piko heute ausnahmsweise nicht verkauft. Morgen vielleicht."),
      yuki("…", "surprised"), piko("Hm. Piko kennt dich. Du warst kleiner. Und lauter.", "thoughtful"), yuki("Felice. Lass uns gehen. Jetzt.", "sad")),
    accepts: { kekse: pikoHint } }),
  /* ---- Kapitel 3: Veyra ---- */
  H({ id: "j-lia", place: "veyra", x: .33, y: .45, name: "Die Bäckerin", kind: "person", art: "veyra-lia", visible: save => inChapter(save, "veyra"),
    interact: save => hasFlag(save, "k3-truth") ? say(save, lia("Sternbrot für alle! Ich weiß wieder, wie es geht – und für wen.", "happy")) : hasFlag(save, "names-back") ? say(save, lia(everHad(save, "sternbrot") ? "Lia. Ich heiße Lia. Und ich backe wieder." : "Lia. Ich heiße Lia. Ich weiß nur nicht mehr, wie mein Sternbrot ging. Irgendetwas Glitzerndes fehlt …", "thoughtful")) : say(save, line("Die Bäckerin", "Weißt du, wem diese Bäckerei gehört? Es riecht nach mir. Glaube ich.", "thoughtful", { art: "veyra-lia" })),
    accepts: { sternenstaub: save => !hasFlag(save, "names-back") ? say(save, felice("Sie weiß nicht einmal ihren Namen. Erst das.")) : say(giveItem(consumeItem(save, "sternenstaub"), "sternbrot"), narrate("Lia hält den Sternenstaub ins Licht. Ihre Augen werden groß."), lia("Das Rezept! Eine Prise Sternenstaub, und der Teig geht auf wie der Himmel nach dem Regen.", "happy"), narrate("Wenig später drückt sie dir ein warmes Brot in die Hände."), lia("Das erste Sternbrot seit Jahren. Für dich.", "love")) } }),
  H({ id: "j-tobi", place: "veyra", x: .36, y: .56, name: "Das Kind", kind: "person", art: "veyra-tobi", visible: save => inChapter(save, "veyra"),
    interact: save => hasFlag(save, "k3-truth") ? say(save, tobi("Papa hat mich den ganzen Abend getragen! Den GANZEN Abend!", "laughing")) : hasFlag(save, "names-back") ? say(save, tobi(everHad(save, "murmel") ? "Tobi! Ich heiße Tobi. Danke für den Keks!" : "Tobi! Ich heiße Tobi. Und ich hatte seit immer nichts Süßes.", "happy")) : say(save, line("Das Kind", "Ich weiß nicht, wo ich wohne. Weißt du es?", "sad", { art: "veyra-tobi" })),
    accepts: { kekse: save => !hasFlag(save, "names-back") ? say(save, felice("Er sieht aus, als wüsste er gar nicht, was ein Keks ist. Erst braucht er seinen Namen.")) : everHad(save, "murmel") ? say(save, tobi("Noch einer? … Nein. Mama sagt, einer reicht. Ich weiß wieder, dass sie das sagt!", "happy")) : say(giveItem(save, "murmel"), tobi("Ein Keks! Für mich?", "surprised"), narrate("Er isst ihn in drei Bissen und hält dir dann etwas hin: eine Glasmurmel mit einem kleinen Stern darin."), tobi("Tausch. Ist gerecht.", "happy")) } }),
  H({ id: "j-jonas", place: "veyra", x: .78, y: .58, name: "Der Lampenanzünder", kind: "person", art: "veyra-jonas", visible: save => inChapter(save, "veyra"),
    interact: save => hasFlag(save, "names-back") ? say(save, jonas(hasFlag(save, "k3-truth") ? "Tobi. Mein Tobi. Wie konnte ich nur …" : "Jonas. Ich zünde die Laternen an. Und der Junge da … er fühlt sich an wie meiner.", "love")) : say(save, line("Der Lampenanzünder", "Ich zünde jeden Abend alle Laternen an. Ich weiß nur nicht mehr, für wen.", "sad", { art: "veyra-jonas" })) }),
  H({ id: "j-anselm", place: "veyra", x: .64, y: .74, name: "Der alte Mann", kind: "person", art: "veyra-anselm", visible: save => inChapter(save, "veyra"),
    interact: save => hasFlag(save, "k3-truth") ? say(save, anselm("Mira! Sie hieß Mira! Ich weiß wieder, wie sie gelacht hat!", "laughing")) : hasFlag(save, "names-back") ? say(save, anselm("Anselm. Und ich suche jemanden. Ich weiß nur nicht mehr, wen.", "sad")) : say(save, line("Der alte Mann", "Ich suche jemanden. Jeden Abend. Ich weiß nur nicht mehr, wen.", "sad", { art: "veyra-anselm" })) }),
  H({ id: "j-sign", place: "veyra", x: .26, y: .42, display: { x: .22, y: .29 }, name: "Namensschild der Bäckerei", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra"),
    interact: save => evidence(save, "ev-namensschild", felice("Ein Namensschild über den Broten, voller Mehl. Lesbar ist nur noch „…ia“.")) }),
  H({ id: "j-letter-well", place: "veyra", x: .60, y: .52, display: { x: .56, y: .48 }, name: "Brief am Brunnenrand", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra"),
    interact: save => evidence(save, "ev-brief-tobi", felice("Ein gefalteter Brief, zwischen die Steine des Brunnenrands geklemmt: „Für Papa – von Tobi.“"), yuki("Jemand hat ihn nie abgeholt.", "sad")) }),
  H({ id: "j-chalk", place: "veyra", x: .27, y: .70, display: { x: .18, y: .66 }, name: "Kreidebild", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra"),
    interact: save => evidence(save, "ev-kreide", felice("Ein Kreidebild an der Wand: ein Kind auf den Schultern eines Mannes mit einer Laternenstange. Daneben: „Tobi + Papa Jonas“.")) }),
  H({ id: "j-hook", place: "veyra", x: .70, y: .41, display: { x: .74, y: .30 }, name: "Lampenhaken", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra"),
    interact: save => evidence(save, "ev-haken", felice("In den Lampenhaken am Haus des alten Mannes ist etwas eingeritzt: „Anselm & Mira“."), narrate("Der Kater auf der Mauer gähnt. Sein Halsband: „Miras Kater“. Er ist der Einzige hier, der sich auskennt.")) }),
  H({ id: "j-well", place: "veyra", x: .47, y: .585, display: { x: .49, y: .42 }, name: "Dorfbrunnen", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra") && !solved(save, "j-brunnen"),
    interact(save) {
      if (!solved(save, "j-namen")) return ["ev-namensschild", "ev-brief-tobi", "ev-kreide", "ev-haken"].every(id => hasEvidence(save, id)) ? open(save, "j-namen", felice("Vier Menschen, vier Namen. Ich glaube, ich weiß, wer wer ist.")) : say(save, narrate("Am Brunnen stehen vier Menschen, die nicht wissen, wie sie heißen."), felice("Jeder Gegenstand auf dem Platz gehört zu jemandem. Ich sehe mich um."));
      if (!hasItem(save, "karte")) return say(save, felice("Der Brunnen ist tief und still. Piko meinte, die Erinnerungen der Stadt sind darunter – und nur seine Karte zeigt den Weg."));
      return open(save, "j-brunnen", narrate("Du wirfst einen Stein hinein. Das Wasser antwortet mit Tönen."));
    } }),
  H({ id: "j-piko-market", place: "veyra-market", x: .62, y: .60, name: "Piko", kind: "person", art: "piko", visible: save => inChapter(save, "veyra") && !hasFlag(save, "k3-truth"),
    interact(save) {
      if (!hasFlag(save, "piko-market-met")) return say(addFlag(save, "piko-market-met"),
        piko("Piko hat geahnt, dass ihr kommt. Piko hat sogar aufgeräumt. Fast."),
        piko("Die Erinnerungen dieser Stadt sind nicht weg. Jemand hat sie mitgenommen. In ein Archiv unter dem Brunnen.", "thoughtful"),
        piko("Den Weg zeigt nur Pikos Karte. Und Piko verkauft sie nicht. Piko tauscht sie – gegen etwas, das niemand verkaufen würde."),
        narrate("In Pikos Rucksack blitzt etwas Goldenes: ein kleines Glöckchen. Yuki sieht es auch. Er wird ganz still."), piko("Nicht zu verkaufen.", "neutral"));
      if (solved(save, "j-tausch")) return say(save, piko("Die Karte gehört euch. Piko hat nur … etwas im Auge. Immer noch.", "sad"));
      return say(save, piko("Etwas, das niemand verkaufen würde. Piko wartet. Piko ist sehr gut im Warten.", "thoughtful"));
    },
    accepts: {
      sternbrot: save => !hasFlag(save, "piko-market-met") ? say(save, felice("Erst sollte ich hören, was Piko will.")) : say(solveInWorld(save, "j-tausch"),
        piko("Das ist … ein Brot.", "surprised"), felice("Das erste, das Lia wieder backen konnte. Das würde niemand verkaufen.", "love"),
        piko("…", "sad"), piko("… Piko hat da etwas im Auge. Nimm die Karte.", "sad"), narrate("Neu in der Tasche: Pikos Karte. „Der Brunnen öffnet sich nur für ein Lied.“")),
      kekse: pikoHint,
    } }),
  H({ id: "j-haendlerin", place: "veyra-market", x: .45, y: .37, name: "Laternenhändlerin", kind: "person", art: "veyra-haendlerin", visible: save => inChapter(save, "veyra"),
    interact: save => say(save, haendlerin(everHad(save, "sternenstaub") ? "Meine Sternlaterne leuchtet wieder. Und ich weiß wieder, wer sie mir geschenkt hat." : "Meiner Sternlaterne fehlt ihr Herz. Ein kleines, rundes Licht. Ich finde es nicht mehr.", "thoughtful")),
    accepts: { murmel: save => !hasFlag(save, "names-back") ? say(save, felice("Sie sieht durch mich hindurch. Erst müssen die Namen zurück.")) : say(giveItem(consumeItem(save, "murmel"), "sternenstaub"), haendlerin("Das Herz meiner Laterne! Ein Stern in einer Murmel – genau so war es!", "happy"), narrate("Sie füllt dir ein kleines Glas mit Sternenstaub ab."), haendlerin("Für dich. Es glitzert ein bisschen zu sehr für eine Laterne.", "happy")) } }),
  H({ id: "j-stalls", place: "veyra-market", x: .44, y: .78, display: { x: .18, y: .78 }, name: "Kartenstand", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra"),
    interact: save => say(save, felice("Karten von Orten, die es nicht gibt. Oder nicht mehr gibt."), yuki("Elyndra ist auf keiner drauf. Natürlich nicht.", "sad")) }),
  H({ id: "j-note-chronist", place: "veyra-archive", x: .30, y: .75, name: "Ein Zettel", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra"),
    interact: save => evidence(save, "ev-zettel", felice("Ein Zettel in feiner, alter Schrift: „Veyra – genommen in der Nacht des Risses.“")) }),
  H({ id: "j-desk", place: "veyra-archive", x: .50, y: .70, display: { x: .50, y: .55 }, name: "Pult mit Uhrzeigern", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra") && !solved(save, "j-archiv"),
    interact: save => open(save, "j-archiv", felice("Ein Pult mit drehbaren Zeigern. Es will eine Uhrzeit.")) }),
  H({ id: "j-felice-book", place: "veyra-archive", x: .72, y: .72, name: "02:17 – Felice", kind: "item", art: NOWHERE, visible: save => inChapter(save, "veyra") && solved(save, "j-archiv"),
    interact: save => say(save, narrate("Ein schmales Buch mit deinem Namen. Die ersten Seiten: dein Zimmer, ein Fuchs, ein Butterkeks."), felice("Das sind meine letzten Tage. Aufgeschrieben. Als wären sie schon vorbei.", "sad")) }),
  H({ id: "j-chronist", place: "veyra-archive", x: .50, y: .42, name: "Der Chronist", kind: "person", art: "chronist", visible: save => inChapter(save, "veyra") && solved(save, "j-archiv") && !hasFlag(save, "k3-truth"),
    interact: save => go(addEvidence(addFlag(save, "k3-truth"), "ev-henrik"), { letter: "henrik-buch" },
      narrate("Uhrzeiger schwirren auf. Eine Gestalt in Kapuze und Maske steht zwischen dir und dem Regal."),
      chronist("Du solltest nicht hier sein. Du solltest zu Hause sein. Jede Stunde hier ist eine Seite mehr in diesem Buch – und eine Seite weniger in deinem Leben."),
      felice("Sie haben einer ganzen Stadt die Erinnerungen weggenommen!", "surprised"),
      chronist("Ich habe sie gerettet. Die Risse hätten sie gefressen. Hier sind sie sicher. Hier vergisst niemand."),
      felice("Doch. Die da oben vergessen. Da steht ein Mann, der seine Frau sucht und nicht mal mehr weiß, wie sie hieß.", "sad"),
      narrate("Auf dem Pult des Chronisten liegt ein kleines, abgegriffenes Buch. Du schlägst es auf.")) }),
  H({ id: "j-piko-village", place: "veyra", x: .55, y: .80, name: "Piko", kind: "person", art: "piko", visible: save => decided(save, 2) && (inChapter(save, "veyra") || inChapter(save, "elyndra") && !hasFlag(save, "arrived-elyndra")),
    interact: save => go(addFlag(save, "k3-done"), { travel: "elyndra-forest", glitch: true },
      piko("Ihr wollt nach Elyndra.", "thoughtful"), narrate("Piko klappt einen Riss auf wie eine Zeltplane. Dahinter: kaltes, blaues Licht und reglose Bäume."),
      piko("Piko kommt mit. Nicht wegen euch. Wegen … Geschäften.", "shy")) }),
  /* ---- Kapitel 4: Elyndra ---- */
  H({ id: "j-kiri", place: "elyndra-forest", x: .60, y: .67, name: "Kiri", kind: "person", art: "fox", visible: save => inChapter(save, "elyndra"), look: () => "frozen",
    interact: save => frozenFox(save, "fox-kiri", narrate("Ein junger Fuchs, mitten im Sprung erstarrt."), yuki("Das ist Kiri. Der hat mir immer die Beeren geklaut.", "sad")) }),
  H({ id: "j-foxes", place: "elyndra-forest", x: .42, y: .79, name: "Zwei Fuchsjunge", kind: "person", art: "fox", visible: save => inChapter(save, "elyndra"), look: () => "frozen",
    interact: save => frozenFox(save, "fox-spiel", narrate("Zwei Junge, mitten im Spielen erstarrt. Eins hat die Pfote noch in der Luft."), yuki("Fangen. Sie haben immer Fangen gespielt. Ich war immer dran.", "sad")) }),
  H({ id: "j-foxmother", place: "elyndra-forest", x: .67, y: .81, name: "Eine Füchsin", kind: "person", art: "fox", visible: save => inChapter(save, "elyndra"), look: () => "frozen",
    interact: save => frozenFox(save, "fox-mutter", narrate("Eine Mutter, die ein Junges zudeckt. Mitten in der Bewegung."), narrate("Du legst Yuki die Hand auf den Kopf. Kein Witz von Yuki. Zum ersten Mal.")) }),
  H({ id: "j-stone", place: "elyndra-forest", x: .33, y: .61, display: { x: .26, y: .58 }, name: "Stein mit Kinderreim", kind: "item", art: NOWHERE, visible: save => inChapter(save, "elyndra"),
    interact: save => evidence(save, "ev-reim", felice("In den Stein ist ein Kinderreim geritzt: „Stern oben, Mond links, Herz in der Mitte, Sonne unten rechts.“"), yuki("Das haben wir gespielt! Mit Pilzen. Wer zuerst das Muster hat, darf die letzte Beere.", "happy")) }),
  H({ id: "j-mushrooms", place: "elyndra-forest", x: .30, y: .77, display: { x: .13, y: .82 }, name: "Lichtung der Glühpilze", kind: "item", art: NOWHERE, visible: save => inChapter(save, "elyndra") && !solved(save, "j-pilze"),
    interact: save => hasEvidence(save, "ev-reim") ? open(save, "j-pilze", felice("Neun Gruppen Glühpilze. Mit der Sanduhr leuchtet eine Gruppe oder erlischt.")) : say(save, felice("Glühpilze, manche verwelkt, manche noch Sporen. Sie sind in der Zeit stecken geblieben."), yuki("Da war ein Spiel. Der Stein am Weg weiß es noch.", "thoughtful")) }),
  H({ id: "j-stream", place: "elyndra-forest", x: .50, y: .565, display: { x: .56, y: .50 }, name: "Der stille Bach", kind: "item", art: NOWHERE, visible: save => inChapter(save, "elyndra") && !solved(save, "j-bach"),
    interact: save => solved(save, "j-pilze") ? open(save, "j-bach", narrate("Der Bach steht still. Die Brücke darüber dreht sich in einer Zeitschleife: Wer sie betritt, läuft auf der Stelle.")) : say(save, felice("Die Brücke dreht sich in einer Zeitschleife. Und im Dunkeln sehe ich keine Trittsteine.")) }),
  H({ id: "j-piko-gate", place: "elyndra-forest", x: .68, y: .36, name: "Piko", kind: "person", art: "piko", visible: save => inChapter(save, "elyndra") && solved(save, "j-bach") && !hasFlag(save, "gate-open"),
    interact: save => hasFlag(save, "bell-given") ? say(save, piko("Das Tor. Piko hat es noch nie offen gesehen.", "thoughtful")) : go(addEvidence(addFlag(save, "bell-given"), "ev-wiegenlied"), { letter: "wiegenlied" },
      narrate("Am Tempeltor wartet Piko schon – über seine Abkürzung. Er stellt den Rucksack ab, kramt lange – und nimmt das goldene Glöckchen heraus."),
      yuki("Das war Mamas. Ich hab es dir für eine Tüte Sternbonbons gegeben. Ich war fünf. Ich hab mich jeden Tag dafür …", "sad"),
      piko("Piko weiß. Piko hat jeden Tag reingeschaut, ob es noch glänzt.", "love"),
      narrate("Er legt es Yuki um."), piko("Piko verkauft keine Dinge, die jemandem gehören. Piko hat nur … aufgepasst.", "love"),
      felice("Was willst du dafür?"), piko("Nichts. Einmal im Leben nichts. Schreib das bitte nicht auf, das ruiniert Pikos Ruf.", "shy")) }),
  H({ id: "j-gate", place: "elyndra-forest", x: .80, y: .33, display: { x: .86, y: .19 }, name: "Das Tempeltor", kind: "item", art: NOWHERE, visible: save => inChapter(save, "elyndra") && !solved(save, "j-tor"),
    interact: save => hasFlag(save, "bell-given") ? open(save, "j-tor", felice("Vier Mulden. Stern, Mond, Herz, Sonne. Diesmal mit dem ganzen Lied.")) : say(save, felice("Vier leere Mulden. Stern, Mond, Herz und Sonne. Das Herz kenne ich noch gar nicht.")) }),
  H({ id: "j-lumi", place: "elyndra-temple", x: .35, y: .52, name: "Lumi", kind: "person", art: "lumi", visible: save => inChapter(save, "elyndra", "heimkehr", "epilog"), look: save => endingChosen(save) ? "glow" : "frozen",
    interact: save => endingChosen(save) ? say(save, lumi("Du hast ihn nach Hause gebracht. Danke, dass du geblieben bist, bis zum Ende.")) : say(save, narrate("Eine große Füchsin mit Rautenzeichen auf der Stirn, im Licht des Ankers erstarrt."), yuki("Mama.", "sad")) }),
  H({ id: "j-henrik", place: "elyndra-temple", x: .66, y: .48, name: "Henrik", kind: "person", art: "henrik", visible: save => hasFlag(save, "arrived-temple") && (inChapter(save, "elyndra") || !hasFlag(save, "arrived-portal")),
    interact(save) {
      if (endingChosen(save)) return go(save, { travel: "elyndra-portal" }, henrik("Komm. Ich bringe dich zum Portal.", "love"));
      if (!save.fragments.includes("tf-zuhause")) return say(addFragment(save, "tf-zuhause"),
        henrik("Darf ich dich etwas fragen, Felice? Was würdest du am meisten vermissen – wenn sie dich vergessen?"),
        felice("Elias. Mama. Unseren Weihnachtstisch, an dem wir acht waren.", "love"),
        felice("Dass ich nach Hause komme, und jemand weiß, wer ich bin.", "love"),
        narrate("Deine Antwort wird Licht. Es formt sich zu einem dritten Zeitfragment."),
        narrate(`Zeitfragment „${BEYOND_FRAGMENTS[2].title}“: ${BEYOND_FRAGMENTS[2].text}`),
        henrik("Bewahr das gut. Ich hatte niemanden mehr, der mich so erwartet hat.", "sad"));
      return say(save, henrik("Ich habe so lange aufgeschrieben. Jetzt will ich einmal zusehen.", "thoughtful"));
    } }),
  H({ id: "j-elara-temple", place: "elyndra-temple", x: .25, y: .62, name: "Elara", kind: "person", art: "elara", visible: save => hasFlag(save, "arrived-temple") && inChapter(save, "elyndra"),
    interact: save => say(save, elara("Durch einen kleinen Riss! Brumo hat ihn aufgehalten. Er sagt, wer wartet, darf auch mal hinterherkommen.", "laughing")) }),
  H({ id: "j-brumo-temple", place: "elyndra-temple", x: .75, y: .66, name: "Brumo", kind: "person", art: "brumo-awake", visible: save => hasFlag(save, "arrived-temple") && inChapter(save, "elyndra"),
    interact: save => say(save, brumo("Alle … sind da.", "love")) }),
  H({ id: "j-piko-temple", place: "elyndra-temple", x: .40, y: .74, name: "Piko", kind: "person", art: "piko", visible: save => hasFlag(save, "arrived-temple") && inChapter(save, "elyndra"),
    interact: save => say(save, piko("Piko ist nur wegen der Geschäfte hier. Piko weint nicht. Das ist Tempelstaub.", "sad")), accepts: { kekse: pikoHint } }),
  H({ id: "j-anchor", place: "elyndra-temple", x: .50, y: .60, display: { x: .50, y: .37 }, name: "Der Zeitanker", kind: "item", art: NOWHERE, visible: save => inChapter(save, "elyndra") && !solved(save, "j-anker"),
    interact: save => save.fragments.includes("tf-zuhause") ? open(save, "j-anker", narrate("Ein Kristall, groß wie ein Haus, mit einem schwarzen Sprung quer hindurch. Darunter das Zifferblatt mit zwölf Mulden.")) : say(save, felice("Der Anker braucht gelebte Zeit. Zwei Zeitfragmente habe ich. Henrik will mir etwas sagen …")) }),
  /* ---- Heimkehr ---- */
  H({ id: "j-portal", place: "elyndra-portal", x: .50, y: .62, display: { x: .50, y: .30 }, name: "Das Portal nach Hause", kind: "item", art: NOWHERE, visible: save => endingChosen(save) && !hasFlag(save, "arrived-home"),
    interact: save => go(save, { travel: "bedroom", glitch: true }, narrate("Hinter dem Portal: ein Zimmer, ein Bett, ein Wecker. Du trittst hindurch.")) }),
  H({ id: "j-star", place: "bedroom", x: .265, y: .71, name: "Ein neuer Stern", kind: "item", art: "adv:star", display: { x: .23, y: .60 }, visible: save => hasFlag(save, "ending-a") && hasFlag(save, "arrived-home"), look: () => "glow",
    interact: save => go(save, save.completedAt ? {} : { cutscene: "credits" }, narrate("Du öffnest das Fenster. Am Himmel blinkt ein neuer Stern, genau über dem Haus – im Takt einer Sanduhr."), felice("Gute Nacht, Yuki.", "love"), narrate("Der Stern blinkt zweimal. Eindeutig zweimal.")) }),
  H({ id: "j-yuki-bed", place: "bedroom", x: .40, y: .455, display: { x: .385, y: .30 }, name: "Yuki", kind: "person", art: "yuki", visible: save => hasFlag(save, "ending-b") && hasFlag(save, "arrived-home"),
    interact: save => go(save, save.completedAt ? {} : { cutscene: "credits" }, yuki("Ich hab nicht geschlafen. Ich hab meditiert.", "laughing"), felice("Du hast alle Kekse gegessen.", "happy"), yuki("Meditation macht hungrig.", "laughing"), narrate("Am Fensterrahmen, neben „H. 1926“, steht frisch eingeritzt: „F. + Y.“")) }),
];

/* ---------------------------------------------------------------- Aufgaben */

const task = (id: string, label: string, done: Task["done"], place?: Place, target?: string): Task => ({ id, label, done, ...(place ? { place } : {}), ...(target ? { target } : {}) });
const shardsFound = (save: AdventureSave) => SHARDS.every(shard => everHad(save, shard));
export const BEYOND_TASKS: Record<BeyondChapter, Task[]> = {
  nacht: [
    task("t-light", "Mach Licht – die Nachttischlampe steht neben dem Bett", lightOn, "bedroom", "j-lamp-night"),
    task("t-tracks", "Untersuche die leuchtenden Spuren auf dem Boden", save => hasFlag(save, "footprints-seen"), "bedroom", "j-footprints"),
    task("t-bed", "Sieh unter dem Bett nach", save => hasFlag(save, "bed-checked"), "bedroom", "j-bed"),
    task("t-lure", "Lock das Wesen unter dem Bett mit etwas Essbarem hervor (Schublade am Schminktisch)", save => hasFlag(save, "yuki-out"), "bedroom", "j-drawer"),
    task("t-heal", "Versorge Yukis Pfote: erst säubern (Taschentuch + Wasser), dann verbinden (Truhe)", save => hasFlag(save, "yuki-healed"), "bedroom", "j-yuki"),
    task("t-lamps", "Bring alle drei Lampen zum Leuchten", save => hasFlag(save, "floor-lamp-fixed") && hasFlag(save, "desk-lamp-on"), "bedroom", "j-floorlamp"),
    task("t-sigil", "Mach das Zeichen an der Wand sichtbar", save => solved(save, "j-licht"), "bedroom", "j-sigil"),
    task("t-collar", "Stell die Sanduhr an Yukis Halsband ein (frag Yuki nach dem Lied)", save => solved(save, "j-halsband"), "bedroom", "j-yuki"),
    task("t-promise", "Antworte Yuki", save => decided(save, 0), "bedroom", "j-yuki"),
    task("t-portal", "Geh mit Yuki durch den Spiegel", save => hasFlag(save, "k1-done"), "bedroom", "j-mirror"),
  ],
  auralis: [
    task("t-a-elara", "Finde die Uhrmacherin in ihrer Werkstatt", save => hasFlag(save, "elara-met"), "auralis-workshop", "j-elara"),
    task("t-a-hourglass", "Probiere die Sanduhr aus: die Tasse zurück, den Samen vor", save => hasFlag(save, "cup-fixed") && hasFlag(save, "seed-bloomed"), "auralis-workshop", "j-cup"),
    task("t-a-told", "Hör dir an, was Elara über die Risse weiß", save => hasFlag(save, "elara-told"), "auralis-workshop", "j-elara"),
    task("t-a-gear", "Repariere das verbogene Zahnrad auf der Werkbank", save => hasFlag(save, "gear-fixed"), "auralis-workshop", "j-bench"),
    task("t-a-clock", "Bring die astronomische Uhr zum Laufen", save => solved(save, "j-zahnrad"), "auralis-workshop", "j-astro"),
    task("t-a-brumo", "Sprich mit dem Golem an der Brücke", save => hasFlag(save, "brumo-met"), "auralis-bridge", "j-brumo"),
    task("t-a-shards", "Finde Brumos drei Erinnerungssplitter – mit der Sanduhr", shardsFound, "auralis-bridge", "j-flower"),
    task("t-a-core", "Setz Brumos Erinnerungskern zusammen", save => solved(save, "j-kern"), "auralis-bridge", "j-brumo"),
    task("t-a-reunion", "Sprich mit Elara an der Brücke", save => hasFlag(save, "reunion"), "auralis-bridge", "j-elara-bridge"),
    task("t-a-bridge", "Bau mit Brumo die schwebende Brücke", save => solved(save, "j-bruecke"), "auralis-bridge", "j-stones"),
    task("t-a-stars", "Finde das Sternbild des Fuchses", save => solved(save, "j-sternbild"), "auralis-bridge", "j-sky"),
    task("t-a-night", "Sprich mit Yuki unter den Sternen", save => decided(save, 1), "auralis-bridge", "j-yuki"),
    task("t-a-leave", "Lass dich von Brumo über die Brücke tragen", save => hasFlag(save, "k2-done"), "auralis-bridge", "j-brumo"),
  ],
  veyra: [
    task("t-v-clues", "Finde heraus, wem die Dinge auf dem Dorfplatz gehören", save => ["ev-namensschild", "ev-brief-tobi", "ev-kreide", "ev-haken"].every(id => hasEvidence(save, id)), "veyra", "j-sign"),
    task("t-v-names", "Gib den vier Vergessenen am Brunnen ihre Namen zurück", save => solved(save, "j-namen"), "veyra", "j-well"),
    task("t-v-piko", "Sprich mit Piko auf dem Nachtmarkt", save => hasFlag(save, "piko-market-met"), "veyra-market", "j-piko-market"),
    task("t-v-trade", "Tausch dich bis zu Pikos Karte hoch – fang mit einem Keks an", save => solved(save, "j-tausch"), "veyra", "j-tobi"),
    task("t-v-well", "Bring den Brunnen zum Singen", save => solved(save, "j-brunnen"), "veyra", "j-well"),
    task("t-v-archive", "Öffne im Archiv das Buch von Veyra", save => solved(save, "j-archiv"), "veyra-archive", "j-desk"),
    task("t-v-chronist", "Stell dich dem Chronisten", save => hasFlag(save, "k3-truth"), "veyra-archive", "j-chronist"),
    task("t-v-yuki", "Sprich mit Yuki", save => decided(save, 2), "veyra-archive", "j-yuki"),
    task("t-v-leave", "Folge Piko nach Elyndra", save => hasFlag(save, "k3-done"), "veyra", "j-piko-village"),
  ],
  elyndra: [
    task("t-e-stone", "Lies den Stein am Weg", save => hasEvidence(save, "ev-reim"), "elyndra-forest", "j-stone"),
    task("t-e-path", "Bring die Glühpilze zum Leuchten", save => solved(save, "j-pilze"), "elyndra-forest", "j-mushrooms"),
    task("t-e-stream", "Überquere den stillen Bach", save => solved(save, "j-bach"), "elyndra-forest", "j-stream"),
    task("t-e-piko", "Sprich mit Piko am Tempeltor", save => hasFlag(save, "bell-given"), "elyndra-forest", "j-piko-gate"),
    task("t-e-gate", "Öffne das Tempeltor", save => solved(save, "j-tor"), "elyndra-forest", "j-gate"),
    task("t-e-temple", "Betritt den Tempel", save => hasFlag(save, "arrived-temple"), "elyndra-temple"),
    task("t-e-henrik", "Beantworte Henriks Frage", save => save.fragments.includes("tf-zuhause"), "elyndra-temple", "j-henrik"),
    task("t-e-anchor", "Leg die gelebte Zeit in den Zeitanker", save => solved(save, "j-anker"), "elyndra-temple", "j-anchor"),
    task("t-e-choice", "Yuki will dir etwas sagen. Geh zu ihm.", endingChosen, "elyndra-temple", "j-yuki"),
  ],
  heimkehr: [
    task("t-h-portal", "Geh durch das Portal nach Hause", save => hasFlag(save, "arrived-home"), "elyndra-portal", "j-portal"),
    task("t-h-home", "Sieh nach, was von dieser Nacht geblieben ist", save => Boolean(save.completedAt), "bedroom"),
  ],
  epilog: [],
};
export const BEYOND_SIDE_QUESTS: SideQuest[] = [
  { id: "sq-kekse", title: "Ein Keks in jeder Welt", text: "Gib Yuki in deinem Zimmer, auf Auralis, in Veyra und in Elyndra je einen Butterkeks (Tasche → in seiner Nähe benutzen).", progress: save => [["nacht", "auralis", "veyra", "elyndra"].filter(world => hasFlag(save, `keks-${world}`)).length, 4] },
  { id: "sq-fuechse", title: "Die Füchse von Elyndra", text: "Sieh dir im Leuchtwald alle drei erstarrten Füchse an.", progress: save => [FOXES.filter(id => hasFlag(save, id)).length, 3] },
];

/* ------------------------------------------------------------ Welt-Regeln */

const PLACES_OF_STORY: Place[] = ["bedroom", "auralis", "auralis-workshop", "auralis-bridge", "veyra", "veyra-market", "veyra-archive", "elyndra-forest", "elyndra-temple", "elyndra-portal"];

function arrive(moved: AdventureSave, place: Place): Outcome {
  let next = moved;
  const lines: Line[] = [];
  const first = (flag: string, ...content: Line[]) => { if (hasFlag(next, flag)) return; next = addFlag(next, flag); lines.push(...content); };
  if (place === "auralis" && hasFlag(next, "k1-done")) first("arrived-auralis",
    narrate("Ihr purzelt aus einem Riss in die Luft – und landet im Gras einer schwebenden Insel. Unter euch nur Wolken. Ein Blatt fällt nach oben."),
    yuki("Willkommen auf Auralis. Früher haben hier die Uhren der Welt getickt. Jetzt … stottern sie.", "thoughtful"),
    felice("Ich bin im Schlafanzug auf einer fliegenden Insel. Ich möchte das bitte schriftlich.", "surprised"),
    narrate("Aus einem schiefen Turm oben links steigt Rauch. Jemand ist da."));
  if (place === "veyra" && hasFlag(next, "k2-done")) first("arrived-veyra",
    narrate("Ein hübsches Dorf in der Dämmerung. Laternen, Blumenkästen. Die Menschen gehen umher und lächeln höflich – aber niemand kennt niemanden."),
    narrate("Eine Bäckerin fragt, wem die Bäckerei gehört. Ein Kind sitzt am Brunnen und weiß nicht, wo es wohnt. Nur der Kater auf der Mauer kennt sich aus."),
    yuki("Die Risse haben hier nicht die Zeit gefressen. Sondern das, was die Zeit hinterlassen hat.", "thoughtful"),
    felice("Yuki, bei mir zu Hause … in meiner Straße … wie heißt meine Straße?", "surprised"),
    felice("Yuki. Ich weiß nicht mehr, wie meine Straße heißt.", "sad"),
    yuki("Das … ist bestimmt nur Müdigkeit.", "sad"),
    narrate("Er weiß, dass es das nicht ist. In deinem Erinnerungsalbum werden die Seiten grau."));
  if (place === "veyra-archive") first("arrived-archive",
    narrate("Eine Wendeltreppe führt in eine unterirdische Bibliothek. Regale bis in die Dunkelheit, Millionen Bücher, jedes mit einer Uhrzeit auf dem Rücken."),
    narrate("Elaras Taschenuhr in deiner Tasche hört auf zu ticken. Du siehst nach: 02:17."),
    felice("Die Uhr, die immer richtig geht … bleibt hier unten stehen.", "surprised"));
  if (place === "veyra-archive" && !hasEvidence(next, "ev-taschenuhr")) next = addEvidence(next, "ev-taschenuhr");
  if (place === "veyra" && hasFlag(next, "k3-truth") && decided(next, 2)) first("veyra-celebrates",
    narrate("Oben auf dem Dorfplatz feiert Veyra. Anselm ruft „Mira!“ in den Himmel und lacht und weint gleichzeitig. Lia verteilt Sternbrot. Jonas trägt Tobi auf den Schultern."),
    narrate("Im Brunnenwasser spiegelt sich ein Licht, das zu dir gehört."),
    narrate(`Zeitfragment „${BEYOND_FRAGMENTS[1].title}“: ${BEYOND_FRAGMENTS[1].text}`),
    felice("Den hätte ich fast hergegeben. Ohne es zu merken.", "laughing"),
    narrate("Dein Erinnerungsalbum wird wieder farbig. Piko wartet am Rand des Platzes."));
  if (place === "veyra" && hasFlag(next, "veyra-celebrates")) next = addFragment(next, "tf-moment");
  if (place === "elyndra-forest" && hasFlag(next, "k3-done")) first("arrived-elyndra",
    narrate("Ein riesiger, nächtlicher Wald voller leuchtendem Moos. Kein Wind. Ein Glühwürmchen hängt reglos in der Luft."),
    narrate("Zwischen den Wurzeln: Zeitfüchse, mitten in der Bewegung erstarrt."),
    yuki("Das … das ist der Baum, unter dem wir gewohnt haben.", "sad"),
    piko("Piko geht vor zum Tempel. Piko kennt eine Abkürzung. Piko kennt immer eine Abkürzung.", "thoughtful"));
  // Der Tempel: Lumi, der Anker und Henrik ohne Maske erzählt die Szene „lumi“ (films.ts).
  let film: string | undefined;
  if (place === "elyndra-temple" && hasFlag(next, "gate-open") && !hasFlag(next, "arrived-temple")) {
    first("arrived-temple", narrate("Das Tor schwingt hinter euch zu. Drinnen ist es ganz still."), yuki("Felice … Ich glaube, sie ist hier.", "sad"));
    film = "lumi";
  }
  if (place === "elyndra-portal" && endingChosen(next)) first("arrived-portal",
    ...(hasFlag(next, "ending-b")
      ? [henrik("Ist das Fenster in deinem Zimmer noch offen?", "love"), felice("Immer.", "love")]
      : [henrik("Geh. Bevor dein Buch zu dick wird. Und … schau nach den Initialen in deinem Fenster. Lass sie da.", "love")]));
  if (place === "bedroom" && endingChosen(next)) first("arrived-home",
    ...(hasFlag(next, "ending-b")
      ? [narrate("Dein Zimmer, Morgen. Der Wecker zeigt 07:30 – die Zeit läuft wieder ganz normal. Der Spiegel schimmert ganz leicht, wie ein Fenster, das nur angelehnt ist."), narrate("Auf dem Bett, eingerollt in deine Decke, schläft ein kleiner, dunkelblauer Fuchs mit einem goldenen Glöckchen. Daneben eine leere Kekspackung.")]
      : [narrate("Dein Zimmer. Der Wecker springt von 02:17 auf 02:18. Es regnet nicht mehr."), narrate("Auf dem Teppich liegt ein Pflaster mit kleinen Füchsen drauf. Draußen vor dem Fenster ist es sehr still.")]));
  return { save: next, lines, ...(film ? { after: { film } } : {}) };
}

function exitGate(save: AdventureSave, from: Place, to: Place): ExitGate {
  const locked = (reason: string): ExitGate => ({ visible: true, open: false, reason });
  if (to === "veyra-archive" && !solved(save, "j-brunnen")) return { visible: false, open: false };
  if (from === "veyra" && to === "veyra-market" && !hasFlag(save, "names-back")) return locked("Die Marktgasse ist dunkel. Ohne ihre Namen weiß dort niemand, wo sein Stand steht.");
  if (from === "elyndra-forest" && to === "elyndra-temple" && !hasFlag(save, "gate-open")) return locked("Das Tempeltor ist verschlossen. Vier leere Mulden warten auf ihre Zeichen.");
  if (from === "elyndra-temple" && to === "elyndra-forest" && hasFlag(save, "anchor-set")) return locked("Jetzt gehe ich nicht weg. Nicht ausgerechnet jetzt.");
  return { visible: true, open: true };
}
/** The far bank of the frozen stream stays out of reach until the stones are crossed. */
const walkBlocked = (save: AdventureSave, place: Place, x: number, y: number) => place === "elyndra-forest" && !solved(save, "j-bach") && y < .53 && x > .44;

function ambience(save: AdventureSave, place: Place): Ambience {
  const chapter = beyondChapter(save);
  const base: Ambience = { season: "Herbst", minute: 137, winter: false, shadow: 0, mood: "world" };
  if (chapter === "nacht") {
    const lamps = Number(lightOn(save)) + Number(hasFlag(save, "desk-lamp-on")) + Number(hasFlag(save, "floor-lamp-fixed"));
    // Every lamp Felice switches on lifts some of the dark.
    return { ...base, minute: 137, shadow: [.72, .34, .24, .14][lamps], dark: [.55, .38, .24, .1][lamps], mood: "shadow", weather: "storm" };
  }
  if (chapter === "auralis") return { ...base, minute: hasFlag(save, "bridge-built") && !hasFlag(save, "k2-night") ? 1320 : 1080, shadow: hasFlag(save, "bridge-built") && !hasFlag(save, "k2-night") ? .28 : .06, mood: hasFlag(save, "brumo-awake") ? "love" : "evening" };
  if (chapter === "veyra") return { ...base, minute: 1230, shadow: place === "veyra-archive" ? .3 : .08, mood: place === "veyra-archive" ? "shadow" : hasFlag(save, "veyra-celebrates") ? "love" : "evening" };
  if (chapter === "elyndra") return { ...base, minute: 60, shadow: place === "elyndra-forest" ? .16 : .08, mood: hasFlag(save, "anchor-set") ? "love" : "shadow" };
  if (hasFlag(save, "ending-b")) return { ...base, minute: 450, shadow: 0, mood: "love" };
  return { ...base, minute: 138, shadow: place === "bedroom" ? .2 : 0, dark: place === "bedroom" ? .22 : 0, mood: "love" };
}

/** Story steps without a picture: which ending the choice at the anchor leads to. */
function finishCutscene(save: AdventureSave, name: NonNullable<After["cutscene"]>): Outcome {
  if (name !== "ending" || endingChosen(save)) return { save, lines: [] };
  const shared = spoke(save, "w-share") && trust(save) === 3;
  if (shared) return {
    save: addFlag(save, "ending-b"), ok: true, after: { film: "ende-b", travel: "elyndra-portal", glitch: true },
    // The choice itself is Felice's sentence („w-share“ / „w-wait“); it is not said a second time here.
    lines: [
      yuki("Aber dann verlierst du sie!", "surprised"),
      felice("Nein. Wenn ich dir von meinem Lieblingstag erzähle, hab ich ihn danach nicht weniger. Dann haben wir ihn zu zweit.", "love"),
      narrate("Henrik verstummt. Fast hundert Jahre hat er Erinnerungen weggeschlossen, um sie zu schützen – und nie probiert, sie zu teilen."),
      narrate("Einer nach dem anderen tritt an den Anker."),
      elara("Ich lege den Tag hinein, an dem ich siebzehn war und Brumo eine Blume geschenkt habe.", "love"),
      brumo("Ich lege … das Warten hinein. Es war … nicht nur traurig. Ich habe … jeden Tag an sie gedacht.", "love"),
      piko("Piko legt den Moment hinein, in dem ein kleiner Fuchs ihm ein Glöckchen gab und weinend davonlief. Piko hat das nie vergessen. Jetzt muss Piko das nicht mehr allein.", "sad"),
      narrate("Henrik schlägt sein Buch auf – und liest vor, statt es zu verschließen. Jede gelesene Seite wird Licht."),
      narrate("Zuletzt legt ihr beide eure Hand und eure Pfote auf den Kristall: die Nacht um 02:17, den Butterkeks, „Pfote. Eindeutig Pfote.“"),
      narrate("Der Anker leuchtet golden. Niemand verschwindet. Niemand vergisst etwas. Lumi erwacht, sieht Yuki – und Yuki lacht und weint und versteckt beides nicht."),
      lumi("Du bist gewachsen."), yuki("Ich hab jetzt eine Freundin. Sie ist sehr stur. Du wirst sie mögen.", "laughing"),
    ],
  };
  return {
    save: addFlag(save, "ending-a"), ok: true, after: { film: "ende-a", travel: "elyndra-portal", glitch: true },
    lines: [
      yuki("Weißt du noch? Pfote. Eindeutig Pfote.", "love"),
      narrate("Er legt seine Pfote in deine Hand. Dann tritt er in den Anker. Sein Licht ist hell und warm und riecht nach Butterkeksen, behauptest du später."),
      narrate("Der Sprung schließt sich. Lumi erwacht und fängt das kleine Licht auf, das von Yuki übrig ist – und gibt es dem Anker als Herz."),
      narrate("Im Wald bewegen sich die Füchse wieder. Kiri klaut einem anderen Fuchs eine Beere."),
      lumi("Du hast ihn nach Hause gebracht. Danke, dass du geblieben bist, bis zum Ende."),
      narrate("Henrik bringt dich zum Portal. Er bleibt in Elyndra – aber er nimmt die Maske nicht wieder auf."),
    ],
  };
}

/* ------------------------------------------------------------------ Enden */

const CREDITS: StoryEnding["credits"] = [
  { role: "Eine Geschichte für", names: "Felice" },
  { role: "Mit", names: "Yuki, Elara, Brumo, Piko und Henrik, dem Chronisten" },
  { role: "Hüterin des Zeitankers", names: "Lumi" },
  { role: "Und die Menschen von Veyra", names: "Lia, Tobi, Jonas, Anselm und Mira, an die man sich wieder erinnert" },
  { role: "Schauplätze", names: "Dein Zimmer um 02:17 · Auralis · Veyra · Elyndra" },
  { role: "Zeitfragmente", names: "Radegast, der Schulweg und Weihnachten – Erinnerungen aus „Unser Jahr“" },
  { role: "Bilder", names: "Orte und Figuren aus BEYOND (ChatGPT-Bildgenerierung, nach Vorlagen aus dem Pixelspiel)" },
];
const lullabyLetter = (close: string): StoryEnding["letter"] => ({ button: "Das Wiegenlied", title: "Das Wiegenlied der Zeitfüchse", paragraphs: LULLABY, close, figures: ["felice", "yuki"] });
export const ENDING_A: StoryEnding = { lastWords: "Und am Ende: „Pfote. Eindeutig Pfote.“", letter: lullabyLetter("Gute Nacht, Yuki"), credits: CREDITS, closing: "Wer wartet, ist nie allein." };
export const ENDING_B: StoryEnding = { lastWords: "Und am Ende: „Wir alle haben Erinnerungen.“", letter: lullabyLetter("Gute Nacht, Lumi"), credits: CREDITS, closing: "Eine geteilte Erinnerung wird nicht kleiner." };

/* ------------------------------------------------------------ Die Geschichte */

export const JENSEITS_DER_ZEIT: AdventureStory = {
  id: "jenseits-der-zeit",
  title: "Jenseits der Zeit",
  byline: "BEYOND",
  keys: { main: "felice-elias.beyond.v1", checkpoint: "felice-elias.beyond.checkpoint", damaged: "felice-elias.beyond.damaged" },
  places: PLACES_OF_STORY,
  start: { chapter: "nacht", place: "bedroom" },
  chapters: BEYOND_CHAPTERS,
  epilogue: "epilog",
  chapterOf: beyondChapter,
  intro: [
    narrate("Dein Zimmer ist dunkel. Regen trommelt gegen das Fenster."),
    narrate("Ein Kratzen. Leise. Dann noch einmal."),
    felice("…", "thoughtful"),
    felice("Was war das? Das kam nicht vom Regen."),
    felice("Okay. Kein Grund zur Panik. Erst mal Licht.", "neutral"),
    CONTROLS,
  ],
  introFilm: "nacht",
  films: BEYOND_FILMS,
  letters: BEYOND_LETTERS,
  mainQuest: { title: "Bring Yuki nach Hause", text: "Ein verletzter Zeitfuchs ist durch dein Fenster gefallen. Bring ihn durch Auralis und Veyra zurück nach Elyndra – und hol unterwegs drei Zeitfragmente zurück, die die Risse dir genommen haben." },
  fragments: BEYOND_FRAGMENTS,
  bonusPages: BEYOND_BONUS,
  mementos: {},
  words: BEYOND_WORDS,
  items: BEYOND_ITEMS,
  recipes: RECIPES,
  evidence: BEYOND_EVIDENCE,
  conclusions: BEYOND_CONCLUSIONS,
  puzzles: BEYOND_PUZZLES,
  mainPuzzles: BEYOND_MAIN_PUZZLES,
  hotspots: BEYOND_HOTSPOTS,
  tasks: BEYOND_TASKS,
  sideQuests: BEYOND_SIDE_QUESTS,
  ending: ENDING_B,
  endingFor: save => hasFlag(save, "ending-b") ? ENDING_B : ENDING_A,
  afterCredits: {
    place: "bedroom", position: { x: .5, y: .62 },
    lines: save => [
      narrate(hasFlag(save, "ending-b") ? "Dein Zimmer. Yuki schnarcht leise. Er behauptet, Füchse schnarchen nicht." : "Dein Zimmer. Am Himmel blinkt ein Stern im Takt einer Sanduhr."),
      narrate(hasFlag(save, "ending-b") ? "„Jenseits der Zeit“ ist abgeschlossen – mit dem Ende „Ein zweites Zuhause“. Über das Menü kannst du die Geschichte noch einmal beginnen." : "„Jenseits der Zeit“ ist abgeschlossen – mit dem Ende „Das letzte Licht“. Manche Wege findet man nur zusammen: Wer Yuki dreimal Vertrauen schenkt, findet am Anker einen zweiten Weg."),
    ],
  },
  choicesRequired: true,
  faded: save => inChapter(save, "veyra") && hasFlag(save, "arrived-veyra") && !hasFlag(save, "veyra-celebrates"),
  objective(save, derived, current) {
    // In Veyra the trade starts with the cookie at Tobi, but its target sits on the plaza: point to the market once Piko waits there.
    if (current?.id === "t-v-piko" && save.place !== "veyra-market") return { ...derived, text: "Die Lichter in der Marktgasse brennen. Geh hinauf zu Piko auf den Nachtmarkt.", place: "veyra-market" };
    // The trade chain names its next step instead of only its first one (the cookie).
    if (current?.id === "t-v-trade") {
      if (hasItem(save, "sternbrot")) return { ...derived, text: "Das erste Sternbrot seit Jahren – das würde niemand verkaufen. Bring es Piko auf den Nachtmarkt.", place: "veyra-market", target: "j-piko-market" };
      if (hasItem(save, "sternenstaub")) return { ...derived, text: "Lia hat ihr Rezept vergessen. Bring ihr den Sternenstaub – sie steht am Dorfplatz.", place: "veyra", target: "j-lia" };
      if (hasItem(save, "murmel")) return { ...derived, text: "Ein Stern in einer Murmel. Die Laternenhändlerin auf dem Markt sucht ein Herz für ihre Laterne.", place: "veyra-market", target: "j-haendlerin" };
      return { ...derived, text: "Tobi hatte seit „immer“ nichts Süßes. Gib ihm am Brunnen einen Keks.", place: "veyra", target: "j-tobi" };
    }
    if (current?.id === "t-h-home") return { ...derived, text: hasFlag(save, "ending-b") ? "Sieh nach, wer da auf deinem Bett schläft." : "Sieh aus dem Fenster.", target: hasFlag(save, "ending-b") ? "j-yuki-bed" : "j-star" };
    return undefined;
  },
  arrive, exitGate, walkBlocked, ambience, finishCutscene,
};
