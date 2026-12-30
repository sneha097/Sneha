"use client";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { DANCE, live } from "@/lib/live";
import { LANDINGS, NAME } from "./layout";
import { ATLAS, alphabetTexture, colors, textOn } from "./paint";
import { keycap, seeded } from "./shapes";

const HEIGHTS = [0.75, 1.15, 1.7, 2.6];
type Key = { x: number; z: number; tall: number; slot: number; color: string; letter: number; phase: number };

function plan() {
  const random = seeded(77);
  const mix = [colors.cream, colors.cream, colors.cream, colors.cream, colors.teal, colors.red, colors.mustard];
  const counts = HEIGHTS.map(() => 0);
  const keys: Key[] = [];
  for (let row = 0; row < 8; row++)
    for (let col = -13; col < 11; col++) {
      const tall = Math.min(3, Math.floor(random() ** 2 * (2.2 + row * 0.32)));
      keys.push({
        x: col * 1.08 + (row % 2) * 0.5 - 0.4,
        z: -3.65 - row * 1.1,
        tall,
        slot: counts[tall]++,
        color: mix[Math.floor(random() * mix.length)],
        letter: Math.floor(random() * 26),
        phase: random() * 6,
      });
    }
  return { keys, counts };
}

/**
 * The skyline behind the name: 192 keys in four draw calls. They dip under the
 * cursor like piano keys, and a slow wave rolls through when nobody is there.
 */
export function KeyCity() {
  const { keys, counts } = useMemo(plan, []);
  const caps = useMemo(() => HEIGHTS.map((h) => keycap(1, 1, h)), []);
  const plastic = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.46, vertexColors: true }), []);
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([]);
  const dips = useMemo(() => new Float32Array(keys.length), [keys]);
  const lettered = useMemo(() => keys.filter((k) => k.z > -8.2), [keys]);

  const letters = useMemo(() => {
    const position: number[] = [], uv: number[] = [], color: number[] = [], index: number[] = [];
    lettered.forEach((k) => {
      const base = position.length / 3;
      const u = (k.letter % ATLAS) / ATLAS;
      const v = 1 - (Math.floor(k.letter / ATLAS) + 1) / ATLAS;
      const c = new THREE.Color(textOn(k.color));
      for (const [a, b, s, t] of [[-0.3, -0.3, 0, 0], [0.3, -0.3, 1, 0], [0.3, 0.3, 1, 1], [-0.3, 0.3, 0, 1]]) {
        position.push(k.x + a, HEIGHTS[k.tall] * 0.5 + b, k.z + 0.492 - b * 0.06);
        uv.push(u + s / ATLAS, v + t / ATLAS);
        color.push(c.r, c.g, c.b);
      }
      index.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }, [lettered]);
  const atlas = useMemo(alphabetTexture, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (const k of keys) {
      const mesh = meshes.current[k.tall]!;
      mesh.setMatrixAt(k.slot, m.makeTranslation(k.x, 0, k.z));
      mesh.setColorAt(k.slot, c.set(k.color));
    }
  }, [keys]);

  useFrame(({ clock }, dt) => {
    if (live.sneha.x > 16) return; // out of sight, no work
    const t = clock.elapsedTime;
    const present = live.cursorAge < 2.5;
    const m = new THREE.Matrix4();
    const ease = 1 - Math.exp(-9 * Math.min(dt, 0.05));
    // Every time Sneha lands on a letter, a ring runs out through the city.
    const rings = LANDINGS.map((at, i) => ({ age: live.film - at, x: NAME[i].x })).filter((r) => r.age > 0 && r.age < 1.6);
    if (live.thump < 1.6) rings.push({ age: live.thump, x: live.sneha.x });
    keys.forEach((k, i) => {
      const away = (k.x - live.cursor.x) ** 2 + (k.z - live.cursor.z) ** 2;
      const press = present ? Math.exp(-away / 3.4) * 0.6 : 0;
      const wave = Math.max(0, Math.sin(k.x * 0.42 - t * 1.35 + k.z * 0.3) - 0.72) * 0.75;
      let shock = 0;
      if (live.dance < DANCE) shock = Math.max(0, Math.sin(live.dance * 9 - Math.hypot(k.x - live.sneha.x, k.z + 2) * 0.9)) * 0.5 * Math.min(1, (DANCE - live.dance) * 2);
      for (const r of rings) shock += Math.exp(-((Math.hypot(k.x - r.x, k.z + 2) - r.age * 9) ** 2) / 1.1) * (1 - r.age / 1.6) * 0.9;
      dips[i] += (press + wave + shock - dips[i]) * (shock ? 0.6 : ease);
      meshes.current[k.tall]!.setMatrixAt(k.slot, m.makeTranslation(k.x, -Math.min(dips[i], HEIGHTS[k.tall] * 0.55), k.z));
    });
    for (const mesh of meshes.current) mesh!.instanceMatrix.needsUpdate = true;

    const p = letters.attributes.position;
    lettered.forEach((k, j) => {
      const dip = Math.min(dips[keys.indexOf(k)], HEIGHTS[k.tall] * 0.55);
      const y = HEIGHTS[k.tall] * 0.5 - dip;
      p.setY(j * 4, y - 0.3);
      p.setY(j * 4 + 1, y - 0.3);
      p.setY(j * 4 + 2, y + 0.3);
      p.setY(j * 4 + 3, y + 0.3);
    });
    p.needsUpdate = true;
  });

  return (
    <>
      {HEIGHTS.map((_, i) => (
        <instancedMesh
          key={i}
          ref={(m) => void (meshes.current[i] = m)}
          args={[caps[i], plastic, counts[i]]}
          castShadow
          receiveShadow
          frustumCulled={false}
        />
      ))}
      <mesh geometry={letters} frustumCulled={false}>
        <meshStandardMaterial map={atlas} transparent vertexColors roughness={0.6} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-1.4, 0.02, -7.2]}>
        <planeGeometry args={[25.4, 9.2]} />
        <meshBasicMaterial color="#ffa85a" />
      </mesh>
    </>
  );
}
