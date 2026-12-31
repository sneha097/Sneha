"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useGlow } from "./glow";
import { plateTexture, colors } from "./paint";

type XYZ = [number, number, number];

/** A box with soft edges, the shape most things on a desk have. */
export function Block({ size, at, turn, color, rough = 0.4, metal = 0, r = 0.04, children }: {
  size: XYZ; at?: XYZ; turn?: XYZ; color?: string; rough?: number; metal?: number; r?: number; children?: React.ReactNode;
}) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), [w, h, d, r]);
  return (
    <mesh geometry={geometry} position={at} rotation={turn} castShadow receiveShadow>
      {children ?? <meshStandardMaterial color={color} roughness={rough} metalness={metal} />}
    </mesh>
  );
}

/** Printed paper or paint that glows softly at night, so words stay readable. */
export function Printed({ map, rough = 0.88, glow = 0.55, both = false }: { map: THREE.Texture; rough?: number; glow?: number; both?: boolean }) {
  const material = useRef<THREE.MeshStandardMaterial>(null);
  useGlow(material, glow);
  return <meshStandardMaterial ref={material} map={map} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0} roughness={rough} side={both ? THREE.DoubleSide : THREE.FrontSide} polygonOffset polygonOffsetFactor={-2} />;
}

export function Plate({ text, w, h, at, turn, back = "#f0b23f", front }: { text: string; w: number; h: number; at?: XYZ; turn?: XYZ; back?: string; front?: string }) {
  const map = useMemo(() => plateTexture(text, w, h, back, front), [text, w, h, back, front]);
  return (
    <mesh position={at} rotation={turn} receiveShadow>
      <planeGeometry args={[w, h]} />
      <Printed map={map} rough={0.55} />
    </mesh>
  );
}

export const steel = "#0f7f72";
export const inner = "#0a4a45";
export const brass = "#d39a3a";
export const paints = [colors.red, colors.mustard, colors.cream, colors.navy, colors.teal];

/** Frees a texture's memory when the words on it change. */
export function useTexture(make: () => THREE.Texture, deps: React.DependencyList) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const texture = useMemo(make, deps);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
