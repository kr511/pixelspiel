// The solutions of „Jenseits der Zeit“ and the two kinds of players at the decisions. Shared by the
// tests, the start-menu tests and the browser snapshots (scripts/beyond-snapshots.mjs).
import { WELL_ROUNDS } from "../game/beyond/content.ts";

export const BEYOND_ANSWERS = {
  "j-licht": { nacht: "s1", schmink: "s2", steh: "s4" },
  "j-halsband": ["★ Stern", "☾ Mond", "☀ Sonne"],
  "j-zahnrad": ["z8", "z16", "z24"],
  "j-kern": ["blume", "abschied", "warten"],
  "j-bruecke": ["wer", "wartet", "ist", "nie", "allein"],
  "j-sternbild": ["auge", "kopf", "ohr", "ruecken", "schwanz", "pfote", "schnauze"],
  "j-namen": { baeckerin: "lia", kind: "tobi", lampe: "jonas", alt: "anselm" },
  "j-brunnen": WELL_ROUNDS,
  "j-archiv": ["0", "2", "1", "7"],
  "j-pilze": [false, true, false, true, true, false, false, false, true],
  "j-bach": [{ time: "past", column: 0 }, { time: "future", column: 1 }, { time: "future", column: 1 }, { time: "past", column: 2 }, { time: "past", column: 1 }],
  "j-tor": ["★ Stern", "☾ Mond", "♥ Herz", "☀ Sonne"],
  "j-anker": ["III", "VII", "VI", "Mitte", "02:18"],
};
/** Answers that trust Yuki (three of them plus „w-share“ lead to ending B), and the distant ones. */
export const TRUSTING = new Set(["w-promise", "w-honest", "w-stay", "w-share"]);
export const DISTANT = new Set(["w-distant", "w-letgo", "w-temple", "w-wait"]);
/** A choose() for the explorer that always picks from `wanted` when it can. */
export const prefer = wanted => choices => Math.max(0, choices.findIndex(choice => wanted.has(choice.id)));
