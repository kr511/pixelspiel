// The thunderstorm of a story's night (Ambience.weather === "storm"): rain runs down the painted
// window, now and then lightning flickers in it, cold light falls from the window into the room and,
// a moment later, thunder rolls in.
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { worldAudio } from "../audio";
import { strokeAt } from "./film";
import { RainWindow } from "./RainWindow";

/** The glass of the painted window in Felice's bedroom (image fractions). */
export const BEDROOM_PANE = { x: .2193, y: .5582, width: .0199, height: .1499 } as const;
/** How long one stroke flickers (ms). */
const STROKE_MS = 1300;

/** `running`: only while the world is on screen (not paused, not behind the rotate prompt). Reduced effects: no flashes. */
export function StormLayer({ running, reduced, pane = BEDROOM_PANE }: { running: boolean; reduced: boolean; pane?: { x: number; y: number; width: number; height: number } }) {
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!running) return;
    let strike = 0, thunder = 0, frame = 0;
    const play = (strength: number) => {
      const start = performance.now();
      const tick = (now: number) => {
        const local = (now - start) / STROKE_MS;
        setFlash(strokeAt(local) * strength);
        if (local < 1) frame = requestAnimationFrame(tick);
      };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const next = (delay: number) => {
      strike = window.setTimeout(() => {
        if (!reduced) play(.75 + Math.random() * .25);
        // Light travels faster than sound: the thunder follows the flash.
        thunder = window.setTimeout(() => worldAudio.play("thunder"), 450 + Math.random() * 1200);
        next(9000 + Math.random() * 9000);
      }, delay);
    };
    next(2200 + Math.random() * 2500);
    return () => { window.clearTimeout(strike); window.clearTimeout(thunder); cancelAnimationFrame(frame); setFlash(0); };
  }, [running, reduced]);
  return <div className="adv-storm" data-testid="adv-storm" data-flash={flash > 0 ? "on" : "off"} aria-hidden="true" style={{ "--flash": flash } as CSSProperties}>
    <div className="adv-storm-pane rain-window" style={{ left: `${pane.x * 100}%`, top: `${pane.y * 100}%`, width: `${pane.width * 100}%`, height: `${pane.height * 100}%` }}><RainWindow/></div>
    {flash > 0 && <div className="adv-storm-flash" style={{ opacity: flash }}/>}
  </div>;
}
