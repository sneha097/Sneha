"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { answerFor, questionFor, readNote, shelves, sortNote } from "@/lib/almirah";
import { live } from "@/lib/live";
import { clamp, damp, mix, ramp } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { Block, Plate, brass, inner, steel, useTexture } from "./bits";
import { ROOM, STOPS, lineX } from "./layout";
import { canvasTexture, colors, noteTexture, plateTexture } from "./paint";

const LINE = 5.0; // height of the washing line
const at = (i: number) => STOPS[i] - ROOM.x;
/** phones see a narrower slice of the room, so wide things shrink a little */
const useSlim = () => useThree((s) => s.size.width / s.size.height < 0.75);
/** progress at one stop, 0 before it and 1 after it */
const here = (i: number) => clamp(live.station - i);

/** Steel walls, and a floor lined with printed paper, like the inside of a real almirah. */
function Room() {
  const lining = useMemo(() => {
    const t = canvasTexture(256, 256, (g) => {
      g.fillStyle = "#1d2c44";
      g.fillRect(0, 0, 256, 256);
      for (const [x, y] of [[64, 64], [192, 192]]) {
        g.fillStyle = "#e9b44a";
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.ellipse(x + Math.cos((i * Math.PI) / 3) * 17, y + Math.sin((i * Math.PI) / 3) * 17, 12, 7, (i * Math.PI) / 3, 0, 7);
          g.fill();
        }
        g.fillStyle = "#e2532b";
        g.beginPath();
        g.arc(x, y, 7, 0, 7);
        g.fill();
      }
      g.fillStyle = "#2f8f86";
      for (const [x, y] of [[192, 64], [64, 192]]) {
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillRect(-9, -9, 18, 18);
        g.restore();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(26, 11);
    return t;
  }, []);
  const rivets = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < 84; i++) mesh.setMatrixAt(i, m.makeTranslation(-10 + Math.floor(i / 2) * 1.35, i % 2 ? 8.6 : 0.5, -4.05));
    mesh.instanceMatrix.needsUpdate = true;
  };
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[17, 0, 7]} receiveShadow>
        <planeGeometry args={[60, 26]} />
        <meshStandardMaterial map={lining} roughness={0.8} />
      </mesh>
      <mesh position={[17, 7, -4.2]} receiveShadow>
        <boxGeometry args={[60, 16, 0.2]} />
        <meshStandardMaterial color="#12897b" roughness={0.42} />
      </mesh>
      {[-7, 4.75, 14.25, 41].map((x) => <Block key={x} size={[0.5, 12, 0.7]} at={[x, 6, -3.9]} color={steel} rough={0.35} />)}
      <Block size={[60, 0.4, 0.5]} at={[17, 0.2, -3.9]} color={inner} />
      <instancedMesh ref={rivets} args={[undefined, undefined, 84]} frustumCulled={false}>
        <sphereGeometry args={[0.09, 12, 8]} />
        <meshStandardMaterial color={brass} metalness={0.9} roughness={0.3} />
      </instancedMesh>
      <mesh position={[17, LINE + 0.42, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.025, 0.025, 60, 8]} />
        <meshStandardMaterial color="#e8dfcf" roughness={0.7} />
      </mesh>
    </>
  );
}

