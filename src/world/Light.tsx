"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { LightName } from "@/lib/actions";
import { live } from "@/lib/live";
import { mix } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { ROOM } from "./layout";

type Sky = { low: string; high: string; sun: string; dir: [number, number, number]; power: number; fill: number; glow: number; night: number };
const day = { power: 3.4, fill: 0.75, glow: 0.5, night: 0 };
const skies: Record<LightName, Sky> = {
  morning: { ...day, low: "#ffd9ac", high: "#7fc0de", sun: "#ffd29c", dir: [-0.95, 0.75, 0.62] },
  afternoon: { ...day, low: "#fbe8c8", high: "#62afd9", sun: "#ffedcf", dir: [-0.6, 1, 0.6] },
  evening: { ...day, low: "#ffbe86", high: "#86a6cc", sun: "#ffbb78", dir: [0.95, 0.66, 0.6] },
  night: { low: "#2b3a63", high: "#0a1029", sun: "#9fb8ff", dir: [0.7, 0.9, 0.5], power: 0.8, fill: 0.28, glow: 0.13, night: 1 },
};

/** The desk is lit by the visitor's own time of day, until they ask for another. */
function daylight(hour = new Date().getHours()): LightName {
  if (hour >= 5 && hour < 11) return "morning";
  return hour >= 11 && hour < 16 ? "afternoon" : "evening";
}

const sky = {
  vertexShader: `varying float h;
void main() { h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 low; uniform vec3 high; varying float h;
void main() { gl_FragColor = vec4(mix(low, high, smoothstep(-0.02, 0.55, h)), 1.0);
#include <colorspace_fragment>
}`,
};

/** A small studio of glowing panels, turned into reflections. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0.62, 0.56, 0.5);
  const panel = (at: [number, number, number], size: [number, number, number], color: string, power: number) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }),
    );
    m.position.set(...at);
    room.add(m);
  };
  panel([-26, 14, 6], [1, 24, 18], "#ffe2bd", 7);
  panel([0, 30, 0], [30, 1, 30], "#cfe6f5", 2.4);
  panel([26, 8, 4], [1, 18, 8], "#dcecff", 2.2);
  panel([0, -14, 0], [60, 1, 60], "#7a4320", 0.8);
  panel([-8, 6, -28], [30, 6, 1], "#ffd9ab", 2.2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return map;
}

export function Light({ shadows }: { shadows: number }) {
  const { scene, gl } = useThree();
  const start = useMemo(() => daylight(), []);
  const first = skies[start];
  const now = useRef({ ...first, dir: [...first.dir] });
  const tint = useMemo(() => new THREE.Color(), []);
  const fill = useRef<THREE.HemisphereLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const fog = useRef<THREE.Fog>(null);
  const dome = useRef<THREE.Mesh>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const uniforms = useMemo(
    () => ({ low: { value: new THREE.Color(first.low) }, high: { value: new THREE.Color(first.high) } }),
    [first],
  );

  useLayoutEffect(() => {
    const map = studio(gl);
    scene.environment = map;
    scene.environmentIntensity = now.current.glow;
    scene.add(sun.current!.target);
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [gl, scene]);

  useFrame(({ camera }, dt) => {
    dome.current!.position.copy(camera.position);
    const s = sun.current!;
    const n = now.current;
    const want = skies[useWorld.getState().light ?? start];
    const k = 1 - Math.exp(-2.6 * Math.min(dt, 0.05));
    for (let i = 0; i < 3; i++) n.dir[i] = mix(n.dir[i], want.dir[i], k);
    n.power = mix(n.power, want.power, k);
    n.fill = mix(n.fill, want.fill, k);
    n.glow = mix(n.glow, want.glow, k);
    n.night = live.night = mix(n.night, want.night, k);
    uniforms.low.value.lerp(tint.set(want.low), k);
    uniforms.high.value.lerp(tint.set(want.high), k);
    fog.current!.color.copy(uniforms.low.value);
    s.color.lerp(tint.set(want.sun), k);
    // Inside the almirah the shop lights stay on.
    const lit = live.inside ? day : n;
    s.intensity = lit.power;
    fill.current!.intensity = lit.fill;
    scene.environmentIntensity = lit.glow;
    // At night a small warm lamp walks along with her.
    lamp.current!.position.set(live.sneha.x + 0.9, live.sneha.y + 2.1, live.sneha.z + 1.7);
    lamp.current!.intensity = lit.night * 16;
    // Snap the shadow box to a grid so shadow edges don't shimmer while walking.
    const x = Math.round(Math.max(0, live.sneha.x) * 2) / 2;
    const z = live.inside ? ROOM.z - 0.8 : -0.8;
    s.target.position.set(x, 1, z);
    s.position.set(x + n.dir[0] * 20, 1 + n.dir[1] * 20, z + n.dir[2] * 20);
  });

  return (
    <>
      <fog ref={fog} attach="fog" args={[first.low, 20, 66]} />
      <mesh ref={dome} frustumCulled={false}>
        <sphereGeometry args={[120, 32, 24]} />
        <shaderMaterial {...sky} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      <pointLight ref={lamp} color="#ffb765" intensity={0} distance={11} decay={1.7} />
      <hemisphereLight ref={fill} args={["#bfdcf0", "#9a5a2c", 0.75]} />
      <directionalLight
        ref={sun}
        color={first.sun}
        intensity={first.power}
        castShadow
        shadow-mapSize={[shadows, shadows]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
      >
        <orthographicCamera attach="shadow-camera" args={[-13, 13, 10, -9, 1, 60]} />
      </directionalLight>
    </>
  );
}
