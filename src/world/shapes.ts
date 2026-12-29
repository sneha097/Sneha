import * as THREE from "three";

/** A keycap: wider at the foot, rounded corners, soft shade painted near the desk. */
export function keycap(w: number, d: number, h: number, taper = 0.1) {
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const steps = 7;
  const around = 4 * (steps + 1);
  const rings: [inset: number, y: number][] = [
    [0, 0],
    [0.025, h * 0.5],
    [taper - 0.03, h - 0.07],
    [taper, h - 0.02],
    [taper + 0.035, h],
  ];
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

  for (const [inset, y] of rings) {
    const W = w - 2 * inset;
    const D = d - 2 * inset;
    const r = 0.12;
    corners.forEach(([sx, sz], q) => {
      for (let k = 0; k <= steps; k++) {
        const a = ((q + k / steps) * Math.PI) / 2;
        positions.push(sx * (W / 2 - r) + r * Math.cos(a), y, sz * (D / 2 - r) + r * Math.sin(a));
        const t = Math.min(1, y / Math.min(h, 0.9));
        const shade = 0.5 + 0.5 * t;
        colors.push(shade * 1.02, shade * (0.9 + 0.1 * t), shade * (0.78 + 0.22 * t));
      }
    });
  }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < around; i++) {
      const a = j * around + i;
      const b = j * around + ((i + 1) % around);
      index.push(a, a + around, b + around, a, b + around, b);
    }
  const top = (rings.length - 1) * around;
  for (let i = 1; i < around - 1; i++) index.push(top, top + i + 1, top + i);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export const lathe = (profile: [number, number][], segments = 72) =>
  new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments);

/** Press ribs into a lathed glass, like a cutting chai glass. */
export function ribbed(g: THREE.BufferGeometry, from: number, to: number, depth: number) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < from || y > to) continue;
    const s = 1 + depth * Math.abs(Math.cos(6 * Math.atan2(p.getZ(i), p.getX(i))));
    p.setX(i, p.getX(i) * s);
    p.setZ(i, p.getZ(i) * s);
  }
  g.computeVertexNormals();
  return g;
}

/** Same sequence every visit, so the desk never shuffles itself. */
export function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