/** The visitor's note, pegged on a washing line, being pulled from stop to stop. */
function Note({ text }: { text: string }) {
  const card = useRef<THREE.Group>(null);
  const map = useTexture(() => noteTexture(text, 2.7, 1.65), [text]);
  const last = useRef(0);
  const swing = useRef(0);
  useFrame(({ clock }, dt) => {
    if (!live.inside) return;
    const s = live.station;
    const x = lineX(s) - ROOM.x;
    const v = (x - last.current) / Math.max(dt, 0.001);
    last.current = x;
    swing.current = damp(swing.current, clamp(v * 0.06, -0.5, 0.5), 5, Math.min(dt, 0.05));
    const g = card.current!;
    const drop = ramp(s, 3.3, 3.62);
    const home = drawerAt(HOME);
    const out = ramp(s, 4.62, 4.8);
    g.position.set(mix(x, home.x, drop * (1 - out)), mix(LINE, home.y + 0.95, drop * (1 - out)) - out * 0.35, mix(0, home.z + 0.9, drop) + out * 1.2);
    g.rotation.z = -swing.current + Math.sin(clock.elapsedTime * 1.6) * 0.02;
    g.scale.setScalar(mix(1, 0.26, drop * (1 - out)));
    g.visible = s < 3.62 || out > 0;
  });
  return (
    <group ref={card} position-y={LINE}>
      {[-0.95, 0.95].map((x) => (
        <group key={x} position={[x, 0.3, 0.03]}>
          <Block size={[0.13, 0.55, 0.16]} color="#d9a866" rough={0.8} r={0.03} />
          <Block size={[0.15, 0.05, 0.18]} at={[0, 0.02, 0]} color="#8d9296" metal={0.9} rough={0.3} r={0.01} />
        </group>
      ))}
      <mesh position-y={-0.72} castShadow>
        <planeGeometry args={[2.7, 1.65]} />
        <meshStandardMaterial map={map} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Stop 1. A magnifying glass goes over the note, and the words fall out with their meanings. */
function Read({ text }: { text: string }) {
  const lens = useRef<THREE.Group>(null);
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const zzz = useRef<(THREE.Sprite | null)[]>([]);
  const words = useMemo(() => {
    const list = readNote(text);
    const widths = list.map((t) => Math.max(0.85, Math.min(2.2, t.word.length * 0.2 + 0.45)));
    const total = widths.reduce((a, b) => a + b + 0.16, -0.16);
    let x = -total / 2;
    return list.map((t, i) => {
      const w = widths[i];
      const mid = x + w / 2;
      x += w + 0.16;
      return { ...t, w, x: mid, face: plateTexture(t.word, w, 0.72, t.tag ? "#fffdf4" : "#e4d9c2", undefined, 0.56) };
    });
  }, [text]);
  const slim = useSlim();
  const fit = (slim ? 0.74 : 1) * Math.min(1, 6.4 / Math.max(1, words.at(-1)!.x * 2 + words.at(-1)!.w));
  const z = useMemo(() => canvasTexture(64, 64, (g) => { g.fillStyle = "#fffdf4"; g.font = "700 52px sans-serif"; g.textAlign = "center"; g.fillText("z", 32, 46); }), []);

  useFrame(({ clock }) => {
    if (!live.inside || live.station > 2) return;
    const p = here(0);
    const sweep = ramp(p, 0.08, 0.5);
    const away = ramp(p, 0.5, 0.66);
    lens.current!.position.set(mix(-1.5, 1.5, sweep) + away * 3.4, mix(LINE - 0.75, 7.4, away), 1.0);
    lens.current!.rotation.z = -0.5 + Math.sin(clock.elapsedTime * 2) * 0.05;
    tiles.current.forEach((g, i) => {
      if (!g) return;
      const t = ramp(p, 0.16 + (i / words.length) * 0.32, 0.34 + (i / words.length) * 0.32);
      g.position.y = mix(LINE - 0.8, 2.55, t) + Math.sin(t * Math.PI) * 0.25;
      g.scale.setScalar(Math.max(0.001, t));
      g.rotation.z = (1 - t) * 0.6;
    });
    zzz.current.forEach((s, i) => {
      if (!s) return;
      const t = (clock.elapsedTime * 0.28 + i / 3) % 1;
      s.position.set(0.55 + Math.sin(t * 5) * 0.14 + t * 0.4, 2.35 + t * 1.2, 0.2);
      s.scale.setScalar(0.18 + t * 0.26);
      s.material.opacity = Math.sin(t * Math.PI);
    });
  });

  return (
    <group position-x={at(0)}>
      <group ref={lens}>
        <mesh castShadow><torusGeometry args={[0.95, 0.11, 16, 56]} /><meshStandardMaterial color={brass} metalness={0.9} roughness={0.28} /></mesh>
        <mesh><circleGeometry args={[0.92, 48]} /><meshPhysicalMaterial color="#dff3f2" transparent opacity={0.2} roughness={0.02} envMapIntensity={3} depthWrite={false} /></mesh>
        <mesh position-y={-1.75} castShadow><capsuleGeometry args={[0.13, 1.3, 8, 18]} /><meshStandardMaterial color="#6b2f14" roughness={0.5} /></mesh>
      </group>
      <group scale={fit} position={[slim ? 0 : -0.55, (1 - fit) * 2.2, 0]}>
        {words.map((w, i) => (
          <group key={i} ref={(g) => void (tiles.current[i] = g)} position={[w.x, 2.55, 0.7]}>
            <Block size={[w.w, 0.72, 0.14]} color="#d9c9a6" rough={0.8} />
            <mesh position-z={0.075}><planeGeometry args={[w.w - 0.04, 0.68]} /><meshStandardMaterial map={w.face} roughness={0.8} /></mesh>
            {w.tag && <Plate text={w.tag} w={Math.max(0.95, w.tag.length * 0.17)} h={0.36} at={[0, -0.6, 0.06]} back={colors.red} front="#fff6e6" />}
          </group>
        ))}
      </group>
      {/* the AI, having a nap */}
      <group position={[3.75, 0, -1.6]}>
        <Block size={[1.7, 0.7, 1.3]} at={[0, 0.35, 0]} color={colors.mustard} rough={0.7} r={0.2} />
        <Block size={[1.0, 0.8, 0.75]} at={[0, 1.08, 0]} color="#f6f0e2" rough={0.3} r={0.22} />
        <group position={[0.05, 1.85, 0.08]} rotation-z={-0.24}>
          <Block size={[1.35, 0.98, 0.9]} color="#f6f0e2" rough={0.3} r={0.27} />
          <Block size={[1.08, 0.66, 0.08]} at={[0, 0, 0.44]} color="#16181d" rough={0.16} r={0.14} />
          {[-0.26, 0.26].map((x) => <mesh key={x} position={[x, 0.02, 0.49]} rotation-z={Math.PI}><torusGeometry args={[0.1, 0.022, 8, 20, Math.PI]} /><meshBasicMaterial color="#8ff5dc" /></mesh>)}
          {[-0.72, 0.72].map((x) => <mesh key={x} position-x={x} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.17, 0.17, 0.14, 28]} /><meshStandardMaterial color={colors.red} roughness={0.4} /></mesh>)}
        </group>
        <Plate text="AI, only if needed" w={1.75} h={0.36} at={[0, 0.36, 0.66]} />
        {[0, 1, 2].map((i) => <sprite key={i} ref={(s) => void (zzz.current[i] = s)}><spriteMaterial map={z} transparent depthWrite={false} /></sprite>)}
      </group>
    </group>
  );
}

