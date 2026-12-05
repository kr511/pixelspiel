"use client";

// A letter as a cutscene: read on paper in pixel type instead of dialogue lines.
import { useEffect, useRef, useState } from "react";
import type { LetterDef, LetterPage } from "./story-def";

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
      <small className="adv-paper-label">{back ? letter.backLabel ?? "Rückseite" : letter.title}</small>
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
