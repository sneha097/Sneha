"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HELLO, KEYS } from "@/content/chapters";
import { live } from "@/lib/live";
import { clamp, damp, mix, ramp } from "@/lib/motion";
import { locate, scrolled } from "@/lib/scroll";
import { useWorld } from "@/lib/store";
import { BOARD, FILM_END } from "./layout";

type Shot = [px: number, py: number, pz: number, lx: number, ly: number, lz: number];
const blend = (a: Shot, b: Shot, t: number) => a.map((v, i) => mix(v, b[i], t)) as Shot;

/** Runs the clock: scroll, film and cursor go in, camera position comes out. */
export function Rig() {
  const { camera, size, pointer, raycaster } = useThree();
  const eye = useRef<Shot | null>(null);
  const sway = useRef({ x: 0, y: 0 });
  const soft = useRef(-1);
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
      if (live.film > FILM_END - 0.5) world.set({ opened: true });
    }
    if (world.chapter !== chapter) world.set({ chapter });
    const leaving = chapter > HELLO || local > 0.17;
    if (world.leaving !== leaving) world.set({ leaving });

    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(plane, live.cursor);

    const film = clamp(live.film, 0, 99);
    const wake: Shot = slim ? [-3.6, 2.6, 7.4, -3.2, 1.7, -2] : [-5.4, 2.1, 3.6, -3.6, 1.75, -2.1];
    const follow: Shot = slim ? [-0.6, 2.9, 10, -0.4, 1.6, -2] : [-0.6, 2.7, 5.3, 0.2, 1.9, -2.2];
    const hero: Shot = slim ? [-0.15, 1.9, 15, -0.15, 1.15, -2] : [0.35, 1.2, 6.9, 0.45, 1.3, -2.1];
    const x = live.sneha.x;
    const walk: Shot = slim ? [x - 0.6, 2.6, 9, x + 1.2, 0.9, -1.5] : [x - 1.6, 2.5, 7.4, x + 1.7, 0.95, -1.8];
    const lean = clamp((x - BOARD.x) / (BOARD.w / 2), -1, 1);
    const board: Shot = slim
      ? [mix(BOARD.x, x, 0.72), 9.6, 7.6, mix(BOARD.x, x, 0.78), 0, -0.9]
      : [BOARD.x + lean * 1.7, 9.0, 8.5, BOARD.x + lean * 0.7 + 0.1, 0, -0.95];
    const end: Shot = slim ? [x + 0.4, 2.4, 7.4, x + 0.4, 1.0, -1] : [x + 2.5, 2.2, 6.4, x + 2.0, 0.55, -1.2];

    let shot: Shot;
    if (chapter === HELLO) {
      shot = blend(blend(wake, follow, ramp(film, 0.2, 2.2)), hero, ramp(film, 2.4, FILM_END));
      shot = blend(shot, walk, ramp(local, 0.1, 0.5));
      shot = blend(shot, board, ramp(local, 0.68, 1));
    } else if (chapter === KEYS) shot = blend(board, end, ramp(local, 0.965, 1));
    else shot = end;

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
