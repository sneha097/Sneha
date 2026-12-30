"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { profile } from "@/content/profile";
import { live } from "@/lib/live";
import { ramp } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { LANDINGS } from "./layout";
import { noteTexture } from "./paint";
import { seeded } from "./shapes";

const EVERY = 3.6; // seconds per headache
const list = profile.headaches;

/** Sticky notes that slap onto the chai glass, one for every headache in the headline. */
export function Headaches() {
  const cards = useRef<(THREE.Mesh | null)[]>([]);
  const maps = useMemo(() => list.map((h, i) => noteTexture(h.note, 1.7, 1.7, ["#ffe36a", "#ffb56b", "#a9dccb", "#ffe36a"][i % 4], 0.17)), []);
  const clock = useRef(0);

  useFrame((_, dt) => {
    if (live.sneha.x > 14 || live.film < LANDINGS[1]) return;
    clock.current += Math.min(dt, 0.05);
    const turn = Math.floor(clock.current / EVERY);
    const t = clock.current - turn * EVERY;
    const now = turn % list.length;
    if (useWorld.getState().headache !== now) useWorld.getState().set({ headache: now });
    cards.current.forEach((m, i) => {
      if (!m) return;
      const old = (now + list.length - 1) % list.length;
      const tilt = [0.07, -0.06, 0.04, -0.08][i % 4];
      if (i === now) {
        const k = ramp(t, 0, 0.42);
        m.visible = true;
        m.position.set(5.32 + (1 - k) * 2.4, 2.05 + (1 - k) * 2.6, -1.18 + (1 - k) * 3.2);
        m.rotation.set((1 - k) * 0.9, -0.16 + (1 - k) * 1.4, tilt + (1 - k) * 1.2);
      } else if (i === old && turn > 0 && t < 1.3) {
        const k = t / 1.3;
        m.visible = true;
        m.position.set(5.32 - Math.sin(k * 5) * 0.5, 2.05 - k * k * 2.3, -1.12 + k * 1.1);
        m.rotation.set(-k * 1.4, -0.16, tilt + Math.sin(k * 6) * 0.6);
      } else m.visible = false;
    });
  });

  return list.map((h, i) => (
    <mesh key={h.note} ref={(m) => void (cards.current[i] = m)} visible={false} castShadow>
      <planeGeometry args={[1.7, 1.7, 1, 1]} />
      <meshStandardMaterial map={maps[i]} side={THREE.DoubleSide} roughness={0.9} />
    </mesh>
  ));
}

/** Dust in the sunlight. At two centimetres tall, you would see it. */
export function Dust() {
  const points = useRef<THREE.Points>(null);
  const { geometry, seeds } = useMemo(() => {
    const random = seeded(8);
    const count = 90;
    const seeds = Array.from({ length: count }, () => [random() * 16 - 8, random() * 6, random() * 11 - 5, random() * 6] as const);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return { geometry, seeds };
  }, []);
  const soft = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, "rgba(255,244,214,1)");
    r.addColorStop(1, "rgba(255,244,214,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame(({ clock }) => {
    const p = points.current!;
    p.visible = !live.inside;
    if (live.inside) return;
    const t = clock.elapsedTime;
    const a = geometry.attributes.position;
    p.position.x = live.sneha.x;
    seeds.forEach(([x, y, z, o], i) => {
      a.setXYZ(i, x + Math.sin(t * 0.17 + o) * 0.7, ((y + t * 0.05) % 6) + Math.sin(t * 0.5 + o) * 0.12, z + Math.cos(t * 0.13 + o) * 0.6);
    });
    a.needsUpdate = true;
  });
  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial map={soft} size={0.05} transparent opacity={0.75} depthWrite={false} />
    </points>
  );
}