/** Stop 2. Five crates. A pointer swings to the right one, and its lid jumps open. */
function Sort({ text }: { text: string }) {
  const pick = shelves.indexOf(sortNote(text));
  const arrow = useRef<THREE.Group>(null);
  const lids = useRef<(THREE.Group | null)[]>([]);
  const lamps = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const slim = useSlim();
  const xs = shelves.map((_, i) => (i - 2) * 1.56);
  const tint = [colors.cream, colors.mustard, colors.red, "#a8172a", colors.navy];

  useFrame(({ clock }, dt) => {
    if (!live.inside || live.station < 0.6 || live.station > 3) return;
    const p = here(1);
    const chosen = ramp(p, 0.14, 0.46);
    const hunt = Math.sin(p * 26) * 3.2 * (1 - chosen);
    arrow.current!.position.x = mix(hunt, xs[pick], chosen);
    arrow.current!.position.y = 3.02 + Math.sin(clock.elapsedTime * 5) * 0.07;
    shelves.forEach((_, i) => {
      const on = i === pick && p > 0.42 ? 1 : 0;
      lids.current[i]!.rotation.x = damp(lids.current[i]!.rotation.x, -on * 1.9, 9, Math.min(dt, 0.05));
      lamps.current[i]!.emissiveIntensity = damp(lamps.current[i]!.emissiveIntensity, on * 3, 9, Math.min(dt, 0.05));
    });
  });

  return (
    <group position-x={at(1)} scale={slim ? 0.68 : 1}>
      <group ref={arrow} position={[0, 3, 0.4]}>
        <mesh rotation-z={Math.PI} castShadow><coneGeometry args={[0.34, 0.6, 4]} /><meshStandardMaterial color={colors.red} roughness={0.4} /></mesh>
        <Block size={[0.2, 0.5, 0.2]} at={[0, 0.5, 0]} color={colors.red} />
      </group>
      {shelves.map((name, i) => (
        <group key={name} position={[xs[i], 0, -0.4]}>
          <Block size={[1.4, 1.55, 1.3]} at={[0, 0.78, 0]} color={tint[i]} rough={0.55} r={0.05} />
          <Block size={[1.2, 0.04, 1.1]} at={[0, 1.56, 0]} color="#20120a" r={0.01} />
          <group ref={(g) => void (lids.current[i] = g)} position={[0, 1.6, -0.65]}>
            <Block size={[1.46, 0.14, 1.36]} at={[0, 0.06, 0.66]} color={tint[i]} rough={0.5} />
          </group>
          <Plate text={name.toUpperCase()} w={1.24} h={0.42} at={[0, 0.9, 0.655]} back="#fff6e6" />
          <mesh position={[0, 0.4, 0.68]}><sphereGeometry args={[0.11, 18, 14]} /><meshStandardMaterial ref={(m) => void (lamps.current[i] = m)} color="#ffdf9a" emissive="#ffb13d" emissiveIntensity={0} /></mesh>
        </group>
      ))}
    </group>
  );
}

