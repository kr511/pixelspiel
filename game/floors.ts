// What Felice walks on, so every step sounds like its floor (audio.ts → WorldAudio.play("step", floor)).
// Rugs and mats are measured on the room pictures (world coordinates 0–1, like everything in story.ts).
import type { Place } from "./story.ts";

export type Floor = "wood" | "rug" | "tile" | "stone" | "hall" | "grass" | "gravel" | "sand" | "pavement" | "snow";
type Zone = { left: number; right: number; top: number; bottom: number; floor: Floor };
type FloorPlan = { base: Floor; zones?: Zone[]; outdoors?: boolean };
const zone = (left: number, top: number, right: number, bottom: number, floor: Floor): Zone => ({ left, right, top, bottom, floor });

export const FLOOR_PLANS: Record<Place, FloorPlan> = {
  // Felices Zimmer: Dielen, in der Mitte der große türkise Teppich.
  bedroom: { base: "wood", zones: [zone(.37, .435, .655, .77, "rug")] },
  // Wohnzimmer: Dielen, Teppiche unter Sofa und Esstisch, Fußmatten an Haustür und Flur.
  home: { base: "wood", zones: [zone(.127, .22, .42, .45, "rug"), zone(.45, .26, .745, .49, "rug"), zone(.085, .665, .13, .78, "rug"), zone(.45, .94, .565, 1, "rug")] },
  // Küche: Dielen, Matten vor der Spüle, an der Tür und im Durchgang.
  kitchen: { base: "wood", zones: [zone(.425, .28, .63, .35, "rug"), zone(.085, .665, .13, .78, "rug"), zone(.45, .92, .56, 1, "rug")] },
  eliasroom: { base: "wood" },
  hotel: { base: "rug" },
  hotelboys: { base: "rug" },
  gym: { base: "hall" },
  archive: { base: "stone" },
  range: { base: "tile" },
  parliament: { base: "stone", outdoors: true },
  garden: { base: "grass", outdoors: true },
  playground: { base: "sand", outdoors: true },
  goelzau: { base: "gravel", outdoors: true },
  christmasmarket: { base: "stone", outdoors: true },
  radegast: { base: "pavement", outdoors: true },
  bus: { base: "pavement", outdoors: true },
  zoerbig: { base: "stone", outdoors: true },
  schoolway: { base: "pavement", outdoors: true },
  school: { base: "pavement", outdoors: true },
  europapark: { base: "pavement", outdoors: true },
  // „Jenseits der Zeit“: Gras der Inseln, Steinplatten der Werkstatt mit dem Sternteppich, Kopfsteinpflaster in Veyra.
  auralis: { base: "grass", zones: [zone(.42, .38, .58, .70, "stone")] },
  "auralis-workshop": { base: "stone", zones: [zone(.38, .41, .64, .71, "rug")] },
  "auralis-bridge": { base: "grass", zones: [zone(.45, .26, .76, .47, "stone")] },
  veyra: { base: "stone" },
  "veyra-market": { base: "stone" },
  "veyra-archive": { base: "stone" },
  "elyndra-forest": { base: "grass", zones: [zone(.47, .40, .62, .55, "stone")] },
  "elyndra-temple": { base: "stone" },
  "elyndra-portal": { base: "stone", zones: [zone(.40, .55, .60, .95, "rug")] },
};

/** The floor under Felice's feet; outdoors in winter it is snow. */
export function floorAt(place: Place, x: number, y: number, winter = false): Floor {
  const plan = FLOOR_PLANS[place];
  if (!plan) return "wood";
  if (winter && plan.outdoors) return "snow";
  return plan.zones?.find(area => x >= area.left && x <= area.right && y >= area.top && y <= area.bottom)?.floor ?? plan.base;
}

/**
 * How a step on each floor is synthesised: a short noise burst through a filter, optionally with
 * a low knock (hollow boards, stone), grains (gravel, snow, sand crunch) or a soft attack (grass swish).
 */
export type StepRecipe = {
  length: number; gain: number; filter: BiquadFilterType; frequency: number; q: number;
  attack?: number; grains?: number; knock?: { from: number; to: number; gain: number };
};
export const STEP_SOUNDS: Record<Floor, StepRecipe> = {
  wood: { length: .085, gain: .13, filter: "lowpass", frequency: 650, q: .9, knock: { from: 150, to: 85, gain: .22 } },
  rug: { length: .07, gain: .06, filter: "lowpass", frequency: 260, q: .5 },
  tile: { length: .045, gain: .12, filter: "bandpass", frequency: 3100, q: 1.8, knock: { from: 220, to: 140, gain: .1 } },
  stone: { length: .06, gain: .14, filter: "bandpass", frequency: 1900, q: 1.2, knock: { from: 190, to: 110, gain: .16 } },
  hall: { length: .075, gain: .12, filter: "bandpass", frequency: 2500, q: 2.4, knock: { from: 260, to: 170, gain: .12 } },
  grass: { length: .14, gain: .08, filter: "bandpass", frequency: 3400, q: .7, attack: .025 },
  gravel: { length: .13, gain: .12, filter: "highpass", frequency: 1300, q: .8, grains: 26 },
  sand: { length: .12, gain: .08, filter: "lowpass", frequency: 1700, q: .6, attack: .015, grains: 14 },
  pavement: { length: .065, gain: .11, filter: "bandpass", frequency: 1100, q: 1, knock: { from: 120, to: 80, gain: .08 } },
  snow: { length: .17, gain: .1, filter: "bandpass", frequency: 1600, q: 1.1, attack: .02, grains: 34 },
};
