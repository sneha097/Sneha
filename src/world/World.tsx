"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, use, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { useWorld } from "@/lib/store";
import { Desk } from "./Desk";
import { KeyCity } from "./KeyCity";
import { Light } from "./Light";
import { NameKeys } from "./NameKeys";
import { fontReady } from "./paint";
import { Rig } from "./Rig";
import { Runway } from "./Runway";
import { Sneha } from "./Sneha";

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

function Scene({ shadows }: { shadows: number }) {
  use((font ??= fontReady()));
  return (
    <>
      <Light shadows={shadows} />
      <Rig />
      <Desk />
      <KeyCity />
      <NameKeys />
      <Runway />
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
