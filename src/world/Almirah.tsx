"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { LIFE } from "@/content/chapters";
import { outcome, type Shelf, sortNote } from "@/lib/almirah";
import { live } from "@/lib/live";
import { clamp, damp, mix, ramp } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { Block, Plate, brass, inner, paints, steel, useTexture } from "./bits";
import { ALMIRAH, IN, KEYHOLE, OUT } from "./layout";
import { blobTexture, colors, noteTexture } from "./paint";
import { seeded } from "./shapes";

const W = 4.2;
const H = 6.4;
const D = 1.9;
/** where a note lands, for each kind of thing */
const spots: Record<Shelf, [number, number, number]> = {
  shelf: [ALMIRAH.x - 0.3, 3.75, ALMIRAH.z + 1],
  money: [ALMIRAH.x + 1.05, 1.5, ALMIRAH.z + 1.5],
  bills: [ALMIRAH.x - 1.05, 1.5, ALMIRAH.z + 1.5],
  diary: [ALMIRAH.x + 1.05, 2.3, ALMIRAH.z + 0.75],
  locker: [ALMIRAH.x - 0.95, 2.3, ALMIRAH.z + 1.1],
};

/** The cupboard every Indian home has. It opens by itself when Sneha arrives. */
export function Almirah() {
  const doors = useRef<(THREE.Group | null)[]>([]);
  const drawers = useRef<(THREE.Group | null)[]>([]);
  const dial = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const flyer = useRef<THREE.Mesh>(null);
  const open = useRef(0);
  const tried = useRef({ n: 0, age: 9 });
  const spin = useRef(0);
  const text = useWorld((s) => s.note);
  const note = useTexture(() => noteTexture(text, 1.5, 0.95), [text]);
  const shadow = useMemo(blobTexture, []);
  const books = useMemo(() => {
    const random = seeded(33);
    return Array.from({ length: 10 }, (_, i) => ({ h: 0.95 + random() * 0.35, c: paints[Math.floor(random() * paints.length)], x: -1.78 + i * 0.265 }));
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { chapter, local } = live;
    const here = chapter >= LIFE;
    open.current = damp(open.current, here && local > (chapter === LIFE ? 0.055 : -1) ? 1 : 0, 4.5, dt);
    doors.current.forEach((d, i) => d && (d.rotation.y = (i ? 1 : -1) * open.current * 2.5));
    lamp.current!.intensity = open.current * 5;

    // The note leaves Sneha's hands and leads the way into the keyhole.
    const f = flyer.current!;
    const t = chapter === LIFE ? ramp(local, 0.105, IN - 0.03) : 0;
    f.visible = t > 0 && t < 1;
    if (f.visible) {
      const from = { x: ALMIRAH.x - 2.2, y: 0.95, z: 1.1 };
      f.position.set(mix(from.x, KEYHOLE.x, t), mix(from.y, KEYHOLE.y, t) + Math.sin(t * Math.PI) * 1.1, mix(from.z, KEYHOLE.z + 0.1, t));
      f.rotation.set(-0.25 * (1 - t), Math.sin(t * 6) * 0.4 * (1 - t), Math.sin(t * 9) * 0.25 * (1 - t));
      f.scale.setScalar(mix(0.75, 0.16, clamp(t * t)));
    }
    // On the card outside, every note a visitor tries flies to its own shelf.
    const { note: said, tries } = useWorld.getState();
    const seen = tried.current;
    if (seen.n !== tries) {
      seen.n = tries;
      seen.age = 0;
    }
    seen.age += dt;
    const trying = tries > 0 && chapter === LIFE && local < IN && t === 0;
    const place = outcome(said).shelf;
    if (trying && seen.age < 1.1) {
      const k = ramp(seen.age, 0, 0.95);
      const to = place ? spots[place] : [ALMIRAH.x + 1.2, 0.2, 3.4];
      f.visible = true;
      f.position.set(mix(ALMIRAH.x - 2.2, to[0], k), mix(1, to[1], k) + Math.sin(k * Math.PI) * 1.3, mix(1.6, to[2], k));
      f.rotation.set(-0.2, Math.sin(k * 6) * 0.4 * (1 - k), Math.sin(k * 9) * 0.3 * (1 - k));
      f.scale.setScalar(mix(0.8, 0.45, k));
    }
    spin.current = damp(spin.current, trying && place === "locker" ? tries * 2.6 : 0, 4, dt);
    dial.current!.rotation.y = spin.current + chapter === LIFE ? ramp(local, 0.12, IN) * 5 : 5;

    // Back outside, the drawer that now holds the note slides open.
    const shelf = sortNote(useWorld.getState().note);
    const back = chapter > LIFE || (chapter === LIFE && local > OUT) || (trying && seen.age > 0.35);
    drawers.current.forEach((d, i) => {
      const mine = i === 0 ? shelf === "bills" : trying ? shelf === "money" : shelf !== "bills";
      d!.position.z = damp(d!.position.z, back && mine ? 0.9 : 0, 5, dt);
    });
  });

  return (
    <>
      <mesh position={[ALMIRAH.x, 0.012, ALMIRAH.z + 0.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[7, 5]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <mesh ref={flyer} visible={false} castShadow>
        <planeGeometry args={[1.5, 0.95]} />
        <meshStandardMaterial map={note} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <group position={[ALMIRAH.x, 0, ALMIRAH.z]}>
        <Block size={[W, H, 0.08]} at={[0, H / 2, -D / 2]} color={inner} rough={0.6} />
        {[-1, 1].map((s) => <Block key={s} size={[0.12, H, D]} at={[(s * W) / 2, H / 2, 0]} color={steel} rough={0.34} />)}
        <Block size={[W + 0.35, 0.2, D + 0.25]} at={[0, H + 0.02, 0]} color={steel} rough={0.34} />
        <Block size={[W + 0.12, 0.24, D]} at={[0, 0.12, 0]} color={steel} rough={0.34} />
        {[1.35, 3.15, 4.75].map((y) => <Block key={y} size={[W - 0.1, 0.1, D - 0.05]} at={[0, y, 0]} color={steel} rough={0.4} />)}
        <pointLight ref={lamp} color="#ffc27a" position={[0, 4.35, 0.55]} distance={4} decay={1.6} intensity={0} />

        {[-1, 1].map((s, i) => (
          <group key={s} ref={(g) => void (doors.current[i] = g)} position={[(s * W) / 2, 3.9, D / 2 + 0.05]}>
            <Block size={[W / 2, 4.95, 0.1]} at={[(-s * W) / 4, 0, 0]} color={steel} rough={0.34} />
            {[1.15, -1.25].map((y) => <Block key={y} size={[W / 2 - 0.5, 1.9, 0.03]} at={[(-s * W) / 4, y, 0.055]} color="#138c7e" rough={0.36} />)}
            <Block size={[0.1, 0.8, 0.12]} at={[((-s * W) / 2) * 0.86, -0.1, 0.1]} color={brass} metal={0.9} rough={0.3} />
          </group>
        ))}
        {["BILLS", "MONEY"].map((name, i) => (
          <group key={name} position={[(i ? W : -W) / 4, 0.78, 0]}>
            <group ref={(g) => void (drawers.current[i] = g)}>
              <Block size={[W / 2 - 0.12, 0.98, D]} color={steel} rough={0.34} />
              <Block size={[0.72, 0.1, 0.12]} at={[0, -0.24, D / 2 + 0.08]} color={brass} metal={0.9} rough={0.3} />
              <Plate text={name} w={1.25} h={0.4} at={[0, 0.15, D / 2 + 0.012]} />
              <mesh position={[0, 0.62, 0.35]} rotation={[-0.35, 0, 0.05]}>
                <planeGeometry args={[1.1, 0.7]} />
                <meshStandardMaterial map={note} side={THREE.DoubleSide} roughness={0.9} />
              </mesh>
            </group>
          </group>
        ))}

        <group position={[-0.95, 2.2, 0.1]}>
          <Block size={[1.75, 1.58, 1.3]} r={0.06} color={steel} rough={0.32} />
          <group ref={dial} position={[0, 0.1, 0.66]} rotation-x={Math.PI / 2}>
            <mesh><cylinderGeometry args={[0.56, 0.58, 0.07, 64]} /><meshStandardMaterial color="#17191d" roughness={0.4} /></mesh>
            <mesh position-y={0.02}><cylinderGeometry args={[0.46, 0.47, 0.12, 64]} /><meshStandardMaterial color={brass} metalness={0.9} roughness={0.3} /></mesh>
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i * Math.PI) / 12;
              return (
                <mesh key={i} position={[Math.sin(a) * 0.38, 0.085, Math.cos(a) * 0.38]} rotation-y={a}>
                  <boxGeometry args={[0.014, 0.012, i % 6 ? 0.07 : 0.13]} />
                  <meshStandardMaterial color="#17191d" />
                </mesh>
              );
            })}
            <mesh position-y={0.045}><cylinderGeometry args={[0.24, 0.24, 0.1, 40]} /><meshBasicMaterial color="#060a0b" /></mesh>
          </group>
          <Plate text="LOCKER" w={0.95} h={0.27} at={[0, -0.62, 0.664]} />
        </group>

        <group position={[1.05, 2.02, 0.15]} rotation-y={-0.16}>
          {[0.18, -0.18].map((z) => <Block key={z} size={[1.12, 1.5, 0.1]} at={[0, 0, z]} color="#a8172a" rough={0.45} r={0.03} />)}
          <Block size={[1.05, 1.42, 0.3]} at={[0.02, 0, 0]} color="#efe3c8" rough={0.9} r={0.01} />
          <Plate text="DIARY" w={0.7} h={0.26} at={[0, 0.3, 0.236]} />
          <Block size={[0.13, 1.52, 0.06]} at={[0.34, 0, 0.21]} color={colors.mustard} r={0.01} />
        </group>

        {([[-1.42, 1, 0.85, 0.05, "#fffdf4"], [-0.38, 0.95, 1, -0.04, "#fff0a8"], [0.6, 0.85, 0.8, 0.05, "#fffdf4"]] as const).map(([x, w, h, r, c]) => (
          <group key={x} position={[x, 3.2 + h / 2, 0.35]} rotation={[-0.14, 0, r]}>
            <Block size={[w, h, 0.03]} color={c} rough={0.85} r={0.01} />
            {[0, 1, 2, 3].map((q) => <Block key={q} size={[w * (q === 3 ? 0.4 : 0.7), 0.026, 0.01]} at={[0, h * 0.28 - q * 0.16, 0.02]} color={q ? "#7d8792" : colors.red} r={0.002} />)}
          </group>
        ))}
        {[colors.mustard, colors.red, "#fbf7ee", colors.teal].map((c, i) => <Block key={c} size={[0.88, 0.2, 0.85]} at={[1.52, 3.31 + i * 0.215, 0]} color={c} rough={0.9} r={0.09} />)}
        {books.map((b) => <Block key={b.x} size={[0.23, b.h, 0.95]} at={[b.x, 4.8 + b.h / 2, 0]} color={b.c} rough={0.6} r={0.02} />)}
      </group>
    </>
  );
}