/** Stop 3. A padlock as tall as a door. The secret turns to nonsense as it closes. */
function Lock({ text }: { text: string }) {
  const shackle = useRef<THREE.Group>(null);
  const shelf = sortNote(text);
  const secret = shelf === "locker" || shelf === "diary" ? text.slice(0, 22) : "chai@123";
  const drawn = useRef("");
  const screen = useMemo(() => canvasTexture(900, 200, () => {}), []);

  useFrame(({ clock }) => {
    if (!live.inside || live.station < 1.6 || live.station > 4) return;
    const p = here(2);
    const shut = ramp(p, 0.2, 0.4);
    shackle.current!.position.y = 3.52 + (1 - shut) * 0.62;
    shackle.current!.rotation.y = (1 - shut) * 0.5;

    const done = ramp(p, 0.3, 0.68);
    const tick = Math.floor(clock.elapsedTime * 14);
    const glyphs = "#%&*x7Kq9$Zr3=+vT8";
    const shown = [...secret].map((c, i) => {
      if ((i + 0.5) / secret.length > done) return c;
      const settled = p > 0.72 ? i * 7 : tick + i * 5;
      return glyphs[settled % glyphs.length];
    }).join("");
    if (shown === drawn.current) return;
    drawn.current = shown;
    const g = (screen.image as HTMLCanvasElement).getContext("2d")!;
    g.fillStyle = "#12181a";
    g.fillRect(0, 0, 900, 200);
    g.fillStyle = done > 0.98 ? "#ffc25a" : "#8ff5dc";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const px = Math.min(120, 1450 / Math.max(8, secret.length));
    g.font = `700 ${px}px "Courier New", monospace`;
    g.fillText(shown, 450, 106);
    screen.needsUpdate = true;
  });

  return (
    <group position={[at(2), 0, -1.7]}>
      <group ref={shackle} position-y={3.5}>
        <mesh castShadow><torusGeometry args={[0.92, 0.19, 18, 48, Math.PI]} /><meshStandardMaterial color="#d5d8d8" metalness={1} roughness={0.22} /></mesh>
        {[-0.92, 0.92].map((x) => <mesh key={x} position={[x, -0.5, 0]} castShadow><cylinderGeometry args={[0.19, 0.19, 1, 24]} /><meshStandardMaterial color="#d5d8d8" metalness={1} roughness={0.22} /></mesh>)}
      </group>
      <Block size={[4.1, 3.0, 1.1]} at={[0, 1.65, 0]} r={0.32}><meshStandardMaterial color={brass} metalness={0.88} roughness={0.3} /></Block>
      <Block size={[3.6, 0.95, 0.1]} at={[0, 2.25, 0.55]} color="#2a2118" />
      <mesh position={[0, 2.25, 0.61]}><planeGeometry args={[3.42, 0.76]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
      <mesh position={[0, 1.15, 0.56]}><circleGeometry args={[0.24, 32]} /><meshBasicMaterial color="#1a120a" /></mesh>
      <mesh position={[0, 0.8, 0.56]}><planeGeometry args={[0.2, 0.6]} /><meshBasicMaterial color="#1a120a" /></mesh>
      <Plate text="Encrypted on your device" w={2.6} h={0.36} at={[0.4, 0.36, 0.565]} back="#fff6e6" />
    </group>
  );
}

/** Stops 4 and 5. Sixty drawers in one draw call. */
const COLS = 12;
const ROWS = 5;
const HOME = 2 * COLS + 7;
const drawerAt = (i: number) => ({
  x: at(3) + ((i % COLS) - (COLS - 1) / 2) * 1.08,
  y: 0.75 + Math.floor(i / COLS) * 0.8,
  z: -2.6,
});

function Drawers({ text }: { text: string }) {
  const fronts = useRef<THREE.InstancedMesh>(null);
  const knobs = useRef<THREE.InstancedMesh>(null);
  const special = useRef<THREE.Group>(null);
  const ask = useRef<THREE.Group>(null);
  const reply = useRef<THREE.Group>(null);
  const shelf = sortNote(text);
  const question = useTexture(() => noteTexture(questionFor(text, shelf), 2.7, 1.3, "#fffdf4", 0.26), [text, shelf]);
  const answer = useTexture(() => plateTexture(answerFor(text, shelf), 3.3, 1.05, colors.red, "#fff6e6", 0.7), [text, shelf]);
  const base = useMemo(() => [new THREE.Color("#1a9a8b"), new THREE.Color("#0f7f72"), new THREE.Color("#ffc862")], []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < COLS * ROWS; i++) {
      const d = drawerAt(i);
      const s = i === HOME ? 0.001 : 1;
      m.makeScale(s, s, s).setPosition(d.x, d.y, d.z);
      fronts.current!.setMatrixAt(i, m);
      fronts.current!.setColorAt(i, base[i % 3 ? 1 : 0]);
      m.makeScale(s, s, s).setPosition(d.x, d.y - 0.08, d.z + 0.52);
      knobs.current!.setMatrixAt(i, m);
    }
  }, [base]);

  useFrame((_, delta) => {
    if (!live.inside || live.station < 2.6) return;
    const dt = Math.min(delta, 0.05);
    const s = live.station;
    const keeping = s > 3.2 && s < 3.74;
    const found = s > 4.56;
    special.current!.position.z = damp(special.current!.position.z, keeping || found ? -1.65 : -2.6, 8, dt);

    // Similar notes glow a little, the best match glows most.
    const search = s > 4 ? ramp(s, 4.14, 4.5) : 0;
    const home = drawerAt(HOME);
    const c = new THREE.Color();
    for (let i = 0; i < COLS * ROWS; i++) {
      const d = drawerAt(i);
      const away = Math.hypot(d.x - home.x, d.y - home.y);
      const wave = Math.exp(-((away - (1 - search) * 8) ** 2) / 1.2) * (search > 0 && search < 1 ? 1 : 0);
      const like = search * Math.exp(-(away ** 2) / 2.2) * (((i * 7) % 5) / 5 + 0.2);
      c.copy(base[i % 3 ? 1 : 0]).lerp(base[2], clamp(wave * 0.8 + like));
      fronts.current!.setColorAt(i, c);
    }
    fronts.current!.instanceColor!.needsUpdate = true;

    const q = ask.current!;
    const inn = ramp(s, 4.0, 4.14);
    q.visible = s > 4 && s < 4.7;
    q.position.set(at(3) - 1.5, mix(8.5, LINE - 0.25, inn) + ramp(s, 4.55, 4.7) * 4, 0.2);
    reply.current!.scale.setScalar(Math.max(0.001, ramp(s, 4.7, 4.84)));
  });

  return (
    <>
      <Block size={[COLS * 1.08 + 0.4, ROWS * 0.8 + 0.5, 0.5]} at={[at(3), 2.4, -3.3]} color={inner} />
      <instancedMesh ref={fronts} args={[undefined, undefined, COLS * ROWS]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1.0, 0.72, 1]} />
        <meshStandardMaterial roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={knobs} args={[undefined, undefined, COLS * ROWS]} frustumCulled={false}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshStandardMaterial color={brass} metalness={0.9} roughness={0.3} />
      </instancedMesh>
      <group ref={special} position={[drawerAt(HOME).x, drawerAt(HOME).y, -2.6]}>
        <Block size={[1.0, 0.72, 1]} color={colors.mustard} />
        <Block size={[0.84, 0.03, 0.86]} at={[0, 0.355, 0]} color="#3a2410" r={0.005} />
        <mesh position={[0, -0.08, 0.52]}><sphereGeometry args={[0.075, 16, 12]} /><meshStandardMaterial color="#fff6e6" /></mesh>
      </group>
      <group ref={ask} visible={false}>
        <mesh castShadow><planeGeometry args={[2.7, 1.3]} /><meshStandardMaterial map={question} side={THREE.DoubleSide} roughness={0.9} /></mesh>
      </group>
      <group ref={reply} position={[at(3) + 0.05, 2.35, 1.6]} rotation-x={-0.06}>
        <Block size={[3.5, 1.2, 0.12]} color="#a3300f" />
        <mesh position-z={0.065}><planeGeometry args={[3.3, 1.05]} /><meshStandardMaterial map={answer} roughness={0.6} /></mesh>
      </group>
    </>
  );
}

export function Workshop() {
  const text = useWorld((s) => s.note);
  return (
    <group position={[ROOM.x, 0, ROOM.z]}>
      <Room />
      <Note text={text} />
      <Read text={text} />
      <Sort text={text} />
      <Lock text={text} />
      <Drawers text={text} />
    </group>
  );
}
