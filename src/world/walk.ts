import { HELLO, KEYS, LIFE } from "@/content/chapters";
import { live } from "@/lib/live";
import { clamp, mix, ramp } from "@/lib/motion";
import { ALMIRAH, FILM_END, IN, LANDINGS, NAME, OUT, ROOM, RUNWAY, lineX, stationAt } from "./layout";
import { nameDip } from "./NameKeys";
import { runwayTop } from "./Runway";

export type Pose = {
  x: number;
  y: number;
  z: number;
  /** which way she faces. 0 looks at the visitor. undefined means "where she's going" */
  face?: number;
  sit: number;
  wave: number;
};

const BOOKS = { x: -5.1, y: 1.32, z: -1.3 };
const SEAT = { x: NAME[4].x, z: -1.66 };
const LAST = RUNWAY.length - 1;

/** A hop from one spot to the next, with a nice round arc. */
function hop(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, t: number, height: number) {
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) + Math.sin(t * Math.PI) * height, z: mix(a.z, b.z, t) };
}
const onLetter = (i: number) => ({ x: NAME[i].x, y: NAME[i].height - nameDip[i], z: NAME[i].z });

/** The opening film. She types her own name by jumping on it, then sits down on the A. */
function film(t: number): Pose {
  if (t < 1.85) return { ...BOOKS, face: Math.PI / 2, sit: 0, wave: 0 };
  for (let i = 0; i < NAME.length; i++) {
    if (t >= LANDINGS[i]) continue;
    const from = i ? onLetter(i - 1) : BOOKS;
    const start = i ? LANDINGS[i - 1] + 0.12 : 1.85;
    const p = clamp((t - start) / (LANDINGS[i] - start));
    return { ...hop(from, onLetter(i), p, 0.75), face: Math.PI / 2, sit: 0, wave: 0 };
  }
  const settle = ramp(t, LANDINGS[4] + 0.35, FILM_END - 0.2);
  const top = onLetter(4);
  return {
    x: SEAT.x,
    y: top.y - settle * 0.27,
    z: mix(top.z, SEAT.z, settle),
    face: mix(Math.PI / 2, 0, settle),
    sit: settle,
    wave: ramp(t, FILM_END - 0.4, FILM_END),
  };
}

export function pose(): Pose {
  const { chapter, local } = live;
  live.step = -1;

  if (chapter === HELLO) {
    if (local < 0.16) return film(live.film);
    const ground = { x: 4.9, y: 0, z: 1.3 };
    const seat = { x: SEAT.x, y: NAME[4].height - 0.27, z: SEAT.z };
    const first = { x: RUNWAY[0].x, y: runwayTop[0], z: RUNWAY[0].z };
    if (local < 0.34) return { ...hop(seat, ground, ramp(local, 0.16, 0.34), 0.5), sit: 1 - ramp(local, 0.16, 0.22), wave: 0 };
    const foot = { x: first.x - 2.4, y: 0, z: first.z + 0.4 };
    if (local < 0.9) {
      const t = ramp(local, 0.34, 0.9);
      return { x: mix(ground.x, foot.x, t), y: 0, z: mix(ground.z, foot.z, t), sit: 0, wave: 0 };
    }
    return { ...hop(foot, first, ramp(local, 0.9, 1), 0.6), sit: 0, wave: 0 };
  }

  if (chapter === KEYS) {
    // Each key gets an equal share of the scroll: stand on it, then hop on.
    const at = clamp(local) * RUNWAY.length;
    const i = Math.min(LAST, Math.floor(at));
    live.step = i;
    const move = i === LAST ? 0 : ramp(at - i, 0.62, 1);
    const a = { x: RUNWAY[i].x, y: runwayTop[i], z: RUNWAY[i].z + 0.48 };
    if (!move) return { ...a, sit: 0, wave: 0, face: 0.35 };
    const b = { x: RUNWAY[i + 1].x, y: runwayTop[i + 1], z: RUNWAY[i + 1].z + 0.48 };
    return { ...hop(a, b, move, 0.55), sit: 0, wave: 0 };
  }

  const last = { x: RUNWAY[LAST].x, y: runwayTop[LAST], z: RUNWAY[LAST].z + 0.48 };
  const down = { x: last.x + 1.4, y: 0, z: 3.1 };
  const door = { x: ALMIRAH.x - 2.2, y: 0, z: 0.7 };

  if (chapter === LIFE) {
    if (local < 0.02) return { ...hop(last, down, ramp(local, 0, 0.02), 0.6), sit: 0, wave: 0 };
    if (local < 0.095) {
      const t = ramp(local, 0.02, 0.095);
      return { x: mix(down.x, door.x, t), y: 0, z: mix(down.z, door.z, t), sit: 0, wave: 0 };
    }
    if (local < IN) return { ...door, face: 2.5, sit: 0, wave: ramp(local, 0.1, 0.12) * (1 - ramp(local, 0.14, 0.17)) };
    if (local < OUT) {
      // Inside, she runs along under the washing line and looks up at the work.
      const s = stationAt(local);
      const moving = s % 1 > 0.78 && s < 3.99;
      return { x: lineX(s) + 1.5, y: 0, z: ROOM.z + 2.6, face: moving ? undefined : 3.6, sit: 0, wave: 0 };
    }
  }
  return { x: ALMIRAH.x - 0.35, y: 0, z: 1.5, face: 0.15, sit: 0, wave: 1 };
}
