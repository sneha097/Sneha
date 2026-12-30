"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, use, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { useWorld } from "@/lib/store";
import { Almirah } from "./Almirah";
import { Desk } from "./Desk";
import { KeyCity } from "./KeyCity";
import { Dust, StickyNotes } from "./Landing";
import { Light } from "./Light";
import { NameKeys } from "./NameKeys";
import { FILM_END } from "./layout";
import { fontReady } from "./paint";
import { Rig } from "./Rig";
import { Runway } from "./Runway";
import { Sneha } from "./Sneha";
import { Things } from "./Things";
import { Workshop } from "./Workshop";

let font: Promise<unknown> | undefined;

/** Tells the page the first real frame is on screen, then starts the film. */
function Curtain() {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current !== 3) return;
    useWorld.getState().set({ ready: true });
    live.film = 0;
  });
  return null;
}

/** Watches the frame rate and gives up sharpness before it gives up smoothness. */
function Quality({ start }: { start: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const watch = useRef({ dpr: start, time: 0, frames: 0, settle: 1.5 });
  useFrame((_, dt) => {
    const w = watch.current;
    if (dt > 0.25) return; // the tab was asleep
    if ((w.settle -= dt) > 0) return;
    w.time += dt;
    w.frames++;
    if (w.time < 1) return;
    const fps = w.frames / w.time;
    w.time = w.frames = 0;
    const next = fps < 42 ? Math.max(0.75, w.dpr * 0.82) : w.dpr;
    if (next < w.dpr - 0.01) {
      setDpr((w.dpr = next));
      w.settle = 0.6;
    }
  });
  return null;
}

/** Draws the desk or the inside of the almirah, never both. */
function Room({ when, children }: { when: (inside: boolean) => boolean; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ gl, scene, camera }) => {
    // Compile the hidden room's materials early, so walking in never stutters.
    if (!warmed.has(group.current!) && live.film > FILM_END) {
      warmed.add(group.current!);
      gl.compileAsync(group.current!, camera, scene).catch(() => undefined);
    }
    group.current!.visible = when(live.inside);
  });
  return <group ref={group}>{children}</group>;
}
const warmed = new WeakSet<THREE.Object3D>();

function Scene({ shadows }: { shadows: number }) {
  use((font ??= fontReady()));
  return (
    <>
      <Light shadows={shadows} />
      <Rig />
      <Room when={(inside) => !inside}>
        <Desk />
        <KeyCity />
        <NameKeys />
        <Runway />
        <StickyNotes />
        <Almirah />
        <Things />
      </Room>
      <Room when={(inside) => inside}>
        <Workshop />
      </Room>
      <Dust />
      <Sneha />
      <Curtain />
    </>
  );
}

export default function World() {
  const [awake, setAwake] = useState(true);
  const phone = innerWidth < 700;
  const dpr = Math.min(devicePixelRatio, phone ? 1.6 : 2);

  useEffect(() => {
    const look = () => setAwake(!document.hidden);
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, []);

  return (
    <Canvas
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={dpr}
      frameloop={awake ? "always" : "never"}
      camera={{ fov: 38, near: 0.1, far: 160 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.92 }}
      eventSource={document.body}
      eventPrefix="client"
      aria-hidden
    >
      <Suspense fallback={null}>
        <Scene shadows={phone ? 1024 : 2048} />
      </Suspense>
      <Quality start={dpr} />
    </Canvas>
  );
}
