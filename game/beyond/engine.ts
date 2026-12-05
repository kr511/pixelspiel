// The engine of „Jenseits der Zeit“: the shared adventure engine with this story.
import { createAdventureEngine } from "../adventure/engine.ts";
import { JENSEITS_DER_ZEIT } from "./content.ts";

export const BEYOND = createAdventureEngine(JENSEITS_DER_ZEIT);
