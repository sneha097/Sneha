"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { ROOM } from "./layout";

/** The desk is lit by the visitor's own time of day. */
function daylight(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 11) return { low: "#ffd9ac", high: "#7fc0de", sun: "#ffd29c", dir: [-0.95, 0.75, 0.62] };
  if (hour >= 11 && hour < 16) return { low: "#fbe8c8", high: "#62afd9", sun: "#ffedcf", dir: [-0.6, 1, 0.6] };
  return { low: "#ffbe86", high: "#86a6cc", sun: "#ffbb78", dir: [0.95, 0.66, 0.6] };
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
  const day = useMemo(() => daylight(), []);
  const dome = useRef<THREE.Mesh>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const uniforms = useMemo(
    () => ({ low: { value: new THREE.Color(day.low) }, high: { value: new THREE.Color(day.high) } }),
    [day],
  );

  useLayoutEffect(() => {
    const map = studio(gl);
    scene.environment = map;
    scene.environmentIntensity = 0.5;
    scene.add(sun.current!.target);
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [gl, scene]);

  useFrame(({ camera }) => {
    dome.current!.position.copy(camera.position);
    const s = sun.current!;
    // Snap the shadow box to a grid so shadow edges don't shimmer while walking.
    const x = Math.round(Math.max(0, live.sneha.x) * 2) / 2;
    const z = live.inside ? ROOM.z - 0.8 : -0.8;
    s.target.position.set(x, 1, z);
    s.position.set(x + day.dir[0] * 20, 1 + day.dir[1] * 20, z + day.dir[2] * 20);
  });

  return (
    <>
      <fog attach="fog" args={[day.low, 20, 66]} />
      <mesh ref={dome} frustumCulled={false}>
        <sphereGeometry args={[120, 32, 24]} />
        <shaderMaterial {...sky} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      <hemisphereLight args={["#bfdcf0", "#9a5a2c", 0.75]} />
      <directionalLight
        ref={sun}
        color={day.sun}
        intensity={3.4}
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
