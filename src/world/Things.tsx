"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { CONTACT, DIVA, PROOF, STUDY, WASTE } from "@/content/chapters";
import { jobs, projects, studies } from "@/content/profile";
import { live } from "@/lib/live";
import { clamp, damp, mix, ramp } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { Block, Plate, Printed, brass } from "./bits";
import { CORK_X, DIVA_X, MAIL_X, PROOF_X, STAIRS, WASTE_X, WORK_X } from "./layout";
import { blobTexture, canvasTexture, colors, ink, noteTexture } from "./paint";
import { seeded } from "./shapes";

const SANS = '"Anek Latin Variable", Arial, sans-serif';
/** progress through a chapter: 0 before it, 1 after it */
const through = (c: number) => (live.chapter < c ? 0 : live.chapter > c ? 1 : live.local);

/** Only drawn while the camera is somewhere between two points on the desk. */
export function Near({ from, to, children }: { from: number; to: number; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ camera }) => void (group.current!.visible = camera.position.x > from && camera.position.x < to));
  return <group ref={group}>{children}</group>;
}

/** The same, for one object with its shadow on the wood. */
function Zone({ x, reach = 17, floor, children }: { x: number; reach?: number; floor: [number, number]; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const shade = useMemo(blobTexture, []);
  useFrame(({ camera }) => void (group.current!.visible = Math.abs(camera.position.x - x) < reach));
  return (
    <group ref={group} position-x={x}>
      <mesh position={[0, 0.012, -2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={floor} />
        <meshBasicMaterial map={shade} transparent depthWrite={false} />
      </mesh>
      {children}
    </group>
  );
}

/** Experience: desk calendars, open at the month each job began. */
function Calendar({ page: [month, year, place], color }: { page: readonly [string, string, string]; color: string }) {
  const map = useMemo(
    () =>
      canvasTexture(960, 720, (g) => {
        g.fillStyle = "#fffaf0";
        g.fillRect(0, 0, 960, 720);
        g.fillStyle = color;
        g.fillRect(0, 0, 960, 150);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#fff6e6";
        g.font = `700 92px ${SANS}`;
        g.fillText(year, 480, 90);
        g.fillStyle = ink;
        g.font = `750 330px ${SANS}`;
        g.fillText(month, 480, 345);
        g.fillStyle = color;
        g.font = `700 110px ${SANS}`;
        g.fillText(place, 480, 610);
      }),
    [month, year, place, color],
  );
  return (
    <group position={[0, 0, -2]} rotation-y={0.1}>
      <group position={[0, 1.6, 0.2]} rotation-x={-0.2}>
        <Block size={[4.2, 3.2, 0.1]} color="#e6d9bf" rough={0.9} />
        <mesh position-z={0.056} receiveShadow>
          <planeGeometry args={[4.08, 3.06]} />
          <Printed map={map} glow={0.42} />
        </mesh>
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={i} position={[(i - 5) * 0.36, 1.6, -0.02]} rotation-y={Math.PI / 2} castShadow>
            <torusGeometry args={[0.15, 0.026, 8, 22]} />
            <meshStandardMaterial color="#3b3f46" metalness={0.9} roughness={0.3} />
          </mesh>
        ))}
      </group>
      <Block size={[4.2, 3.2, 0.1]} at={[0, 1.58, -0.72]} turn={[0.2, 0, 0]} color={color} rough={0.7} />
    </group>
  );
}

