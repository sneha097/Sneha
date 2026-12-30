"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { DANCE, live } from "@/lib/live";
import { clamp, spring, type Spring } from "@/lib/motion";
import { colors, textOn, wordTexture } from "./paint";
import { keycap } from "./shapes";
import { FILM_END, LANDINGS, NAME } from "./layout";

const SUNK = 0.55;
/** How far each letter is pushed down right now. Sneha reads this to stay on top. */
export const nameDip = NAME.map(() => SUNK);

/** Five plain keys. Each one wakes up in colour when Sneha lands on it. */
export function NameKeys() {
  const keys = useRef<(THREE.Group | null)[]>([]);
  const springs = useRef<Spring[]>(NAME.map(() => ({ x: -SUNK, v: 0 })));
  const kicked = useRef<boolean[]>(NAME.map(() => false));
  const parts = useMemo(
    () =>
      NAME.map((k) => {
        const cap = new THREE.MeshStandardMaterial({ color: colors.cream, roughness: 0.46, vertexColors: true });
        const word = new THREE.MeshStandardMaterial({
          map: wordTexture(k.letter, 1.05, 1.25, 1.02),
          color: textOn(k.color),
          transparent: true,
          opacity: 0,
          roughness: 0.6,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        });
        return { geometry: keycap(1.36, 1.05, k.height, 0.13), cap, word, full: new THREE.Color(k.color), dull: new THREE.Color(colors.cream) };
      }),
    [],
  );

  useFrame((_, dt) => {
    const step = Math.min(dt, 1 / 30);
    NAME.forEach((k, i) => {
      const s = springs.current[i];
      const landed = live.film >= LANDINGS[i];
      if (landed && !kicked.current[i]) {
        kicked.current[i] = true;
        if (live.film < 90) s.v = -5.5;
      }
      const played = live.film > FILM_END && live.cursorAge < 1.5 && live.cursor.z < 0.2 && Math.abs(live.cursor.x - k.x) < 0.72;
      const y = spring(s, landed ? (played ? -0.3 : live.dance < DANCE ? -Math.max(0, Math.sin(live.dance * 9 - i * 1.25)) * 0.34 : 0) : -SUNK, step);
      nameDip[i] = -y;
      keys.current[i]!.position.y = y;
      const lit = landed ? clamp((live.film - LANDINGS[i]) / 0.28) : 0;
      parts[i].cap.color.lerpColors(parts[i].dull, parts[i].full, lit);
      parts[i].word.opacity = lit;
      // Backlit at night, like a proper keyboard.
      parts[i].cap.emissive.copy(parts[i].full);
      parts[i].cap.emissiveIntensity = live.night * lit * 0.42;
      parts[i].word.emissive.copy(parts[i].word.color);
      parts[i].word.emissiveIntensity = live.night * 0.7;
    });
  });

  return NAME.map((k, i) => (
    <group key={i} ref={(g) => void (keys.current[i] = g)} position={[k.x, 0, k.z]}>
      <mesh geometry={parts[i].geometry} material={parts[i].cap} castShadow receiveShadow />
      <mesh position={[0, k.height * 0.52, 0.512]} rotation-x={-0.022} material={parts[i].word} receiveShadow>
        <planeGeometry args={[1.05, 1.25]} />
      </mesh>
    </group>
  ));
}
