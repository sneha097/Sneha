import { chapters, LIFE } from "@/content/chapters";
import { useWorld } from "./store";

const starts = chapters.map((_, i) => chapters.slice(0, i).reduce((sum, c) => sum + c.length, 0));
const total = chapters.reduce((sum, c) => sum + c.length, 0);

/** One screen height, measured from the page itself so phone toolbars can't skew it. */
const screen = () => document.documentElement.scrollHeight / total;

/** Where the page is scrolled to, counted in screens. */
export const scrolled = () => scrollY / screen();

export function locate(at: number) {
  let chapter = 0;
  while (chapter < chapters.length - 1 && at >= starts[chapter + 1] - 0.001) chapter++;
  const local = Math.min(1, Math.max(0, (at - starts[chapter]) / chapters[chapter].length));
  return { chapter, local };
}

/** A chapter position, counted in screens. */
export const place = (chapter: number, local = 0) => starts[chapter] + local * chapters[chapter].length;

let ride = 0;
export const letGo = () => cancelAnimationFrame(ride);

/**
 * Takes the page somewhere. Short trips are walked. Long ones, or ones that
 * would rush through the inside of the almirah, are a quick fade instead.
 */
export function goTo(chapter: number, local: number = chapters[chapter].stop, instant = false) {
  letGo();
  const { set } = useWorld.getState();
  const from = scrolled();
  // The last chapter can't scroll past the end of the page.
  const to = Math.min(place(chapter, local) + 0.003, total - innerHeight / screen());
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inside = [place(LIFE, 0.2), place(LIFE, 0.92)];
  const through = Math.max(from, to) > inside[0] && Math.min(from, to) < inside[1];
  const land = () => {
    scrollTo({ top: to * screen(), behavior: "instant" });
    set({ cut: useWorld.getState().cut + 1 });
  };
  if (instant || calm) return land();
  if (through || Math.abs(to - from) > 5.6) {
    set({ veil: true });
    setTimeout(() => {
      land();
      setTimeout(() => set({ veil: false }), 120);
    }, 240);
    return;
  }
  const time = Math.min(2600, 900 + Math.abs(to - from) * 380);
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / time));
    scrollTo({ top: (from + (to - from) * (t * t * (3 - 2 * t))) * screen(), behavior: "instant" });
    if (t < 1) ride = requestAnimationFrame(step);
  };
  ride = requestAnimationFrame(step);
}
