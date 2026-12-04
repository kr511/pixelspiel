"use client";

// Two letter cutscenes: the letter blowing in through the bedroom window (inside the world),
// and reading a letter on paper in pixel type instead of dialogue lines.
import { useEffect, useRef, useState } from "react";
import type { LetterDef, LetterPage } from "./story-def";
import { AdventureProp } from "./AdventureUI";
import { worldAudio } from "../audio";

type Point = { x: number; y: number };
const FLIGHT_MS = 2800;
const at = (a: number, b: number, c: number, d: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;

/**
 * The window bursts open, wind streaks into the room and the envelope flutters down onto the rug.
 * Tapping, clicking or E/Enter/Space skips to the end. Positions are world coordinates (0–1).
 */
export function WindowLetterScene({ pane, from, land, reduced, onDone }: { pane: Point; from: Point; land: Point; reduced: boolean; onDone: () => void }) {
  const [t, setT] = useState(0);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    worldAudio.play("wind");
    if (reduced) { const timer = window.setTimeout(() => done.current(), 700); return () => window.clearTimeout(timer); }
    let frameId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / FLIGHT_MS);
      setT(progress);
      if (progress < 1) frameId = requestAnimationFrame(tick);
      else { worldAudio.play("interact"); window.setTimeout(() => done.current(), 350); }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [reduced]);
  useEffect(() => {
    const skip = (event: KeyboardEvent) => { if (["Enter", "Space", "Escape", "KeyE"].includes(event.code)) { event.preventDefault(); done.current(); } };
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, []);
  // The envelope drifts out of the window, swings up once in the draught and settles on the rug.
  const eased = reduced ? 1 : t;
  const x = at(from.x, from.x + .1, land.x - .04, land.x, eased);
  const y = at(from.y, from.y - .12, land.y + .08, land.y, eased);
  const swing = reduced ? 0 : Math.sin(eased * Math.PI * 5) * 32 * (1 - eased);
  const flip = reduced ? 1 : .55 + .45 * Math.abs(Math.cos(eased * Math.PI * 4));
  return <div className="adv-window-scene" data-testid="adv-window-scene" role="button" tabIndex={-1} aria-label="Der Brief weht herein. Tippen zum Überspringen." onClick={() => done.current()}>
    <div className="world-entity entity-item adv-entity adv-window" style={{ left: `${pane.x * 100}%`, top: `${pane.y * 100}%`, zIndex: 120 }} aria-hidden="true"><AdventureProp art="adv:window"/></div>
    {!reduced && t < .55 && <div className="adv-wind" style={{ left: `${from.x * 100}%`, top: `${from.y * 100}%` }} aria-hidden="true"><i/><i/><i/><i/></div>}
    <div className={`adv-flying-letter${t >= 1 || reduced ? " is-landed" : ""}`} style={{ left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-100%) rotate(${swing}deg) scaleY(${flip})` }} aria-hidden="true"><AdventureProp art="adv:letter"/></div>
    <span className="adv-scene-skip" aria-hidden="true">Tippen zum Überspringen</span>
  </div>;
}

function Page({ page }: { page: LetterPage }) {
  return <div className={`adv-paper-text is-${page.hand}`}>
    {page.lines.map((text, index) => <p key={index}>{text}</p>)}
    {page.signature && <p className="adv-paper-signature">{page.signature}</p>}
  </div>;
}

/** A letter on paper, in pixel type. Felice answers below it; an answer with `turn` shows the back first. */
export function LetterReader({ letter, reduced, onDone }: { letter: LetterDef; reduced: boolean; onDone: (choice: number) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [turned, setTurned] = useState<number | null>(null);
  useEffect(() => { const node = ref.current; if (node && !node.open) node.showModal(); return () => { if (node?.open) node.close(); }; }, []);
  function choose(index: number) {
    if (letter.choices[index].turn && letter.back) { setTurned(index); return; }
    onDone(index);
  }
  const back = turned !== null && letter.back;
  return <dialog ref={ref} className={`adv-letter-reader${reduced ? " is-reduced" : ""}`} data-testid="adv-letter-reader" data-side={back ? "back" : "front"} aria-label={letter.title}
    onCancel={event => { event.preventDefault(); onDone(turned ?? 0); }}>
    <article className={`adv-paper${back ? " is-back" : ""}`} key={back ? "back" : "front"}>
      <small className="adv-paper-label">{back ? letter.backLabel ?? "Rückseite · ganz klein, in Elias' Schrift" : letter.title}</small>
      <Page page={back ? letter.back! : letter.front}/>
    </article>
    <div className="adv-letter-actions">
      {back ? <button className="memory-primary" data-testid="adv-letter-done" autoFocus onClick={() => onDone(turned ?? 0)}>{letter.doneLabel ?? "Brief einstecken"}</button> : <>
        {letter.prompt && <p className="adv-letter-prompt">{letter.prompt}</p>}
        {letter.choices.map((choice, index) => <button key={choice.label} className={index === 0 ? "memory-primary" : "memory-secondary"} data-choice={choice.id ?? index} autoFocus={index === 0} onClick={() => choose(index)}>{choice.label}</button>)}
      </>}
    </div>
  </dialog>;
}
