"use client";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { colors } from "./paint";
import { seeded } from "./shapes";

const SPAN = 9; // units between the nails the string hangs from
const FROM = -16;
const COUNT = 150;
const hang = (x: number) => {
  const t = (((x - FROM) % SPAN) + SPAN) % SPAN / SPAN;
  return 7.1 - Math.sin(t * Math.PI) * 1.05;
};

/** Fairy lights along the bookshelf, and stars above it. Both only come out at night. */
export function Night() {
  const all = useRef<THREE.Group>(null);
  const sky = useRef<THREE.Points>(null);
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const halo = useRef<THREE.PointsMaterial>(null);
  const { wire, spots, stars, soft } = useMemo(() => {
    const xs = Array.from({ length: COUNT }, (_, i) => FROM + i * 1.0);
    const wire = new THREE.BufferGeometry().setFromPoints(Array.from({ length: COUNT * 3 }, (_, i) => new THREE.Vector3(FROM + i / 3, hang(FROM + i / 3) + 0.12, 0)));
    const spots = new THREE.BufferGeometry().setFromPoints(xs.map((x) => new THREE.Vector3(x, hang(x), 0.05)));
    const random = seeded(77);
    const stars = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 420 }, () => {
        const a = random() * Math.PI * 2;
        const h = 0.08 + random() * 0.9;
        return new THREE.Vector3(Math.cos(a), h, Math.sin(a)).normalize().multiplyScalar(105);
      }),
    );
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,206,128,.95)");
    r.addColorStop(0.25, "rgba(255,180,90,.35)");
    r.addColorStop(1, "rgba(255,170,80,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return { wire, spots, stars, soft: new THREE.CanvasTexture(c) };
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const palette = ["#ffd58a", "#ffd58a", "#ff9a5c", "#ffe9b8", "#8ff0d8"].map((c) => new THREE.Color(c));
    for (let i = 0; i < COUNT; i++) {
      const x = FROM + i;
      bulbs.current!.setMatrixAt(i, m.makeTranslation(x, hang(x), 0));
      bulbs.current!.setColorAt(i, palette[(i * 7) % palette.length]);
    }
  }, []);

  useFrame(({ camera, clock }) => {
    const on = live.inside ? 0 : live.night;
    all.current!.visible = sky.current!.visible = on > 0.02;
    if (on <= 0.02) return;
    sky.current!.position.copy(camera.position);
    (sky.current!.material as THREE.PointsMaterial).opacity = on * 0.85;
    halo.current!.opacity = on * (0.8 + Math.sin(clock.elapsedTime * 1.7) * 0.12);
    (bulbs.current!.material as THREE.MeshBasicMaterial).opacity = on;
  });

  return (
    <>
      <points ref={sky} geometry={stars} frustumCulled={false} visible={false}>
        <pointsMaterial color="#dfe8ff" size={1.7} sizeAttenuation={false} transparent depthWrite={false} fog={false} />
      </points>
      <group ref={all} position-z={-10.4} visible={false}>
        <line>
          <primitive object={wire} attach="geometry" />
          <lineBasicMaterial color={colors.navy} />
        </line>
        <instancedMesh ref={bulbs} args={[undefined, undefined, COUNT]} frustumCulled={false}>
          <sphereGeometry args={[0.1, 6, 5]} />
          <meshBasicMaterial transparent toneMapped={false} fog={false} />
        </instancedMesh>
        <points geometry={spots} frustumCulled={false}>
          <pointsMaterial ref={halo} map={soft} size={1.5} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
      </group>
    </>
  );
}