/** Education: three piles of books that make a staircase, with a cap at the top. */
function Stairs() {
  const cap = useRef<THREE.Group>(null);
  const covers = [colors.navy, colors.red, colors.teal, colors.mustard, "#7c2a1a", colors.navy];
  useFrame(({ clock }) => {
    const t = ramp(through(STUDY), 0.74, 0.86);
    cap.current!.position.y = mix(9, STAIRS[2].y + 0.24, t) + (t < 1 ? 0 : Math.sin(clock.elapsedTime * 1.4) * 0.015);
    cap.current!.rotation.y = 0.5 + (1 - t) * 5;
  });
  let n = 0;
  return (
    <>
      {STAIRS.map((s, i) => (
        <group key={s.x} position={[s.x - STAIRS[1].x, 0, s.z]}>
          {Array.from({ length: i + 1 }, (_, k) => {
            const c = covers[n++ % covers.length];
            const top = k === i;
            const y = 0.78 * k + 0.39;
            return (
              <group key={k} position-y={y} rotation-y={top ? 0 : (k % 2 ? 1 : -1) * 0.05}>
                <Block size={[2.86, 0.6, 2.3]} at={[0, 0, -0.1]} color="#efe3c8" rough={0.9} />
                {[-0.34, 0.34].map((h) => <Block key={h} size={[3, 0.09, 2.5]} at={[0, h, 0]} color={c} rough={0.55} />)}
                <Block size={[3, 0.76, 0.1]} at={[0, 0, 1.22]} color={c} rough={0.55} />
                {top && <Plate text={studies[i].spine} w={2.3} h={0.46} at={[0, 0, 1.275]} back="#fff6e6" />}
              </group>
            );
          })}
        </group>
      ))}
      <group ref={cap} position={[STAIRS[2].x - STAIRS[1].x + 0.85, 9, STAIRS[2].z - 0.5]}>
        <mesh castShadow><cylinderGeometry args={[0.36, 0.4, 0.34, 32]} /><meshStandardMaterial color="#1b2130" roughness={0.75} /></mesh>
        <Block size={[1.15, 0.06, 1.15]} at={[0, 0.2, 0]} color="#1b2130" rough={0.7} r={0.02} />
        <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color={brass} metalness={0.7} roughness={0.35} /></mesh>
        <Block size={[0.035, 0.5, 0.035]} at={[0.5, -0.02, 0.5]} color={colors.mustard} r={0.01} />
        <Block size={[0.1, 0.18, 0.1]} at={[0.5, -0.3, 0.5]} color={colors.mustard} r={0.03} />
      </group>
    </>
  );
}

