"use client";
import { useFrame, useLoader } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { blobTexture, canvasTexture, colors } from "./paint";
import { lathe, ribbed, seeded } from "./shapes";
import { BOARD } from "./layout";
import { Near } from "./Things";

function Wood() {
  const map = useLoader(THREE.TextureLoader, "/textures/wood.webp");
  useMemo(() => {
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(14, 7);
    map.anisotropy = 12;
    map.colorSpace = THREE.SRGBColorSpace;
  }, [map]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[58, 0, -8]} receiveShadow>
      <planeGeometry args={[206, 52]} />
      <meshStandardMaterial map={map} bumpMap={map} bumpScale={0.6} roughness={0.44} />
    </mesh>
  );
}

function Shadows() {
  const map = useMemo(blobTexture, []);
  const spots: [x: number, z: number, w: number, d: number][] = [
    [-5.5, -1, 4.6, 3.6],
    [5.95, -2.6, 4.4, 4.2],
    [4.05, -0.4, 2.3, 2.1],
    [BOARD.x, BOARD.z, BOARD.w + 2, BOARD.d + 2],
  ];
  return spots.map(([x, z, w, d]) => (
    <mesh key={x} position={[x, 0.012, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  ));
}

function Books() {
  const random = useMemo(() => seeded(9), []);
  const pages = useMemo(
    () =>
      canvasTexture(64, 256, (g) => {
        g.fillStyle = "#efe3c8";
        g.fillRect(0, 0, 64, 256);
        for (let i = 0; i < 90; i++) {
          g.fillStyle = `rgba(110,80,40,${random() * 0.28})`;
          g.fillRect(0, random() * 256, 64, 1.4);
        }
      }),
    [random],
  );
  const stack = [
    { w: 3, h: 0.5, d: 2.2, y: 0, c: colors.navy, r: 0.06 },
    { w: 2.7, h: 0.42, d: 2.1, y: 0.5, c: colors.red, r: -0.05 },
    { w: 2.5, h: 0.4, d: 2, y: 0.92, c: colors.mustard, r: 0.1 },
  ];
  return stack.map((b) => (
    <group key={b.y} position={[-5.5, b.y, -1.1]} rotation-y={b.r}>
      {[0.025, b.h - 0.025].map((y) => (
        <mesh key={y} position-y={y} castShadow receiveShadow>
          <boxGeometry args={[b.w, 0.05, b.d]} />
          <meshStandardMaterial color={b.c} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, b.h / 2, b.d / 2 - 0.02]} castShadow receiveShadow>
        <boxGeometry args={[b.w, b.h, 0.06]} />
        <meshStandardMaterial color={b.c} roughness={0.55} />
      </mesh>
      <mesh position={[0, b.h / 2, -0.03]} receiveShadow>
        <boxGeometry args={[b.w - 0.1, b.h - 0.1, b.d - 0.12]} />
        <meshStandardMaterial map={pages} roughness={0.9} />
      </mesh>
    </group>
  ));
}

/** The far wall of books, so the desk has a horizon. One draw call. */
function Library() {
  const count = 150;
  const place = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const random = seeded(21);
    const spines = [colors.navy, colors.teal, colors.red, colors.mustard, colors.cream, "#7c2a1a", "#5f7f86"];
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    let x = 9;
    for (let i = 0; i < count; i++) {
      const w = 0.5 + random() * 0.75;
      const h = 2.6 + random() * 3;
      o.position.set(x + w / 2, h / 2, -12.6 - random() * 0.4);
      o.scale.set(w * 0.94, h, 2.6);
      o.rotation.z = random() > 0.93 ? 0.06 : 0;
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(spines[Math.floor(random() * spines.length)]));
      x += w;
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return (
    <instancedMesh ref={place} args={[undefined, undefined, count]} receiveShadow frustumCulled={false}>
      <boxGeometry />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}

function Chai() {
  const steam = useRef<(THREE.Sprite | null)[]>([]);
  const shapes = useMemo(
    () => ({
      tea: ribbed(lathe([[0, 0.1], [0.4, 0.11], [0.452, 0.3], [0.51, 0.8], [0.565, 1.22], [0.57, 1.245], [0.55, 1.25], [0, 1.25]], 120), 0.25, 1.15, 0.028),
      glass: ribbed(lathe([[0, 0], [0.44, 0], [0.47, 0.04], [0.5, 0.3], [0.56, 0.8], [0.62, 1.3], [0.635, 1.52], [0.615, 1.54], [0.595, 1.5]], 120), 0.25, 1.15, 0.028),
      biscuit: (() => {
        const g = lathe([[0, -0.09], [0.68, -0.09], [0.75, -0.05], [0.75, 0.05], [0.68, 0.09], [0.6, 0.06], [0, 0.07]], 80);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const s = 1 + 0.022 * Math.cos(20 * Math.atan2(p.getZ(i), p.getX(i)));
          p.setX(i, p.getX(i) * s);
          p.setZ(i, p.getZ(i) * s);
        }
        g.computeVertexNormals();
        return g;
      })(),
    }),
    [],
  );
  const { crumb, wisp } = useMemo(() => {
    const random = seeded(5);
    return {
      crumb: canvasTexture(256, 256, (g) => {
        g.fillStyle = "#c98842";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 1500; i++) {
          g.fillStyle = random() > 0.5 ? "rgba(236,186,112,.22)" : "rgba(120,62,20,.16)";
          g.beginPath();
          g.arc(random() * 256, random() * 256, 1 + random() * 7, 0, 7);
          g.fill();
        }
      }),
      wisp: canvasTexture(128, 256, (g) => {
        for (let i = 0; i < 46; i++) {
          const x = 64 + (random() - 0.5) * 46;
          const y = random() * 256;
          const r = 14 + random() * 26;
          const q = g.createRadialGradient(x, y, 0, x, y, r);
          q.addColorStop(0, `rgba(255,255,255,${0.16 * Math.sin((y / 256) * Math.PI)})`);
          q.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = q;
          g.fillRect(0, 0, 128, 256);
        }
      }),
    };
  }, []);

  useFrame(({ clock }) => {
    if (live.sneha.x > 16) return;
    steam.current.forEach((s, i) => {
      if (!s) return;
      const t = (clock.elapsedTime * 0.13 + i / 5) % 1;
      s.position.set(Math.sin(clock.elapsedTime * 0.7 + t * 5) * 0.09, 1.32 + t * 1.05, 0);
      s.scale.set(0.52 + t * 0.44, 0.8 + t * 0.4, 1);
      s.material.opacity = Math.sin(t * Math.PI) * 0.5;
    });
  });

  return (
    <>
      <group position={[5.95, 0, -2.6]} scale={2.5}>
        <mesh geometry={shapes.tea} castShadow>
          <meshStandardMaterial color="#a9561c" roughness={0.28} />
        </mesh>
        <mesh position-y={1.25} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.545, 0.016, 10, 80]} />
          <meshStandardMaterial color="#d99a5c" roughness={0.5} />
        </mesh>
        <mesh geometry={shapes.glass} renderOrder={3}>
          <meshPhysicalMaterial roughness={0.03} transparent opacity={0.2} envMapIntensity={3.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position-y={1.535} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.625, 0.014, 10, 90]} />
          <meshPhysicalMaterial roughness={0.02} transparent opacity={0.6} envMapIntensity={4} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <sprite key={i} ref={(s) => void (steam.current[i] = s)}>
            <spriteMaterial map={wisp} transparent depthWrite={false} opacity={0} rotation={i} />
          </sprite>
        ))}
      </group>
      {([[4.0, 0.1, -0.35], [4.2, 0.29, -0.45], [4.05, 0.48, -0.35]] as const).map((at, i) => (
        <mesh key={i} geometry={shapes.biscuit} position={at} rotation={[0.03, i, 0.03]} castShadow receiveShadow>
          <meshStandardMaterial map={crumb} roughness={0.85} />
        </mesh>
      ))}
    </>
  );
}

export function Desk() {
  return (
    <>
      <Wood />
      <Shadows />
      <Library />
      <Near from={-99} to={26}>
        <Books />
        <Chai />
      </Near>
    </>
  );
}
