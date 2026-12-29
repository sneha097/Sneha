export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const ramp = (x: number, from: number, to: number) => smooth(clamp((x - from) / (to - from)));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ease towards a target at the same speed on a 60 Hz laptop and a 120 Hz phone. */
export const damp = (now: number, target: number, speed: number, dt: number) =>
  mix(now, target, 1 - Math.exp(-speed * dt));

export type Spring = { x: number; v: number };
export function spring(s: Spring, target: number, dt: number, stiffness = 260, damping = 15) {
  s.v += ((target - s.x) * stiffness - s.v * damping) * dt;
  s.x += s.v * dt;
  return s.x;
}