/** Projects: a pinboard that lists all four, so what follows is clearly her work. */
function Corkboard() {
  const cork = useMemo(
    () =>
      canvasTexture(512, 300, (g) => {
        const random = seeded(12);
        g.fillStyle = "#c08a50";
        g.fillRect(0, 0, 512, 300);
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = random() > 0.5 ? "rgba(90,50,18,.22)" : "rgba(240,200,140,.2)";
          g.fillRect(random() * 512, random() * 300, 1 + random() * 3, 1 + random() * 3);
        }
      }),
    [],
  );
  const cards = useMemo(() => projects.map((p, i) => noteTexture(`${i + 1}. ${p.name}`, 1.5, 1.35, ["#ffe36a", "#a9dccb", "#ffb56b", "#fffdf4"][i], 0.2)), []);
  return (
    <group position={[0, 0, -2.6]}>
      <Block size={[7.3, 4.3, 0.2]} at={[0, 2.85, -0.05]} color="#7a4520" rough={0.6} r={0.08} />
      <mesh position={[0, 2.85, 0.06]} receiveShadow>
        <planeGeometry args={[6.9, 3.9]} />
        <meshStandardMaterial map={cork} roughness={0.95} />
      </mesh>
      {[-3, 3].map((x) => <Block key={x} size={[0.24, 5, 0.24]} at={[x, 2.5, -0.3]} turn={[0.08, 0, 0]} color="#5d3416" />)}
      <Plate text="MY PROJECTS" w={4} h={0.8} at={[0, 4.15, 0.1]} back={colors.red} front="#fff6e6" />
      {cards.map((map, i) => {
        const x = (i - 1.5) * 1.66;
        const y = 2.45 + (i % 2 ? -0.18 : 0.14);
        return (
          <group key={i} position={[x, y, 0.1]} rotation-z={[0.05, -0.04, 0.03, -0.05][i]}>
            <mesh castShadow><planeGeometry args={[1.5, 1.35]} /><Printed map={map} both /></mesh>
            <mesh position={[0, 0.55, 0.06]} castShadow><sphereGeometry args={[0.085, 16, 12]} /><meshStandardMaterial color={colors.red} roughness={0.3} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

/** PromptProof: a chatbot under a lamp, with one bulb for every answer. */
function Interrogation() {
  const lamp = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Mesh | null)[]>([]);
  const bulbs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const glow = useMemo(() => ({ idle: new THREE.Color("#8ff5dc"), good: new THREE.Color("#3ddc7a"), bad: new THREE.Color("#ff4a2e"), ask: new THREE.Color("#ffc23d"), off: new THREE.Color("#2b2620") }), []);

  useFrame(({ clock }, delta) => {
    if (live.chapter !== PROOF && Math.abs(live.sneha.x - PROOF_X) > 14) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const { marks } = useWorld.getState();
    const asking = marks.includes("asking");
    lamp.current!.rotation.z = Math.sin(t * (asking ? 2.4 : 1.1)) * (asking ? 0.13 : 0.07);
    head.current!.rotation.y = damp(head.current!.rotation.y, asking ? Math.sin(t * 9) * 0.22 : Math.sin(t * 0.8) * 0.16, 9, dt);
    head.current!.rotation.z = asking ? Math.sin(t * 21) * 0.025 : 0;
    const blink = t % 3.4 < 0.12 ? 0.1 : 1;
    const done = marks.filter((m) => typeof m === "boolean");
    const mood = asking ? glow.ask : done.length ? (done.every(Boolean) ? glow.good : glow.bad) : glow.idle;
    for (const e of eyes.current) {
      e!.scale.y = blink;
      (e!.material as THREE.MeshBasicMaterial).color.lerp(mood, 0.2);
    }
    marks.forEach((m, i) => {
      const b = bulbs.current[i]!;
      const c = m === true ? glow.good : m === false ? glow.bad : m === "asking" ? glow.ask : glow.off;
      b.color.lerp(c, 0.2);
      b.emissive.copy(b.color);
      b.emissiveIntensity = m === null ? 0 : m === "asking" ? 1 + Math.sin(t * 12) : 1.8;
    });
  });

  return (
    <group position-z={-2.2}>
      <Block size={[7.2, 5, 0.25]} at={[0, 2.5, -1.7]} color="#2a3346" rough={0.8} />
      <Plate text="PROMPTPROOF" w={2.3} h={0.5} at={[-2.25, 4.4, -1.56]} back={colors.mustard} />
      <Block size={[2.2, 0.8, 0.24]} at={[2.2, 4.35, -1.5]} color="#141a26" rough={0.5} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[1.55 + i * 0.65, 4.35, -1.34]}>
          <sphereGeometry args={[0.2, 24, 16]} />
          <meshStandardMaterial ref={(m) => void (bulbs.current[i] = m)} color="#2b2620" roughness={0.3} />
        </mesh>
      ))}
      {/* the lamp */}
      <group ref={lamp} position={[0, 6.6, 0.3]}>
        <Block size={[0.05, 2.2, 0.05]} at={[0, -1.1, 0]} color="#15181e" r={0.01} />
        <mesh position-y={-2.35} castShadow><coneGeometry args={[0.8, 0.65, 40, 1, true]} /><meshStandardMaterial color={colors.red} roughness={0.4} side={THREE.DoubleSide} /></mesh>
        <mesh position-y={-2.55}><sphereGeometry args={[0.2, 20, 14]} /><meshBasicMaterial color="#fff2c8" /></mesh>
        <mesh position-y={-4.4}><coneGeometry args={[1.75, 3.6, 40, 1, true]} /><meshBasicMaterial color="#ffe9ae" transparent opacity={0.13} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </group>
      {/* the suspect */}
      <Block size={[1.5, 0.8, 1.2]} at={[0, 0.4, 0]} color="#8a5a2e" rough={0.7} />
      <Block size={[1.15, 0.95, 0.85]} at={[0, 1.27, 0]} color="#f6f0e2" rough={0.3} r={0.24} />
      {[-0.72, 0.72].map((x) => <Block key={x} size={[0.24, 0.75, 0.3]} at={[x, 1.2, 0.1]} turn={[-0.35, 0, x * 0.25]} color="#e5dcc8" rough={0.35} r={0.11} />)}
      <Plate text="Sneh-AI" w={0.8} h={0.26} at={[0, 1.2, 0.432]} back={colors.red} front="#fff6e6" />
      <group ref={head} position={[0, 2.28, 0]}>
        <Block size={[1.55, 1.08, 1]} color="#f6f0e2" rough={0.3} r={0.3} />
        <Block size={[1.24, 0.74, 0.08]} at={[0, 0, 0.48]} color="#16181d" rough={0.16} r={0.15} />
        {[-0.28, 0.28].map((x, i) => (
          <mesh key={x} ref={(m) => void (eyes.current[i] = m)} position={[x, 0.03, 0.535]}>
            <circleGeometry args={[0.115, 28]} />
            <meshBasicMaterial color="#8ff5dc" />
          </mesh>
        ))}
        {[-0.82, 0.82].map((x) => <mesh key={x} position-x={x} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.19, 0.19, 0.15, 28]} /><meshStandardMaterial color={colors.red} roughness={0.4} /></mesh>)}
      </group>
    </group>
  );
}

