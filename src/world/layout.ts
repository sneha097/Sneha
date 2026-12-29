import { ROW, skills } from "@/content/skills";
import { colors } from "./paint";

/** Where things stand. x runs along the walk, y is up, z comes towards you. */
export const NAME = "SNEHA".split("").map((letter, i) => ({
  letter,
  x: -3.02 + i * 1.43,
  z: -2.1,
  height: [2.5, 2, 2.3, 1.95, 2.45][i],
  color: [colors.red, colors.cream, colors.teal, colors.cream, colors.mustard][i],
}));

/** The opening film: when Sneha's feet touch each letter, in seconds. */
export const LANDINGS = [0.9, 1.45, 2.0, 2.55, 3.15];
export const FILM_END = 4.5;

const KEY_W = 2.42;
const KEY_D = 1.62;
export const KEY_H = 0.62;
export const BOARD = { x: 20.4, z: -1.75, w: ROW * KEY_W + 0.5, d: 4 * KEY_D + 0.45 };

const palette = [colors.red, colors.mustard, colors.teal, colors.navy];

/** Skill keys in running order. Every second row runs back the other way. */
export const RUNWAY = skills.map((skill, i) => {
  const row = Math.floor(i / ROW);
  const step = i % ROW;
  const column = row % 2 ? ROW - 1 - step : step;
  return {
    ...skill,
    x: BOARD.x + (column - (ROW - 1) / 2) * KEY_W,
    z: BOARD.z + (row - 1.5) * KEY_D,
    w: KEY_W - 0.1,
    d: KEY_D - 0.1,
    color: palette[row],
  };
});
