import { certificates, jobs, links, projects } from "@/content/profile";
import { skills } from "@/content/skills";
import { HELLO, KEYS, LIFE, NEXT } from "@/content/chapters";

export type Reply = { text: string; chapter?: number; skill?: number; link?: { label: string; href: string } };
type Entry = Reply & { words: string };

/**
 * The quick half of Sneh-AI. It answers from Sneha's own facts, in the browser,
 * for free. Questions it is not sure about go to a language model.
 */
const entries: Entry[] = [
  ...projects.map((p) => ({
    words: `${p.name} ${p.id} ${p.stack.join(" ")} ${p.summary} project app`,
    text: `${p.name}: ${p.summary}`,
    link: { label: `Open ${p.name}`, href: p.live },
    chapter: p.id === "life-os" ? LIFE : undefined,
  })),
  {
    words: "project projects build built made make portfolio products apps best",
    text: `Her two newest are LIFE OS, an almirah for your whole life, and PromptProof, which checks if a chatbot is telling the truth. Before those: WASRUK and Diva.`,
    link: { label: "Open LIFE OS", href: projects[0].live },
  },
  {
    words: "job work works working company infosys experience role current office profession",
    text: `She is a ${jobs[0].title} at ${jobs[0].place}. ${jobs[0].what}`,
  },
  { words: "intern internship lenstrack noida", text: `${jobs[1].title} at ${jobs[1].place}. ${jobs[1].what}` },
  { words: "college degree study studied education kiet btech graduate cgpa", text: `${jobs[2].title} at ${jobs[2].place}, ${jobs[2].when}. ${jobs[2].what}` },
  { words: "certificate certified certification aws wipro", text: `She holds two: ${certificates.join(" and ")}.` },
  { words: "skill skills stack tech technology technologies language languages tools", text: "Watch her run. Every key she steps on is something she has used in real work.", chapter: KEYS },
  { words: "contact email hire hiring reach talk mail interview call connect linkedin", text: `Write to her at ${links.email}. She likes hearing from people building things.`, chapter: NEXT, link: { label: "Write to her", href: `mailto:${links.email}` } },
  { words: "resume cv pdf download", text: "Here you go.", link: { label: "Open the résumé", href: links.resume } },
  { words: "who sneha about herself introduce hello hi hey", text: "Sneha is a software engineer in Pune who likes building the whole thing, from the database to the last button. By day she is a System Engineer at Infosys.", chapter: HELLO },
  { words: "chai tea coffee", text: "Chai. The glass on this desk is not decoration, it is equipment." },
  { words: "live lives location city pune based remote", text: "She is based in Pune, India." },
  ...skills.map((s, i) => ({ words: s.name, text: `${s.name}: she has used it in ${s.usedIn}.`, chapter: KEYS, skill: i })),
];

const stop = new Set("a an and are at can did do does for from has have her how know knows i in is it me my of on or she show tell that the this to use used using was what where which with you your please about".split(" "));
const tokens = (s: string) =>
  s.toLowerCase().replace(/next\.js/g, "nextjs").replace(/node\.js/g, "nodejs").replace(/three\.js/g, "threejs").split(/[^a-z0-9+#]+/).filter((w) => w && !stop.has(w));

const index = entries.map((entry) => ({ entry, set: new Set(tokens(entry.words)) }));
const rarity = new Map<string, number>();
for (const { set } of index) for (const w of set) rarity.set(w, (rarity.get(w) ?? 0) + 1);

const near = (a: string, b: string) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));

/** `sure` means every word that matters in the question was understood. */
export function ask(question: string): (Reply & { sure: boolean }) | null {
  const words = tokens(question);
  if (!words.length) return /who|about|what does she do/.test(question.toLowerCase()) ? { ...entries.find((e) => e.words.startsWith("who"))!, sure: true } : null;
  let best: { entry: Entry; score: number; hits: number } | null = null;
  for (const { entry, set } of index) {
    let score = 0;
    let hits = 0;
    for (const w of words)
      for (const k of set)
        if (near(w, k)) {
          score += Math.log(1 + entries.length / (rarity.get(k) ?? 1)) / Math.sqrt(1 + set.size / 12);
          hits++;
          break;
        }
    if (score > (best?.score ?? 0.9)) best = { entry, score, hits };
  }
  return best && { ...best.entry, sure: best.hits === words.length };
}