/** WASRUK: four bins, like the ones on its own front page. Throw something in the right one and a coin drops. */
const bins = [
  { name: "PLASTIC", c: "#b24a7c" },
  { name: "ORGANIC", c: "#5f8f2c" },
  { name: "PAPER", c: "#2a83a8" },
  { name: "E-WASTE", c: "#d85f24" },
];
const binX = (i: number) => (i - 1.5) * 1.62;

function Bins() {
  const items = useRef<(THREE.Group | null)[]>([]);
  const coins = useRef<(THREE.Mesh | null)[]>([]);
  const played = useRef({ id: 0, age: 9 });
  const skin = useRef<THREE.MeshStandardMaterial>(null);
  const paper = useMemo(() => {
    const random = seeded(4);
    const g = new THREE.IcosahedronGeometry(0.3, 2);
    const p = g.attributes.position;
    const seen = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join();
      const k = seen.get(key) ?? 0.78 + random() * 0.34;
      seen.set(key, k);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const shades = ["#e9a9c9", "#e8b63a", "#fbf7ee", "#59636e"];

  useFrame((_, dt) => {
    const p = through(WASTE);
    if (p === 0) return;
    const { toss, coins: won } = useWorld.getState();
    const fly = (g: THREE.Group, bin: number, t: number, bounce: boolean) => {
      const x = binX(bin);
      // A wrong throw hits the rim and comes back out.
      const back = bounce ? ramp(t, 0.62, 1) : 0;
      const go = bounce ? clamp(t / 0.62) : t;
      g.visible = t > 0 && t < 1;
      g.position.set(mix(3.6, x, go) + back * 0.9, mix(0.9, 2.15, go) + Math.sin(go * Math.PI) * 1.7 - (go > 0.92 && !bounce ? 0.8 : 0) + Math.sin(back * Math.PI) * 0.8 - back * 1.9, mix(1.9, 0, go) + back * 1.7);
      g.rotation.set(t * 9, t * 5, 0);
    };
    items.current.forEach((g, i) => i < 4 && fly(g!, i, clamp((p - 0.3 - i * 0.11) / 0.17), false));
    const mine = played.current;
    if (toss && toss.id !== mine.id) {
      mine.id = toss.id;
      mine.age = 0;
      skin.current!.color.set(toss.color);
    }
    mine.age += Math.min(dt, 0.05);
    if (toss) fly(items.current[4]!, toss.bin, clamp(mine.age / (toss.ok ? 0.75 : 1.1)), !toss.ok);
    coins.current.forEach((m, i) => {
      const auto = i < 3 ? ramp(p, 0.5 + i * 0.08, 0.6 + i * 0.08) : 0;
      const earned = i - 3 < won - 1 || (i - 3 === won - 1 && mine.age > 0.6) ? 1 : 0;
      const to = i < 3 ? auto : earned;
      const home = 0.08 + i * 0.14;
      if (i < 3) m!.position.y = mix(4.5, home, auto);
      else m!.position.y = to ? damp(m!.position.y, home, 9, Math.min(dt, 0.05)) : 4;
      m!.visible = to > 0;
    });
  });

  return (
    <group position-z={-2}>
      {bins.map((b, i) => (
        <group key={b.name} position-x={binX(i)}>
          <mesh position-y={1.02} castShadow receiveShadow><cylinderGeometry args={[0.74, 0.58, 2.04, 40, 1, true]} /><meshStandardMaterial color={b.c} roughness={0.45} side={THREE.DoubleSide} /></mesh>
          <mesh position-y={0.05} rotation-x={-Math.PI / 2}><circleGeometry args={[0.6, 32]} /><meshStandardMaterial color="#12161c" /></mesh>
          <mesh position-y={2.04} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[0.75, 0.06, 12, 48]} /><meshStandardMaterial color={b.c} roughness={0.4} /></mesh>
          <Plate text={b.name} w={1.02} h={0.36} at={[0, 1.2, 0.71]} turn={[0.08, 0, 0]} back="#fff6e6" />
        </group>
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} ref={(g) => void (items.current[i] = g)} visible={false}>
          <mesh geometry={paper} castShadow><meshStandardMaterial ref={i === 4 ? skin : undefined} color={shades[i] ?? "#fff"} roughness={0.9} flatShading /></mesh>
        </group>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} ref={(m) => void (coins.current[i] = m)} position={[0.05 * (i % 2) - 0.1, 0.08, 1.7]} castShadow visible={false}>
          <cylinderGeometry args={[0.44, 0.44, 0.12, 40]} />
          <meshStandardMaterial color="#e9b23c" emissive="#8a5a10" emissiveIntensity={0.4} metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
    </group>
  );
}

/** Diva: a plant that grows while you scroll, and flowers at the end. */
function Plant() {
  const stem = useRef<THREE.Mesh>(null);
  const leaves = useRef<(THREE.Group | null)[]>([]);
  const flower = useRef<THREE.Group>(null);
  const { curve, tube, leaf, petal } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([[0, 1.45, 0], [0.12, 2.1, 0], [-0.08, 2.9, 0.05], [0.1, 3.75, 0.1]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    const leaf = new THREE.SphereGeometry(0.5, 20, 12);
    leaf.scale(1, 0.08, 0.46);
    leaf.translate(0.5, 0, 0);
    const petal = new THREE.SphereGeometry(0.3, 18, 12);
    petal.scale(0.55, 1, 0.22);
    petal.translate(0, 0.34, 0);
    return { curve, tube: new THREE.TubeGeometry(curve, 60, 0.055, 10), leaf, petal };
  }, []);
  const all = tube.index!.count;
  useFrame(({ clock }) => {
    const p = through(DIVA);
    if (p === 0) return;
    const grown = ramp(p, 0.3, 0.72);
    stem.current!.geometry.setDrawRange(0, Math.floor((all * grown) / 60) * 60);
    leaves.current.forEach((g, i) => {
      g!.scale.setScalar(Math.max(0.001, ramp(grown, 0.15 + i * 0.13, 0.4 + i * 0.13)));
      g!.rotation.z = 0.45 + Math.sin(clock.elapsedTime * 1.3 + i) * 0.05;
    });
    // In for four seconds, out for four.
    const { breath: began } = useWorld.getState();
    const breath = began === null ? 0 : 0.5 - Math.cos(((performance.now() - began) / 4000) * Math.PI) / 2;
    flower.current!.scale.setScalar(Math.max(0.001, ramp(p, 0.68, 0.84)) * (1 + breath * 0.55));
    flower.current!.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.08;
  });
  const top = curve.getPoint(1);
  return (
    <group position-z={-2}>
      <mesh position-y={0.72} castShadow receiveShadow><cylinderGeometry args={[0.98, 0.7, 1.45, 48]} /><meshStandardMaterial color="#c75f35" roughness={0.75} /></mesh>
      <mesh position-y={1.38} castShadow><cylinderGeometry args={[1.08, 1.08, 0.26, 48]} /><meshStandardMaterial color="#c75f35" roughness={0.75} /></mesh>
      <mesh position-y={1.515} rotation-x={-Math.PI / 2}><circleGeometry args={[0.97, 40]} /><meshStandardMaterial color="#3a2114" roughness={1} /></mesh>
      <Plate text="DIVA" w={1} h={0.44} at={[0, 0.78, 0.9]} turn={[0.19, 0, 0]} back="#fff6e6" />
      <mesh ref={stem} geometry={tube} castShadow><meshStandardMaterial color="#4b8a3a" roughness={0.6} /></mesh>
      {[0.2, 0.38, 0.55, 0.72].map((t, i) => (
        <group key={t} position={curve.getPoint(t)} rotation-y={i * 2.5 + 0.3}>
          <group ref={(g) => void (leaves.current[i] = g)}>
            <mesh geometry={leaf} scale={1.35 - i * 0.12} castShadow><meshStandardMaterial color={i % 2 ? "#5c9c44" : "#3f7f36"} roughness={0.6} /></mesh>
          </group>
        </group>
      ))}
      <group ref={flower} position={top}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} geometry={petal} rotation-z={(i * Math.PI * 2) / 9} position-z={0.05} castShadow><meshStandardMaterial color={i % 2 ? "#f07a3c" : "#e5562a"} roughness={0.55} /></mesh>
        ))}
        <mesh position-z={0.1} scale={[1, 1, 0.5]}><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color={colors.mustard} roughness={0.7} /></mesh>
      </group>
    </group>
  );
}

