import * as THREE from "three";

const FAMILY = '"Anek Latin Variable", "Anek Latin", Arial, sans-serif';

export const ink = "#23262c";
export const paper = "#fff6e6";
export const colors = {
  cream: "#efe4cf",
  teal: "#0c625e",
  red: "#d7431c",
  mustard: "#f2a52a",
  navy: "#1d3a5c",
} as const;
export const textOn = (c: string) => (c === colors.cream || c === colors.mustard ? ink : paper);

const HAND = 'Kalam, "Segoe Print", cursive';

/** Wait for the site fonts before drawing letters, but never hold the page for them. */
export const fontReady = () =>
  Promise.race([
    Promise.all([document.fonts.load(`700 80px ${FAMILY}`), document.fonts.load("700 40px Kalam")]).catch(() => undefined),
    new Promise((r) => setTimeout(r, 1800)),
  ]);

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** One word, as big as fits. White, so the material can tint it. */
export function wordTexture(text: string, w: number, h: number, size: number) {
  const scale = 190;
  return canvasTexture(Math.round(w * scale), Math.round(h * scale), (g) => {
    const W = w * scale;
    const H = h * scale;
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let px = size * H;
    g.font = `700 ${px}px ${FAMILY}`;
    const wide = g.measureText(text).width;
    if (wide > W * 0.92) px *= (W * 0.92) / wide;
    g.font = `700 ${px}px ${FAMILY}`;
    g.fillText(text, W / 2, H * 0.54);
  });
}

export const ATLAS = 6;
export const alphabetTexture = () =>
  canvasTexture(1024, 1024, (g) => {
    const cell = 1024 / ATLAS;
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${cell * 0.88}px ${FAMILY}`;
    for (let i = 0; i < 26; i++)
      g.fillText(String.fromCharCode(65 + i), ((i % ATLAS) + 0.5) * cell, (Math.floor(i / ATLAS) + 0.54) * cell);
  });

/** Soft contact shadow, shared by everything that stands on the desk. */
export const blobTexture = () =>
  canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(40,14,2,.62)");
    r.addColorStop(0.6, "rgba(40,14,2,.26)");
    r.addColorStop(1, "rgba(40,14,2,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });

/** Handwriting on a slip of paper, wrapped to fit. */
export function noteTexture(text: string, w: number, h: number, paperColor = "#ffe36a", size = 0.2) {
  const scale = 220;
  return canvasTexture(Math.round(w * scale), Math.round(h * scale), (g) => {
    const W = w * scale;
    const H = h * scale;
    g.fillStyle = paperColor;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(90,50,0,.07)";
    g.fillRect(0, 0, W, H * 0.16);
    let px = H * size;
    let lines: string[] = [];
    for (; px > 12; px *= 0.9) {
      g.font = `700 ${px}px ${HAND}`;
      lines = [""];
      for (const word of text.split(/\s+/)) {
        const line = lines[lines.length - 1];
        const longer = line ? `${line} ${word}` : word;
        if (line && g.measureText(longer).width > W * 0.84) lines.push(word);
        else lines[lines.length - 1] = longer;
      }
      if (lines.length * px * 1.15 < H * 0.74 && lines.every((l) => g.measureText(l).width < W * 0.88)) break;
    }
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    lines.forEach((l, i) => g.fillText(l, W / 2, H * 0.55 + (i - (lines.length - 1) / 2) * px * 1.15));
  });
}

/** Printed words on a coloured plate. */
export function plateTexture(text: string, w: number, h: number, back: string, front = ink, size = 0.62) {
  const scale = 200;
  return canvasTexture(Math.round(w * scale), Math.round(h * scale), (g) => {
    const W = w * scale;
    const H = h * scale;
    g.fillStyle = back;
    g.fillRect(0, 0, W, H);
    g.fillStyle = front;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let px = H * size;
    g.font = `700 ${px}px ${FAMILY}`;
    const wide = g.measureText(text).width;
    if (wide > W * 0.88) px *= (W * 0.88) / wide;
    g.font = `700 ${px}px ${FAMILY}`;
    g.fillText(text, W / 2, H * 0.55);
  });
}
