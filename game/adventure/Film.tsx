"use client";

// Plays a story's filmed scene (film.ts): pictures with a moving camera, figures, weather and light,
// subtitles and title cards, with black bars like the chronicle's intro. It can always be skipped
// (button, Enter, Space, Escape) and stops while the game is paused. With reduced effects there are no
// flashes, no shaking and no glitch.
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { assetUrl } from "../assets";
import { worldAudio } from "../audio";
import { CharacterArt } from "../WorldArt";
import { along, cameraAt, shotOpacity, span, strokeAt, within, type FilmDef, type FilmSprite } from "./film";
import "./film.css";

const FIGURE_BOX = 100 / 140; // CharacterArt draws into a 100 × 140 box, feet on the bottom edge.

function Sprite({ sprite, t, reduced }: { sprite: FilmSprite; t: number; reduced: boolean }) {
  const opacity = within(t, sprite.from, sprite.to, sprite.fade ?? 600);
  if (opacity <= 0) return null;
  const at = along(sprite.path, t, sprite.from, sprite.to);
  const scale = sprite.scale ? sprite.scale[0] + (sprite.scale[1] - sprite.scale[0]) * span(t, sprite.from, sprite.to) : 1;
  const figure = Boolean(sprite.art);
  const style: CSSProperties = {
    left: `${at.x * 100}%`, top: `${at.y * 100}%`, height: `${sprite.height * 100}%`,
    width: figure ? `${sprite.height * FIGURE_BOX * 100}%` : `${(sprite.width ?? sprite.height) * 100}%`,
    opacity, transform: `translate(-50%, ${figure ? "-100%" : "-50%"}) scale(${sprite.flip ? -scale : scale}, ${scale})`,
  };
  return <div className={`adv-film-sprite${figure ? " is-figure" : ` mark-${sprite.mark}`}${sprite.look ? ` look-${sprite.look}` : ""}${reduced ? " is-reduced" : ""}`} style={style}>
    {figure ? <CharacterArt id={sprite.art!} pose={sprite.pose} direction={sprite.direction}/> : sprite.mark === "rain" ? <Window/> : sprite.mark === "eyes" ? <><i/><i/></> : <i/>}
  </div>;
}

// A rainy window pane: glass with streaks and running drops, a cross frame and a reflection. During a
// lightning stroke (--flash on the film) the glass lights up, the bolt shows behind it and a cold beam
// falls from the window into the room, with the frame's shadow in it.
const DROPS = [[18, 0, 3.1], [62, 1.2, 4.3], [35, 2.1, 3.7], [80, .4, 5.2], [48, 3.3, 4.8], [25, 4.1, 3.4], [70, 2.7, 4.1]] as const;
function Window() {
  return <>
    <em className="window-spill"/>
    <span className="window-pane">
      <svg className="window-bolt" viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M13 -2 L8 24 L14 27 L6 55 L12 58 L4 102 M8 24 L3 38 M12 58 L17 74"/></svg>
      <i/><i/>
      {DROPS.map(([x, delay, duration], index) => <b key={index} style={{ left: `${x}%`, animationDelay: `${-delay}s`, animationDuration: `${duration}s` }}/>)}
    </span>
  </>;
}

