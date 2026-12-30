import { create } from "zustand";
import { firstNote } from "@/content/lifeos";
import type { LightName, Move } from "./actions";

type State = {
  /** the 3D world has drawn its first frame */
  ready: boolean;
  /** the 3D could not start, so the words carry the page alone */
  flat: boolean;
  /** a quick fade is hiding a long jump, and how many jumps there have been */
  veil: boolean;
  cut: number;
  /** which job or class is being shown */
  part: number;
  /** how each PromptProof question went. Empty means not asked yet */
  marks: (boolean | "asking" | null)[];
  chapter: number;
  /** Sneha has left her seat, so the headline steps aside */
  leaving: boolean;
  /** the skill shown in the big caption */
  skill: number;
  touring: boolean;
  /** where hands-free mode should stop, in screens. Empty means the end */
  tourEnd: number | null;
  /** which line of the headline is showing */
  line: number;
  /** the light on the desk. Empty means the visitor's own time of day */
  light: LightName | null;
  /** the last thing Sneha was asked to do */
  act: { move: Move; id: number } | null;
  /** Sneh-AI is answering, so Sneha talks with her hands */
  talking: boolean;
  /** the note travelling through LIFE OS, and the stop it has reached (-1 is outside) */
  note: string;
  station: number;
  set: (next: Partial<Omit<State, "set">>) => void;
};

/** Only things the page must redraw for. Per-frame values are in live.ts. */
export const useWorld = create<State>((set) => ({
  ready: false,
  flat: false,
  veil: false,
  cut: 0,
  part: 0,
  marks: [null, null, null],
  chapter: 0,
  leaving: false,
  skill: 0,
  touring: false,
  tourEnd: null,
  line: 0,
  light: null,
  act: null,
  talking: false,
  note: firstNote,
  station: -1,
  set,
}));
