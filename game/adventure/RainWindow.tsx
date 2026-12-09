// A rainy window pane: glass with streaks and running drops, a cross frame and a reflection. During a
// lightning stroke (--flash on an ancestor) the glass lights up, the bolt shows behind it and a cold beam
// falls from the window into the room. The parent places and sizes it (class "rain-window").
import "./rain-window.css";

const DROPS = [[18, 0, 3.1], [62, 1.2, 4.3], [35, 2.1, 3.7], [80, .4, 5.2], [48, 3.3, 4.8], [25, 4.1, 3.4], [70, 2.7, 4.1]] as const;

export function RainWindow() {
  return <>
    <em className="window-spill"/>
    <span className="window-pane">
      <svg className="window-bolt" viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M13 -2 L8 24 L14 27 L6 55 L12 58 L4 102 M8 24 L3 38 M12 58 L17 74"/></svg>
      <i/><i/>
      {DROPS.map(([x, delay, duration], index) => <b key={index} style={{ left: `${x}%`, animationDelay: `${-delay}s`, animationDuration: `${duration}s` }}/>)}
    </span>
  </>;
}
