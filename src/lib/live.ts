import { Vector3 } from "three";

/** how long a dance lasts, in seconds */
export const DANCE = 5.2;

/**
 * Values that change every frame. They live in a plain object, not in React
 * state, so moving things never causes a re-render.
 */
export const live = {
  chapter: 0,
  /** progress inside the current chapter, 0 to 1 */
  local: 0,
  /** seconds since the opening film began, or -1 before it starts */
  film: -1,
  sneha: new Vector3(),
  /** the skill key under Sneha's feet */
  step: -1,
  /** the camera is inside the almirah */
  inside: false,
  /** how far along the line the note is, 0 to 5 */
  station: 0,
  /** nobody has touched anything for a while */
  idle: false,
  /** 0 by day, 1 at night */
  night: 0,
  /** seconds since Sneha began her last trick, and since she last landed hard */
  dance: 99,
  thump: 99,
  /** where the cursor touches the desk, and how recently it moved */
  cursor: new Vector3(0, 0, 999),
  cursorAge: 99,
};
