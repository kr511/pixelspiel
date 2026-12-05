// A story's companion (in „Jenseits der Zeit“: Yuki) walks Felice's own path a few steps behind her.
// Following her footsteps instead of a straight line means he never gets stuck on furniture: every
// point he steps on is a point Felice stood on a moment before.
import { WALK_SPEED, facing, walkingFrame } from "../motion.ts";
import { standingActor, type Actor } from "../actors.ts";
import type { Place, Point } from "../story.ts";

export type Companion = { place: Place; actor: Actor; trail: Point[] };

/** Felice's footsteps are recorded this far apart. */
const CRUMB = .015;
/** How far (along the path) the companion stays behind Felice. */
export const COMPANION_GAP = .1;
const MAX_TRAIL = 240;

/** The companion appears beside Felice when she enters a place (or starts the game there). */
export function placeCompanion(place: Place, felice: Point, canWalk: (x: number, y: number) => boolean): Companion {
  const beside = [{ x: felice.x - .05, y: felice.y + .01 }, { x: felice.x + .05, y: felice.y + .01 }, { x: felice.x, y: felice.y + .03 }];
  return { place, actor: standingActor(beside.find(point => canWalk(point.x, point.y)) ?? felice), trail: [] };
}

/** Felice stands here now: a new footstep once she is a little away from the last one. */
export function recordStep(companion: Companion, felice: Point): Companion {
  const { x, y } = companion.actor.position;
  // Close enough in a straight line: forget the old path, so he does not walk a detour Felice already turned back from.
  if (Math.hypot(felice.x - x, felice.y - y) < COMPANION_GAP) return companion.trail.length ? { ...companion, trail: [] } : companion;
  const last = companion.trail[companion.trail.length - 1];
  if (last && Math.hypot(felice.x - last.x, felice.y - last.y) < CRUMB) return companion;
  const trail = [...companion.trail, { x: felice.x, y: felice.y }];
  return { ...companion, trail: trail.length > MAX_TRAIL ? trail.slice(-MAX_TRAIL) : trail };
}

/** One frame: along the footsteps until the gap is reached; a little faster when far behind. `speed` < 1 limps. */
export function advanceCompanion(companion: Companion, felice: Point, seconds: number, speed = 1): Companion {
  const { actor } = companion, start = actor.position;
  let remaining = 0, from = start;
  for (const point of [...companion.trail, felice]) { remaining += Math.hypot(point.x - from.x, point.y - from.y); from = point; }
  const catchUp = remaining > .35 ? 1.35 : 1;
  let budget = companion.trail.length ? Math.min(remaining - COMPANION_GAP, WALK_SPEED * speed * catchUp * Math.max(0, Math.min(seconds, .1))) : 0;
  let point = start, trail = companion.trail;
  while (budget > 1e-6 && trail.length) {
    const target = trail[0], distance = Math.hypot(target.x - point.x, target.y - point.y);
    if (distance <= budget) { point = target; budget -= distance; trail = trail.slice(1); continue; }
    point = { x: point.x + (target.x - point.x) * budget / distance, y: point.y + (target.y - point.y) * budget / distance };
    budget = 0;
  }
  const moved = Math.hypot(point.x - start.x, point.y - start.y);
  if (moved < 1e-5) return actor.moving || trail !== companion.trail ? { ...companion, trail, actor: { ...actor, moving: false } } : companion;
  const distance = actor.distance + moved;
  return { ...companion, trail, actor: { ...actor, position: point, moving: true, distance, frame: walkingFrame(distance), direction: facing(actor.direction, point.x - start.x, point.y - start.y) } };
}
