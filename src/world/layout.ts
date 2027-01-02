import { ROW, skills } from "@/content/skills";
import { colors } from "./paint";
import { clamp, ramp } from "@/lib/motion";

/** Where things stand. x runs along the walk, y is up, z comes towards you. */
export const NAME = "SNEHA".split("").map((letter, i) => ({
  letter,
  x: -3.02 + i * 1.43,
  z: -2.1,
  height: [2.5, 2, 2.3, 1.95, 2.45][i],
  color: [colors.red, colors.cream, colors.teal, colors.cream, colors.mustard][i],
}));

/** The opening film: when Sneha's feet touch each letter, in seconds. */
export const LANDINGS = [2.3, 2.8, 3.3, 3.8, 4.35];
export const FILM_END = 5.7;

const KEY_W = 2.42;
const KEY_D = 1.62;
export const KEY_H = 0.62;
const ROWS = Math.ceil(skills.length / ROW);
/** The front edge stays where it is. More rows make the board grow towards the books. */
export const BOARD = { x: 20.4, z: 1.49 - (ROWS / 2) * KEY_D, w: ROW * KEY_W + 0.5, d: ROWS * KEY_D + 0.45 };

const palette = [colors.red, colors.mustard, colors.teal, colors.navy, colors.plum];

/** Skill keys in running order. Every second row runs back the other way. */
export const RUNWAY = skills.map((skill, i) => {
  const row = Math.floor(i / ROW);
  const step = i % ROW;
  const column = row % 2 ? ROW - 1 - step : step;
  return {
    ...skill,
    x: BOARD.x + (column - (ROW - 1) / 2) * KEY_W,
    z: BOARD.z + (row - (ROWS - 1) / 2) * KEY_D,
    w: KEY_W - 0.1,
    d: KEY_D - 0.1,
    color: palette[row % palette.length],
  };
});

/** Everything after the keys, left to right along the desk. */
export const WORK_X = [35, 42];
export const STAIRS = [50, 53.1, 56.2].map((x, i) => ({ x, y: 0.78 * (i + 1), z: -1.9 }));
export const CORK_X = 65.5;
export const PROOF_X = 88;
export const WASTE_X = 99;
export const DIVA_X = 109;
export const MAIL_X = 119;

/** LIFE OS from the outside. The camera flies in through the locker's keyhole. */
export const ALMIRAH = { x: 76, z: -3.2 };
export const KEYHOLE = { x: ALMIRAH.x - 0.95, y: 2.3, z: ALMIRAH.z + 0.86 };

/** LIFE OS from the inside: a long room, kept far behind the desk. */
export const ROOM = { x: 30, z: -70 };
export const STOPS = [0, 9.5, 19, 29.5, 29.5].map((x) => ROOM.x + x);
/** when the camera goes in and comes out, as progress through the chapter */
export const IN = 0.2;
export const OUT = 0.92;

/** 0 to 5 while inside: the whole part is the stop, the rest is progress there. */
export const stationAt = (local: number) => clamp((local - IN) / (OUT - IN), 0, 0.9999) * STOPS.length;

/** Where the note hangs on the line. It waits at each stop, then slides on. */
export function lineX(station: number) {
  const i = Math.floor(station);
  const from = STOPS[i];
  const to = STOPS[Math.min(i + 1, STOPS.length - 1)];
  return from + (to - from) * ramp(station - i, 0.78, 1);
}
