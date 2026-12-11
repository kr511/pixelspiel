// Filmed scenes of a story (After.film): a camera moving over painted places, figures, light, weather and
// subtitles. The engine never sees them: a film only shows what the story has already decided, so closing
// the browser in the middle of one loses nothing. Everything here is data plus pure maths, the picture is
// drawn by FilmPlayer.tsx. Times are milliseconds from the start of the film, places are fractions of the picture.

/** Where the camera looks: the point of the picture in the middle of the screen, and how close. */
export type FilmCamera = { x: number; y: number; zoom: number };
export type FilmGrade = "night" | "storm" | "warm" | "frost" | "gold" | "dawn" | "dream";
/** One picture. The camera moves through `cam` (evenly spread over the shot), the shot fades in and out. */
export type FilmShot = { image: string; from: number; to: number; cam: FilmCamera[]; fade?: number; grade?: FilmGrade; shake?: [number, number][] };
export type FilmLook = "glow" | "frozen" | "ghost" | "dark";
/**
 * Something in a shot that moves with the camera: a figure (`art` as CharacterArt knows it) or a light effect.
 * `path` is walked evenly between `from` and `to`; `height` is a fraction of the picture's height.
 */
export type FilmSprite = {
  shot: number; from: number; to: number; path: { x: number; y: number }[];
  art?: string; pose?: "standing" | "sitting" | "lying"; direction?: "front" | "left" | "back" | "right";
  mark?: "orb" | "eyes" | "paw" | "star" | "spark" | "crack" | "ring" | "rain";
  /** Fraction of the picture; marks are square unless a width is given. */
  height: number; width?: number; look?: FilmLook; fade?: number; flip?: boolean; scale?: [number, number];
};
export type FilmEffect = {
  kind: "rain" | "lightning" | "lights-up" | "stars" | "snow" | "snow-up" | "glitch" | "glow" | "dark" | "white" | "embers" | "frost";
  from: number; to: number; fade?: number; strength?: number;
};
export type FilmLine = { from: number; to: number; text: string; speaker?: string };
export type FilmTitle = { from: number; to: number; text: string; small?: string };
export type FilmSound = { at: number; effect: "thunder" | "wind" | "complete" | "interact" | "tone"; note?: number };
export type FilmDef = {
  /** For screen readers: what happens in the film. */
  label: string;
  duration: number;
  shots: FilmShot[];
  sprites?: FilmSprite[];
  effects?: FilmEffect[];
  lines?: FilmLine[];
  titles?: FilmTitle[];
  sounds?: FilmSound[];
};

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
export const ease = (value: number) => { const t = clamp01(value); return t * t * (3 - 2 * t); };
/** 0 → 1 between `from` and `to`, eased. */
export const span = (t: number, from: number, to: number) => to <= from ? (t >= to ? 1 : 0) : ease((t - from) / (to - from));
/** 0 → 1 → 0 across a window with soft edges. */
export const within = (t: number, from: number, to: number, edge = 700) => {
  const soft = Math.max(0, Math.min(edge, (to - from) / 2));
  return soft === 0 ? (t >= from && t < to ? 1 : 0) : span(t, from, from + soft) * (1 - span(t, to - soft, to));
};
/** A point on a path walked evenly from `from` to `to` (eased per leg). */
export function along<T extends Record<string, number>>(points: T[], t: number, from: number, to: number): T {
  if (points.length === 1 || t <= from) return points[0];
  if (t >= to) return points[points.length - 1];
  const legs = points.length - 1, progress = (t - from) / (to - from) * legs;
  const leg = Math.min(legs - 1, Math.floor(progress)), local = ease(progress - leg);
  const a = points[leg], b = points[leg + 1];
  return Object.fromEntries(Object.keys(a).map(key => [key, a[key] + (b[key] - a[key]) * local])) as T;
}
export const cameraAt = (shot: FilmShot, t: number) => along(shot.cam, t, shot.from, shot.to);
export const shotOpacity = (shot: FilmShot, t: number) => within(t, shot.from, shot.to, shot.fade ?? 900);

/** Rules every film has to keep, checked by the tests. */
export function filmProblems(id: string, film: FilmDef): string[] {
  const problems: string[] = [];
  const say = (text: string) => problems.push(`${id}: ${text}`);
  if (film.duration < 5000 || film.duration > 120000) say("zwischen 5 und 120 Sekunden lang");
  if (!film.shots.length) say("mindestens ein Bild");
  const inTime = (from: number, to: number) => from >= 0 && to <= film.duration && from < to;
  film.shots.forEach((shot, index) => {
    if (!inTime(shot.from, shot.to)) say(`Bild ${index} liegt außerhalb des Films`);
    if (!shot.cam.length) say(`Bild ${index} hat keine Kamera`);
    for (const cam of shot.cam) if (cam.zoom < 1 || cam.x < 0 || cam.x > 1 || cam.y < 0 || cam.y > 1) say(`Bild ${index}: Kamera außerhalb des Bildes`);
  });
  // No black hole in the middle of a film: at every moment some picture is (partly) visible, except at the very start and end.
  for (let t = 1500; t < film.duration - 1500; t += 250) if (!film.shots.some(shot => t >= shot.from && t <= shot.to) && !(film.titles ?? []).some(title => t >= title.from && t <= title.to)) { say(`schwarzes Loch bei ${t} ms`); break; }
  (film.sprites ?? []).forEach((sprite, index) => {
    const shot = film.shots[sprite.shot];
    if (!shot) { say(`Figur ${index} gehört zu keinem Bild`); return; }
    if (!sprite.art && !sprite.mark) say(`Figur ${index} hat weder Bild noch Zeichen`);
    if (sprite.from < shot.from || sprite.to > shot.to) say(`Figur ${index} lebt länger als ihr Bild`);
    for (const point of sprite.path) if (point.x < 0 || point.x > 1 || point.y < 0 || point.y > 1) say(`Figur ${index} läuft aus dem Bild`);
  });
  for (const line of film.lines ?? []) {
    if (!inTime(line.from, line.to)) say(`Zeile „${line.text}“ liegt außerhalb des Films`);
    // Long enough to read: about 14 characters per second, at least two seconds.
    if (line.to - line.from < Math.max(2000, line.text.length * 1000 / 14)) say(`Zeile „${line.text}“ ist zu kurz zu sehen`);
  }
  const lines = [...(film.lines ?? [])].sort((a, b) => a.from - b.from);
  for (let i = 1; i < lines.length; i++) if (lines[i].from < lines[i - 1].to - 400) say(`Zeilen „${lines[i - 1].text}“ und „${lines[i].text}“ überlappen`);
  for (const effect of film.effects ?? []) if (!inTime(effect.from, effect.to)) say(`Effekt ${effect.kind} liegt außerhalb des Films`);
  for (const sound of film.sounds ?? []) if (sound.at < 0 || sound.at > film.duration) say("Ton außerhalb des Films");
  return problems;
}

/** Brightness of one lightning stroke over its window (0 → 1): a strike, a flicker, a second weaker strike, a fade. */
const STROKE = [[0, 0], [.04, 1], [.09, .2], [.13, .9], [.2, .08], [.3, .65], [.38, .18], [.5, .3], [1, 0]] as const;
export function strokeAt(local: number) {
  if (local <= 0 || local >= 1) return 0;
  const next = STROKE.findIndex(([at]) => at >= local);
  const [a, va] = STROKE[next - 1], [b, vb] = STROKE[next];
  return va + (vb - va) * (local - a) / (b - a);
}
