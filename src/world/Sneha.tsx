"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { DANCE, live } from "@/lib/live";
import { clamp, damp, ramp } from "@/lib/motion";
import { useWorld } from "@/lib/store";
import { lathe } from "./shapes";
import { pose } from "./walk";

const skin = <meshStandardMaterial color="#b8744a" roughness={0.55} />;
const hair = <meshStandardMaterial color="#21130e" roughness={0.42} />;
const top = <meshStandardMaterial color="#e08a6e" roughness={0.8} />;
const denim = <meshStandardMaterial color="#3f6f9f" roughness={0.85} />;
const white = <meshStandardMaterial color="#f7f3ea" roughness={0.6} />;
const dark = <meshStandardMaterial color="#1c1310" roughness={0.3} />;
const SIDES = [-1, 1] as const;

export function Sneha() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Mesh>(null);
  const lids = useRef<THREE.Group>(null);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const arms = useRef<(THREE.Group | null)[]>([]);
  const state = useRef({ stride: 0, speed: 0, face: Math.PI / 2, blink: 3, act: 0, age: 99 });
  const skirt = useMemo(() => lathe([[0, 0.175], [0.098, 0.175], [0.116, 0.1], [0.148, -0.03], [0.15, -0.045], [0.135, -0.045], [0, -0.02]], 40), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const s = state.current;
    const p = pose();
    // Tricks sit on top of the walk, so she can do them anywhere on the desk.
    const { act, talking } = useWorld.getState();
    if (act && act.id !== s.act) {
      s.act = act.id;
      s.age = 0;
    }
    s.age += dt;
    const length = act ? { wave: 2.2, jump: 1.5, dance: DANCE }[act.move] : 0;
    const on = act && s.age < length ? ramp(s.age, 0, 0.25) * (1 - ramp(s.age, length - 0.35, length)) : 0;
    const dance = act?.move === "dance" ? on : 0;
    const jump = act?.move === "jump" ? on : 0;
    live.dance = act?.move === "dance" ? s.age : 99;
    // Both landings of a jump send a ring through the keys.
    live.thump = act?.move === "jump" && s.age >= 0.75 ? s.age - (s.age >= 1.5 ? 1.5 : 0.75) : 99;
    const up = Math.max(dance, jump);
    p.y += p.sit * up * 0.27;
    p.sit *= 1 - up;
    const beat = s.age * 9;
    const height = jump * Math.abs(Math.sin((s.age / 1.5) * Math.PI * 2)) * 0.95 + dance * Math.abs(Math.sin(beat)) * 0.13;
    const g = root.current!;
    const dx = p.x - g.position.x;
    const dy = p.y + height - g.position.y;
    const dz = p.z - g.position.z;
    const moved = Math.min(0.5, Math.hypot(dx, dz));
    g.position.set(p.x, p.y, p.z);
    live.sneha.copy(g.position);
    g.position.y += height;

    s.speed = damp(s.speed, clamp(moved / Math.max(dt, 0.001)), 12, dt);
    s.stride += Math.min(moved * 7.5, 0.55);
    const air = clamp(Math.abs(dy) / Math.max(dt, 0.001) / 2);
    const swing = Math.sin(s.stride) * 0.78 * s.speed * (1 - p.sit);

    const heading = p.face ?? (moved > 0.0015 ? Math.atan2(dx, dz) : s.face);
    const turn = Math.atan2(Math.sin(heading - s.face), Math.cos(heading - s.face));
    s.face += turn * (1 - Math.exp(-11 * dt));
    g.rotation.y = s.face + dance * (Math.sin(beat * 0.5) * 0.5 + ramp(s.age, 2.2, 3) * Math.PI * 2);
    g.rotation.z = dance * Math.sin(beat) * 0.1;

    const kick = Math.sin(t * 2.4) * 0.16 * p.sit;
    legs.current[0]!.rotation.x = swing - p.sit * 1.35 + kick - air * 0.5 * (1 - p.sit);
    legs.current[1]!.rotation.x = -swing - p.sit * 1.35 - kick + air * 0.3 * (1 - p.sit);
    const wave = Math.max(p.wave, act?.move === "wave" ? on : 0);
    const lifted = wave * (2.45 + Math.sin(t * 9) * 0.24);
    const hands = talking && !dance ? 0.5 + Math.sin(t * 7) * 0.3 : 0;
    const left = dance * (1.5 + Math.sin(beat) * 1.1);
    const right = dance * (1.5 - Math.sin(beat) * 1.1);
    arms.current[0]!.rotation.set(-swing * 0.8 - hands, 0, -0.16 - Math.max(left, air * 1.1 * (1 - dance)));
    arms.current[1]!.rotation.set(swing * 0.8, 0, 0.16 + Math.max(lifted * (1 - dance), right, air * 1.1 * (1 - dance)));

    body.current!.position.y = Math.abs(Math.cos(s.stride)) * 0.022 * s.speed + Math.sin(t * 2.2) * 0.004;
    body.current!.rotation.x = s.speed * 0.08 * (1 - p.sit);
    tail.current!.rotation.x = -s.speed * 0.3 - clamp(dy / Math.max(dt, 0.001) / 6, -0.5, 0.5) + Math.sin(t * 2) * 0.04;

    // When she rests, her eyes follow the visitor's cursor.
    const curious = s.speed < 0.15 && live.cursorAge < 3;
    const look = curious ? clamp((live.cursor.x - g.position.x) * 0.12, -0.6, 0.6) : 0;
    head.current!.rotation.y = damp(head.current!.rotation.y, look, 5, dt);
    head.current!.rotation.x = damp(head.current!.rotation.x, p.sit * -0.04 + (talking ? Math.sin(t * 6) * 0.07 : 0), 9, dt);
    s.blink -= dt;
    lids.current!.scale.y = s.blink < 0.12 ? 0.12 : 1;
    if (s.blink < 0) s.blink = 2 + Math.random() * 3;
  });

  return (
    <group ref={root} scale={0.92}>
      <group ref={body}>
        {SIDES.map((side, i) => (
          <group key={side} ref={(g) => void (legs.current[i] = g)} position={[side * 0.062, 0.32, 0]}>
            <mesh position-y={-0.12} castShadow><capsuleGeometry args={[0.043, 0.2, 8, 20]} />{skin}</mesh>
            <mesh position={[0, -0.282, 0.022]} scale={[0.85, 0.7, 1.35]} castShadow><sphereGeometry args={[0.062, 20, 14]} />{white}</mesh>
          </group>
        ))}
        <mesh geometry={skirt} position-y={0.352} castShadow>{denim}</mesh>
        <mesh position-y={0.545} castShadow><capsuleGeometry args={[0.092, 0.13, 8, 20]} />{top}</mesh>
        <mesh position-y={0.665}><capsuleGeometry args={[0.036, 0.05, 8, 16]} />{skin}</mesh>
        {SIDES.map((side, i) => (
          <group key={side} ref={(g) => void (arms.current[i] = g)} position={[side * 0.112, 0.605, 0]}>
            <mesh position-y={-0.105} castShadow><capsuleGeometry args={[0.034, 0.17, 8, 16]} />{skin}</mesh>
            <mesh position-y={-0.232}><sphereGeometry args={[0.041, 16, 12]} />{skin}</mesh>
            <mesh position-y={-0.012}><capsuleGeometry args={[0.04, 0.03, 8, 16]} />{top}</mesh>
            {side > 0 && (
              <mesh position-y={-0.188} rotation-x={Math.PI / 2}>
                <torusGeometry args={[0.037, 0.011, 8, 20]} />
                <meshStandardMaterial color="#d8d8d8" roughness={0.2} metalness={1} />
              </mesh>
            )}
          </group>
        ))}
        <group ref={head} position-y={0.8}>
          <mesh scale={[0.96, 1.03, 0.95]} castShadow><sphereGeometry args={[0.15, 36, 28]} />{skin}</mesh>
          <mesh position={[0, 0.012, -0.024]} rotation-x={-0.62} castShadow><sphereGeometry args={[0.166, 36, 28, 0, Math.PI * 2, 0, 1.72]} />{hair}</mesh>
          <mesh position={[0, -0.115, -0.105]} scale={[1.03, 1.62, 0.62]} castShadow><sphereGeometry args={[0.15, 30, 24]} />{hair}</mesh>
          <mesh ref={tail} position={[0, -0.27, -0.115]} scale={[1.15, 1.5, 0.55]}><sphereGeometry args={[0.1, 24, 18]} />{hair}</mesh>
          {SIDES.map((side) => (
            <group key={side}>
              <mesh position={[side * 0.072, 0.117, 0.098]} rotation={[-0.5, side * 0.3, -side * 0.62]} scale={[1.05, 0.5, 0.55]}><sphereGeometry args={[0.085, 24, 18]} />{hair}</mesh>
              <mesh position={[side * 0.132, -0.085, -0.012]} rotation={[-0.12, 0, side * 0.07]}><capsuleGeometry args={[0.044, 0.2, 8, 16]} />{hair}</mesh>
              <mesh position={[side * 0.053, 0.046, 0.1385]} rotation={[0, side * 0.3, Math.PI / 2 + side * 0.12]}><capsuleGeometry args={[0.0052, 0.03, 4, 10]} />{dark}</mesh>
              <mesh position={[side * 0.083, -0.04, 0.119]} rotation-y={side * 0.6} scale={[1, 0.6, 0.3]}>
                <sphereGeometry args={[0.024, 12, 10]} />
                <meshStandardMaterial color="#d4775a" roughness={0.8} />
              </mesh>
            </group>
          ))}
          <group ref={lids}>
            {SIDES.map((side) => (
              <mesh key={side} position={[side * 0.052, 0.002, 0.139]} scale={[0.9, 1.25, 0.6]}><sphereGeometry args={[0.0185, 14, 12]} />{dark}</mesh>
            ))}
          </group>
          <mesh position={[0, -0.018, 0.147]}><sphereGeometry args={[0.0125, 12, 10]} />{skin}</mesh>
          <mesh position={[0, -0.034, 0.138]} rotation={[0.12, 0, Math.PI + 0.44]}>
            <torusGeometry args={[0.03, 0.0052, 8, 20, Math.PI * 0.72]} />
            <meshStandardMaterial color="#7c2f22" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
