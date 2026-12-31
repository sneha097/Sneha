"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { damp, spring, type Spring } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { KEYS } from "@/content/chapters";
import { colors, ink, textOn, wordTexture } from "./paint";
import { keycap } from "./shapes";
import { BOARD, KEY_H, RUNWAY } from "./layout";

const BASE = 0.22;
/** The height of each key top, so Sneha's feet stay on it. */
export const runwayTop = RUNWAY.map(() => BASE + KEY_H);

/** The key closest to the cursor. No aiming: anywhere near the board counts. */
function nearest() {
  const { x, z } = live.cursor;
  if (Math.abs(x - BOARD.x) > BOARD.w / 2 + 0.8 || Math.abs(z - BOARD.z) > BOARD.d / 2 + 0.8) return -1;
  let best = 0;
  let distance = Infinity;
  RUNWAY.forEach((k, i) => {
    const d = ((k.x - x) / k.w) ** 2 + ((k.z - z) / k.d) ** 2;
    if (d < distance) [best, distance] = [i, d];
  });
  return best;
}

/**
 * The skills. Nobody has to click: Sneha runs across as you scroll, each key
 * sinks under her feet, takes its colour and tells its story. Moving a cursor
 * over the board plays it by hand.
 */
export function Runway() {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const springs = useRef<Spring[]>(RUNWAY.map(() => ({ x: 0, v: 0 })));
  const lit = useRef(RUNWAY.map(() => 0));
  const cap = useMemo(() => keycap(RUNWAY[0].w, RUNWAY[0].d, KEY_H, 0.12), []);
  const parts = useMemo(
    () =>
      RUNWAY.map((k) => ({
        cap: new THREE.MeshStandardMaterial({ color: colors.cream, roughness: 0.46, vertexColors: true }),
        word: new THREE.MeshStandardMaterial({
          map: wordTexture(k.name, k.w - 0.4, 0.8, 0.64),
          color: ink,
          transparent: true,
          roughness: 0.6,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
        dull: new THREE.Color(colors.cream),
        full: new THREE.Color(k.color),
        dullInk: new THREE.Color(ink),
        fullInk: new THREE.Color(textOn(k.color)),
      })),
    [],
  );

  useFrame((_, dt) => {
    if ((live.chapter < KEYS && live.local < 0.3) || live.inside) return;
    const step = Math.min(dt, 1 / 30);
    const played = live.chapter === KEYS && live.cursorAge < 1.6 ? nearest() : -1;
    const shown = played >= 0 ? played : live.step;
    if (shown >= 0 && live.chapter === KEYS && useWorld.getState().skill !== shown) useWorld.getState().set({ skill: shown });

    RUNWAY.forEach((_, i) => {
      const pressed = i === live.step || i === played;
      const y = spring(springs.current[i], pressed ? -0.26 : 0, step, 420, 21);
      groups.current[i]!.position.y = BASE + y;
      runwayTop[i] = BASE + y + KEY_H;
      const on = pressed || i <= live.step || live.chapter > KEYS;
      lit.current[i] = damp(lit.current[i], on ? 1 : 0, 11, step);
      parts[i].cap.color.lerpColors(parts[i].dull, parts[i].full, lit.current[i]);
      parts[i].word.color.lerpColors(parts[i].dullInk, parts[i].fullInk, lit.current[i]);
      parts[i].cap.emissive.copy(parts[i].cap.color);
      parts[i].cap.emissiveIntensity = live.night * (0.1 + 0.34 * lit.current[i]);
      parts[i].word.emissive.copy(parts[i].word.color);
      parts[i].word.emissiveIntensity = live.night * 0.6;
    });
  });

  return (
    <>
      <mesh position={[BOARD.x, 0.11, BOARD.z]} castShadow receiveShadow>
        <boxGeometry args={[BOARD.w, 0.22, BOARD.d]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.5} />
      </mesh>
      {RUNWAY.map((k, i) => (
        <group key={k.name} ref={(g) => void (groups.current[i] = g)} position={[k.x, BASE, k.z]}>
          <mesh geometry={cap} material={parts[i].cap} castShadow receiveShadow />
          <mesh position={[0, KEY_H + 0.004, 0.02]} rotation-x={-Math.PI / 2} material={parts[i].word}>
            <planeGeometry args={[k.w - 0.4, 0.8]} />
          </mesh>
        </group>
      ))}
    </>
  );
}
