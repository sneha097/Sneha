"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HELLO, KEYS, LIFE } from "@/content/chapters";
import { live } from "@/lib/live";
import { clamp, damp, mix, ramp } from "@/lib/motion";
import { locate, scrolled } from "@/lib/scroll";
import { useWorld } from "@/lib/store";
import { ALMIRAH, BOARD, FILM_END, IN, KEYHOLE, LANDINGS, OUT, ROOM, lineX, stationAt } from "./layout";

type Shot = [px: number, py: number, pz: number, lx: number, ly: number, lz: number];
const blend = (a: Shot, b: Shot, t: number) => a.map((v, i) => mix(v, b[i], t)) as Shot;

/** Runs the clock: scroll, film and cursor go in, camera position comes out. */
export function Rig() {
  const { camera, size, pointer, raycaster } = useThree();
  const eye = useRef<Shot | null>(null);
  const sway = useRef({ x: 0, y: 0 });
  const soft = useRef(-1);
  const curtain = useRef<HTMLElement | null>(null);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9), []);
  const slim = size.width / size.height < 0.75;

  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.fov = slim ? 52 : 38;
    // Lift the scene a little so the words have clean desk to sit on.
    c.setViewOffset(size.width, size.height, 0, size.height * (slim ? 0.13 : 0.06), size.width, size.height);
    c.updateProjectionMatrix();
    eye.current = null;
  }, [camera, size, slim]);

  useEffect(() => {
    const seen = () => (live.cursorAge = 0);
    addEventListener("pointermove", seen, { passive: true });
    addEventListener("pointerdown", seen, { passive: true });
    return () => {
      removeEventListener("pointermove", seen);
      removeEventListener("pointerdown", seen);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    // A mouse wheel moves in jumps. Easing the position turns them into a walk.
    soft.current = soft.current < 0 ? scrolled() : damp(soft.current, scrolled(), 7, dt);
    const { chapter, local } = locate(soft.current);
    live.chapter = chapter;
    live.local = local;
    live.cursorAge += dt;

    const world = useWorld.getState();
    if (live.film >= 0 && live.film < 90) live.film += dt;
    if (live.film >= 0 && !world.opened) {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still || chapter > HELLO || local > 0.05) live.film = 99;
      if (live.film > LANDINGS[4]) world.set({ opened: true });
    }
    if (world.chapter !== chapter) world.set({ chapter });
    const leaving = chapter > HELLO || local > 0.17;
    if (world.leaving !== leaving) world.set({ leaving });

    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(plane, live.cursor);

    const film = clamp(live.film, 0, 99);
    // The film opens at human height, then drops until the keyboard is a city.
    const human: Shot = slim ? [2, 36, 22, 2, 0, -3] : [7, 29, 17, 6.5, 0, -3.5];
    const wake: Shot = slim ? [-3.6, 2.6, 7.4, -3.2, 1.7, -2] : [-5.6, 2.2, 3.4, -3.4, 1.7, -2.1];
    const follow: Shot = slim ? [-0.6, 2.9, 10, -0.4, 1.6, -2] : [-0.4, 2.9, 5.4, 0.4, 1.8, -2.2];
    const hero: Shot = slim ? [-0.15, 1.9, 15, -0.15, 1.15, -2] : [0.9, 1.25, 7.4, 1.15, 1.32, -2.1];
    const x = live.sneha.x;
    const walk: Shot = slim ? [x - 0.6, 2.6, 9, x + 1.2, 0.9, -1.5] : [x - 1.6, 2.5, 7.4, x + 1.7, 0.95, -1.8];
    const lean = clamp((x - BOARD.x) / (BOARD.w / 2), -1, 1);
    const board: Shot = slim
      ? [mix(BOARD.x, x, 0.72), 9.6, 7.6, mix(BOARD.x, x, 0.78), 0, -0.9]
      : [BOARD.x + lean * 1.7, 9.0, 8.5, BOARD.x + lean * 0.7 + 0.1, 0, -0.95];
    const A = ALMIRAH.x;
    const almirah: Shot = slim ? [A, 2.3, 13.4, A, 1.9, -2] : [A - 2.2, 1.7, 9.6, A - 1.5, 2.75, -2.4];
    const hole: Shot = [KEYHOLE.x, KEYHOLE.y, KEYHOLE.z + 0.42, KEYHOLE.x, KEYHOLE.y, KEYHOLE.z - 2];

    let shot: Shot;
    let inside = false;
    let dark = 0;
    if (chapter === HELLO) {
      shot = blend(human, wake, ramp(film, 0.35, 1.95));
      shot = blend(shot, follow, ramp(film, 2.0, 3.4));
      shot = blend(shot, hero, ramp(film, 3.5, FILM_END));
      shot = blend(shot, walk, ramp(local, 0.1, 0.5));
      shot = blend(shot, board, ramp(local, 0.68, 1));
    } else if (chapter === KEYS) shot = board;
    else if (chapter === LIFE && local < IN) {
      shot = blend(board, walk, ramp(local, 0, 0.03));
      shot = blend(shot, almirah, ramp(local, 0.035, 0.095));
      shot = blend(shot, hole, ramp(local, 0.135, IN - 0.004));
      dark = ramp(local, IN - 0.018, IN - 0.004);
    } else if (chapter === LIFE && local < OUT) {
      inside = true;
      const s = stationAt(local);
      const at = lineX(s);
      const wall = ramp(s, 2.85, 3.05);
      shot = slim
        ? [at, 3.3, ROOM.z + mix(13.4, 14.6, wall), at, 2.35, ROOM.z - 1]
        : [at - 1.6, 3.0, ROOM.z + mix(9.6, 10.6, wall), at - 1.2, 2.75, ROOM.z - 1];
      dark = Math.max(1 - ramp(local, IN, IN + 0.014), ramp(local, OUT - 0.012, OUT));
    } else {
      shot = almirah;
      dark = chapter === LIFE ? 1 - ramp(local, OUT, OUT + 0.012) : 0;
    }
    if (inside !== live.inside) eye.current = shot;
    live.inside = inside;
    live.station = inside ? stationAt(local) : 0;
    const station = inside ? Math.floor(live.station) : -1;
    if (world.station !== station) world.set({ station });
    curtain.current ??= document.getElementById("dark");
    if (curtain.current) curtain.current.style.opacity = String(dark);

    const now = (eye.current ??= shot);
    const k = 1 - Math.exp(-(film < FILM_END ? 9 : 6.5) * dt);
    for (let i = 0; i < 6; i++) now[i] = mix(now[i], shot[i], k);
    const mouse = live.cursorAge < 4 ? 1 : 0;
    sway.current.x = mix(sway.current.x, pointer.x * mouse, 0.05);
    sway.current.y = mix(sway.current.y, pointer.y * mouse, 0.05);
    camera.position.set(now[0] + sway.current.x * 0.35, now[1] + sway.current.y * 0.18, now[2]);
    camera.lookAt(now[3], now[4], now[5]);
  }, -1);

  return null;
}
