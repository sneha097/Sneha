import { chapters } from "@/content/chapters";
import { links, projects } from "@/content/profile";
import { stories } from "@/content/work";
import { skills } from "@/content/skills";

export const lights = ["morning", "afternoon", "evening", "night"] as const;
export type LightName = (typeof lights)[number];
export const moves = ["wave", "jump", "dance"] as const;
export type Move = (typeof moves)[number];

/** Everything Sneh-AI is allowed to do to the desk. Nothing else exists for it. */
export type Action =
  | { go: number }
  | { skill: number }
  | { light: LightName }
  | { sneha: Move }
  | { open: string };

export const places: Record<string, number> = Object.fromEntries(chapters.map((c, i) => [c.id, i]));

export const doors: Record<string, { label: string; href: string }> = {
  ...Object.fromEntries(projects.map((p) => [p.id, p.live ? { label: `Open ${p.name}`, href: p.live } : { label: `See the code of ${p.name}`, href: p.code }])),
  ...Object.fromEntries(stories.map((s) => [`${s.id}-story`, { label: `How I built ${s.name}`.replace("I built This", "this").replace("this desk", "this desk works"), href: `/work/${s.id}` }])),
  resume: { label: "Open the résumé", href: links.resume },
  email: { label: "Write to her", href: `mailto:${links.email}` },
  linkedin: { label: "Open LinkedIn", href: links.linkedin },
  github: { label: "Open GitHub", href: links.github },
};

const member = <T extends string>(list: readonly T[], v: string): v is T => (list as readonly string[]).includes(v);

/** Turns "light=night; sneha=dance" into actions. Anything not on the list is dropped. */
export function readActions(line: string): Action[] {
  const found: Action[] = [];
  for (const part of line.split(";").slice(0, 4)) {
    const [key, value] = part.split("=").map((s) => s.trim().toLowerCase());
    if (!value) continue;
    if (key === "go" && Object.hasOwn(places, value)) found.push({ go: places[value] });
    if (key === "skill") {
      const i = skills.findIndex((s) => s.name.toLowerCase() === value);
      if (i >= 0) found.push({ skill: i });
    }
    if (key === "light" && member(lights, value)) found.push({ light: value });
    if (key === "sneha" && member(moves, value)) found.push({ sneha: value });
    if (key === "open" && Object.hasOwn(doors, value)) found.push({ open: value });
  }
  return found;
}

/** The same check for actions that arrive over the network. */
export function isAction(a: unknown): a is Action {
  if (!a || typeof a !== "object") return false;
  const o = a as Record<string, unknown>;
  return (
    (typeof o.go === "number" && o.go in chapters) ||
    (typeof o.skill === "number" && o.skill in skills) ||
    (typeof o.light === "string" && member(lights, o.light)) ||
    (typeof o.sneha === "string" && member(moves, o.sneha)) ||
    (typeof o.open === "string" && Object.hasOwn(doors, o.open))
  );
}

const orders: [RegExp, Action, string][] = [
  [/\b(night|dark|raat|lights? off|night shift)\b/, { light: "night" }, "Night it is. The keys glow, just for you."],
  [/\b(evening|sunset|shaam)\b/, { light: "evening" }, "Golden hour."],
  [/\b(morning|sunrise|subah)\b/, { light: "morning" }, "Good morning, desk."],
  [/\b(day|daytime|afternoon|bright|light mode|chai break|lights? on)\b/, { light: "afternoon" }, "Lights up."],
  [/\b(dance|naach|nacho|party)\b/, { sneha: "dance" }, "You asked for it."],
  [/\b(jump|hop|kudo)\b/, { sneha: "jump" }, "Mind the keys."],
  [/\bwave\b/, { sneha: "wave" }, "Hello from down here."],
];

/** Plain orders like "make it night" don't need a language model. */
export function order(question: string): { text: string; actions: Action[] } | null {
  const q = question.toLowerCase();
  if (q.split(/\s+/).length > 7 || /\b(she|her|does|did|is|was|who|what|when|where|why|how|work)\b/.test(q)) return null;
  const hits = orders.filter(([r]) => r.test(q)).slice(0, 2);
  return hits.length ? { text: hits.map((h) => h[2]).join(" "), actions: hits.map((h) => h[1]) } : null;
}
