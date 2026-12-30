import { create } from "zustand";
import { firstNote } from "@/content/lifeos";
import type { LightName, Move } from "./actions";

type State = {
  /** the 3D world has drawn its first frame */
  ready: boolean;
  /** the opening film has finished */
  opened: boolean;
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
  opened: false,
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
