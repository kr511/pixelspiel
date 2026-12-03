// Which adventure the interface shows. Game.tsx provides the engine of the running story;
// the adventure components (AdventureUI, PuzzlePanel) read chapters, puzzles, items and texts from it.
import { createContext, useContext } from "react";
import { ADVENTURE, type AdventureEngine } from "./engine";

export const AdventureEngineContext = createContext<AdventureEngine>(ADVENTURE);
export const useAdventureEngine = () => useContext(AdventureEngineContext);