export function Film({ film, paused, reduced, onDone }: { film: FilmDef; paused: boolean; reduced: boolean; onDone: () => void }) {
  const [t, setT] = useState(0);
  const elapsed = useRef(0);
  const finished = useRef(false);
  const done = useRef(onDone);
  const played = useRef(new Set<number>());
  useEffect(() => { done.current = onDone; });
  const finish = () => { if (finished.current) return; finished.current = true; done.current(); };

  useEffect(() => {
    if (paused) return;
    let frame = 0, previous: number | undefined;
    const tick = (now: number) => {
      if (!document.hidden && previous !== undefined) elapsed.current += Math.min(100, now - previous);
      previous = now;
      setT(elapsed.current);
      if (elapsed.current >= film.duration) { finish(); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, film]);

  // Sounds fire once when their moment has passed (never while paused, never after skipping).
  useEffect(() => {
    if (paused || finished.current) return;
    (film.sounds ?? []).forEach((sound, index) => {
      if (t < sound.at || played.current.has(index) || t > sound.at + 1500) return;
      played.current.add(index);
      if (sound.effect === "tone") worldAudio.tone(sound.note ?? 660); else worldAudio.play(sound.effect);
    });
  }, [t, paused, film]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!["Enter", "Space", "Escape"].includes(event.code) || event.repeat) return;
      event.preventDefault(); event.stopImmediatePropagation(); finish();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, []);

  const effect = (kind: string) => Math.max(0, ...(film.effects ?? []).filter(entry => entry.kind === kind).map(entry => within(t, entry.from, entry.to, entry.fade ?? 600) * (entry.strength ?? 1)));
  const lightning = reduced ? 0 : (film.effects ?? []).filter(entry => entry.kind === "lightning").reduce((sum, entry) => {
    return Math.max(sum, strokeAt((t - entry.from) / Math.max(1, entry.to - entry.from)) * (entry.strength ?? 1));
  }, 0);
  const curtain = Math.max(1 - span(t, 0, 700), span(t, film.duration - 900, film.duration));

  return <div className={`adv-film${reduced ? " is-reduced" : ""}`} role="dialog" aria-modal="true" aria-label={film.label} data-testid="adv-film" data-elapsed={Math.round(t)} style={{ "--flash": Math.min(1, lightning) } as CSSProperties}>
    {film.shots.map((shot, index) => {
      const opacity = shotOpacity(shot, t);
      if (opacity <= 0) return null;
      const cam = cameraAt(shot, t);
      const shaking = !reduced && (shot.shake ?? []).some(([from, to]) => t >= from && t <= to);
      const jitter = shaking ? { x: Math.sin(t / 23) * .5, y: Math.cos(t / 31) * .5 } : { x: 0, y: 0 };
      const style: CSSProperties = { opacity, filter: lightning > 0 ? `brightness(${1 + lightning * .45}) saturate(${1 - lightning * .3})` : undefined, transform: `scale(${cam.zoom}) translate(${(.5 - cam.x) * 100 + jitter.x}%, ${(.5 - cam.y) * 100 + jitter.y}%)` };
      return <div key={index} className={`adv-film-shot${shot.grade ? ` grade-${shot.grade}` : ""}`} style={style}>
        <img src={assetUrl(shot.image)} alt="" draggable={false}/>
        <div className="adv-film-grade"/>
        {(film.sprites ?? []).filter(sprite => sprite.shot === index).map((sprite, i) => <Sprite key={i} sprite={sprite} t={t} reduced={reduced}/>)}
      </div>;
    })}
    {effect("rain") > 0 && <div className="adv-film-rain" style={{ opacity: effect("rain") }} aria-hidden="true"><i/><i/></div>}
    {effect("lights-up") > 0 && <div className="adv-film-lights" style={{ opacity: effect("lights-up") }} aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 29 + 7) % 100}%`, animationDelay: `${-((i * .37) % 5)}s`, animationDuration: `${3.5 + (i % 4)}s`, animationPlayState: paused ? "paused" : "running" }}/>)}</div>}
    {effect("stars") > 0 && <div className="adv-film-stars" style={{ opacity: effect("stars") }} aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 41 + 3) % 100}%`, top: `${(i * 23 + 11) % 70}%`, animationDelay: `${-((i * .53) % 3)}s` }}/>)}</div>}
    {effect("snow-up") > 0 && <div className="adv-film-snow" style={{ opacity: effect("snow-up") }} aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ left: `${(i * 31 + 5) % 100}%`, animationDelay: `${-((i * .41) % 6)}s`, animationDuration: `${5 + (i % 5)}s`, animationPlayState: paused ? "paused" : "running" }}/>)}</div>}
    {effect("snow") > 0 && <div className="adv-film-snow is-falling" style={{ opacity: effect("snow") }} aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 5) % 100}%`, animationDelay: `${-((i * .43) % 7)}s`, animationDuration: `${6 + (i % 5)}s`, animationPlayState: paused ? "paused" : "running" }}/>)}</div>}
    {effect("embers") > 0 && <div className="adv-film-embers" style={{ opacity: effect("embers") }} aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 43 + 13) % 100}%`, animationDelay: `${-((i * .29) % 4)}s`, animationDuration: `${4 + (i % 3)}s`, animationPlayState: paused ? "paused" : "running" }}/>)}</div>}
    {effect("frost") > 0 && <div className="adv-film-frost" style={{ opacity: effect("frost") }} aria-hidden="true"/>}
    {effect("glow") > 0 && <div className="adv-film-glow" style={{ opacity: effect("glow") }} aria-hidden="true"/>}
    {!reduced && effect("glitch") > 0 && <div className="adv-film-glitch" style={{ opacity: effect("glitch") }} aria-hidden="true"/>}
    {effect("dark") > 0 && <div className="adv-film-dark" style={{ opacity: effect("dark") }} aria-hidden="true"/>}
    {effect("white") > 0 && <div className="adv-film-white" style={{ opacity: effect("white") }} aria-hidden="true"/>}
    {lightning > 0 && <div className="adv-film-lightning" style={{ opacity: lightning }} aria-hidden="true"/>}
    <div className="adv-film-curtain" style={{ opacity: curtain }} aria-hidden="true"/>
    <div className="adv-film-bars" aria-hidden="true"/>
    {(film.titles ?? []).map(title => { const opacity = within(t, title.from, title.to, 1000); return opacity > 0 ? <p key={title.from} className="adv-film-title" style={{ opacity }}>{title.small && <small>{title.small}</small>}{title.text}</p> : null; })}
    {(film.lines ?? []).map(line => { const opacity = within(t, line.from, line.to, 700); return opacity > 0 ? <p key={line.from} className="adv-film-line" style={{ opacity, transform: `translateY(${(1 - opacity) * 6}px)` }}>{line.speaker && <small>{line.speaker}</small>}{line.text}</p> : null; })}
    <button className="adv-film-skip" onClick={finish}>Überspringen <kbd>Enter</kbd></button>
  </div>;
}
