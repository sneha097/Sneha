import { create } from "zustand";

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
  set,
}));
