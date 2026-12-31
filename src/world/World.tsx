"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, use, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { useWorld } from "@/lib/store";
import { Almirah } from "./Almirah";
import { Desk } from "./Desk";
import { KeyCity } from "./KeyCity";
import { Dust, StickyNotes } from "./Landing";
import { Light } from "./Light";
import { NameKeys } from "./NameKeys";
import { ALMIRAH, FILM_END } from "./layout";
import { fontReady } from "./paint";
import { Night } from "./Night";
import { Rig } from "./Rig";
import { Runway } from "./Runway";
import { Sneha } from "./Sneha";
import { Near, Things } from "./Things";
import { Workshop } from "./Workshop";

let font: Promise<unknown> | undefined;

/** Tells the page the first real frame is on screen, then starts the film. */
function Curtain() {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current !== 3) return;
    useWorld.getState().set({ ready: true });
    if (live.film < 0) live.film = 0; // not again after a restart
  });
  return null;
}

/** Watches the frame rate. Gives up sharpness first, then how often shadows are redrawn. */
function Quality({ start, phone }: { start: number; phone: boolean }) {
  const { gl, setDpr } = useThree();
  const watch = useRef({ dpr: start, time: 0, frames: 0, settle: 1.5, every: phone ? 2 : 1, count: 0 });
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
  }, [gl]);
  useFrame((_, dt) => {
    const w = watch.current;
    // A shadow that is one frame late looks the same and costs half as much.
    if (w.count++ % w.every === 0) gl.shadowMap.needsUpdate = true;
    if (dt > 0.25 || live.idle) return; // the tab was asleep, or resting on purpose
    if ((w.settle -= dt) > 0) return;
    w.time += dt;
    w.frames++;
    if (w.time < 1) return;
    const fps = w.frames / w.time;
    w.time = w.frames = 0;
    if (fps >= 42) return;
    w.settle = 0.6;
    if (w.dpr > 0.76) setDpr((w.dpr = Math.max(0.75, w.dpr * 0.82)));
    else w.every = Math.min(6, w.every + 2);
  });
  return null;
}

/** Drives the frames. Full speed while somebody is here, half when nothing has happened for a while. */
function Pace({ awake }: { awake: boolean }) {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    if (!awake) return;
    let frame = 0;
    let odd = false;
    let last = performance.now();
    const busy = () => (last = performance.now());
    const signs = ["scroll", "pointermove", "pointerdown", "keydown", "touchstart"] as const;
    for (const s of signs) addEventListener(s, busy, { passive: true });
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      live.idle = now - last > 12000;
      odd = !odd;
      if (!live.idle || odd) advance(now / 1000);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      for (const s of signs) removeEventListener(s, busy);
    };
  }, [awake, advance]);
  return null;
}

/** Phones take the graphics away from pages in the background. Notice, and start again. */
function Rescue({ again }: { again: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      useWorld.getState().set({ ready: false }); // the picture of the desk covers for us
      setTimeout(again, 300);
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, again]);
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
        <Night />
        <Near from={-99} to={29}>
          <KeyCity />
          <NameKeys />
          <StickyNotes />
        </Near>
        <Near from={-99} to={46}>
          <Runway />
        </Near>
        <Near from={ALMIRAH.x - 22} to={ALMIRAH.x + 20}>
          <Almirah />
        </Near>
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
  const [life, setLife] = useState(0);
  const again = useCallback(() => setLife((n) => n + 1), []);
  const phone = innerWidth < 700;
  const dpr = Math.min(devicePixelRatio, phone ? 1.6 : 2);

  useEffect(() => {
    const look = () => setAwake(!document.hidden);
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, []);

  return (
    <Canvas
      key={life}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={dpr}
      frameloop="never" // Pace draws the frames
      camera={{ fov: 38, near: 0.1, far: 160 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.92 }}
      eventSource={document.body}
      eventPrefix="client"
      aria-hidden
    >
      <Suspense fallback={null}>
        <Scene shadows={phone ? 1024 : 2048} />
      </Suspense>
      <Quality start={dpr} phone={phone} />
      <Pace awake={awake} />
      <Rescue again={again} />
    </Canvas>
  );
}
