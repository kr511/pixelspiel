// The thunderstorm of a story's night (Ambience.weather === "storm"): rain runs down the painted
// window, now and then lightning lights up the room and, a moment later, thunder rolls in.
import { useEffect, useState } from "react";
import { worldAudio } from "../audio";

/** The glass of the painted window in Felice's bedroom (image fractions). */
export const BEDROOM_PANE = { x: .218, y: .555, width: .027, height: .16 } as const;

/** `running`: only while the world is on screen (not paused, not behind the rotate prompt). Reduced effects: no flashes. */
export function StormLayer({ running, reduced, pane = BEDROOM_PANE }: { running: boolean; reduced: boolean; pane?: { x: number; y: number; width: number; height: number } }) {
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!running) return;
    let strike = 0, thunder = 0;
    const next = (delay: number) => {
      strike = window.setTimeout(() => {
        if (!reduced) setFlash(Date.now());
        // Light travels faster than sound: the thunder follows the flash.
        thunder = window.setTimeout(() => worldAudio.play("thunder"), 450 + Math.random() * 1200);
        next(9000 + Math.random() * 9000);
      }, delay);
    };
    next(2200 + Math.random() * 2500);
    return () => { window.clearTimeout(strike); window.clearTimeout(thunder); };
  }, [running, reduced]);
  return <div className="adv-storm" data-testid="adv-storm" aria-hidden="true">
    <div className="adv-storm-pane" style={{ left: `${pane.x * 100}%`, top: `${pane.y * 100}%`, width: `${pane.width * 100}%`, height: `${pane.height * 100}%` }}><i/><i/></div>
    {flash > 0 && <div key={flash} className="adv-storm-flash"/>}
  </div>;
}
