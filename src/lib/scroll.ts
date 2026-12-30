import { chapters } from "@/content/chapters";

const starts = chapters.map((_, i) =>
  chapters.slice(0, i).reduce((sum, c) => sum + c.length, 0),
);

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

export function goTo(chapter: number, local = 0, instant = false) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({
    top: place(chapter, local) * screen() + 2,
    behavior: calm || instant ? "instant" : "smooth",
  });
}