/** Contact: an envelope as big as a door. */
function Envelope() {
  const flap = useRef<THREE.Group>(null);
  const letter = useRef<THREE.Group>(null);
  const { triangle, front, hello } = useMemo(() => {
    const shape = new THREE.Shape([new THREE.Vector2(-2.25, 0), new THREE.Vector2(2.25, 0), new THREE.Vector2(0, -1.75)]);
    const front = canvasTexture(900, 580, (g) => {
      g.fillStyle = "#fff3dc";
      g.fillRect(0, 0, 900, 580);
      g.strokeStyle = "rgba(120,70,30,.28)";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, 580);
      g.lineTo(450, 250);
      g.lineTo(900, 580);
      g.stroke();
    });
    return { triangle: new THREE.ShapeGeometry(shape), front, hello: noteTexture("Say hello!", 3.7, 2, "#fffdf6", 0.3) };
  }, []);
  useFrame(() => {
    // The page ends about halfway through this chapter.
    const p = clamp(through(CONTACT) / 0.52);
    flap.current!.rotation.x = -ramp(p, 0.35, 0.65) * 3.4;
    letter.current!.position.y = 1.55 + ramp(p, 0.6, 0.95) * 2.05;
  });
  return (
    <group position-z={-2} rotation-x={-0.1}>
      <Block size={[4.5, 2.9, 0.06]} at={[0, 1.5, -0.12]} color="#e2cfa9" rough={0.9} />
      <group ref={letter} position={[0, 1.55, -0.05]}>
        <mesh castShadow><planeGeometry args={[3.7, 2]} /><Printed map={hello} both /></mesh>
      </group>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow><planeGeometry args={[4.5, 2.9]} /><Printed map={front} glow={0.22} /></mesh>
      <group ref={flap} position={[0, 2.95, 0.02]}>
        <mesh geometry={triangle} castShadow><meshStandardMaterial color="#f3dfb8" roughness={0.9} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -1.5, 0.03]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.27, 0.29, 0.07, 32]} /><meshStandardMaterial color={colors.red} roughness={0.35} /></mesh>
      </group>
    </group>
  );
}

/** Everything that stands on the desk after the keys, apart from the almirah. */
export function Things() {
  return (
    <>
      {jobs.map((j, i) => (
        <Zone key={j.place} x={WORK_X[i]} floor={[6, 4.4]}>
          <Calendar page={j.page} color={i ? colors.teal : colors.red} />
        </Zone>
      ))}
      <Zone x={STAIRS[1].x} reach={21} floor={[13, 5.4]}><Stairs /></Zone>
      <Zone x={CORK_X} reach={20} floor={[9.5, 3.4]}><Corkboard /></Zone>
      <Zone x={PROOF_X} floor={[9, 5.6]}><Interrogation /></Zone>
      <Zone x={WASTE_X} floor={[8.4, 4]}><Bins /></Zone>
      <Zone x={DIVA_X} floor={[4, 3.8]}><Plant /></Zone>
      <Zone x={MAIL_X} floor={[6.4, 2.6]}><Envelope /></Zone>
    </>
  );
}
