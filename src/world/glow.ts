import { type RefObject, useEffect } from "react";
import type * as THREE from "three";

const lit = new Set<{ m: THREE.MeshStandardMaterial; k: number }>();

/** Signs that light up at night. */
export function useGlow(material: RefObject<THREE.MeshStandardMaterial | null>, strength: number) {
  useEffect(() => {
    const entry = { m: material.current!, k: strength };
    lit.add(entry);
    return () => void lit.delete(entry);
  }, [material, strength]);
}

export function glow(night: number) {
  for (const { m, k } of lit) m.emissiveIntensity = k * night;
}
