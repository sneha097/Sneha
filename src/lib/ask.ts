import { certificates, experience, jobs, links, profile, projects, studies, wins } from "@/content/profile";
import { stories } from "@/content/work";
import { more, ROW, rows, skills } from "@/content/skills";
import { chapters, CONTACT, HELLO, KEYS, PROJECTS, STUDY, WORK } from "@/content/chapters";

/** `list` is shown as neat rows under the answer */
export type Reply = { text: string; list?: { title: string; note?: string }[]; chapter?: number; skill?: number; link?: { label: string; href: string } };
type Entry = Reply & { words: string };

/**
 * The quick half of Sneh-AI. It answers from Sneha's own facts, in the browser,
 * for free. Questions it is not sure about go to a language model.
 */
const entries: Entry[] = [
  ...projects.map((p) => ({
    words: `${p.name} ${p.id} ${p.stack.join(" ")} ${p.summary} project app`,
    text: `${p.name}: ${p.summary}`,
    list: p.facts.slice(0, 3).map((title) => ({ title })),
    link: p.live ? { label: `Open ${p.name}`, href: p.live } : { label: "See the code", href: p.code },
    chapter: chapters.findIndex((c) => c.id === p.id),
  })),
  {
    words: "project projects build built made make portfolio products apps best",
    text: "Four things, newest first.",
    list: projects.map((p) => ({ title: p.name, note: p.tagline })),
    chapter: PROJECTS,
  },
  {
    words: "job work works working company infosys experience role current office profession",
    text: `She is a ${jobs[0].title} at ${jobs[0].place}.`,
    list: jobs.map((j) => ({ title: `${j.title}, ${j.place}`, note: j.when })),
    chapter: WORK,
  },
  { words: "years year much long experience total many", text: `${experience()} full-time at ${jobs[0].place}, since August 2025, after an internship at ${jobs[1].place}.`, chapter: WORK },
  {
    words: "hardest hard toughest difficult biggest technical problem problems challenge challenges solved solve mistake bug learned learnt",
    text: "Three things that went wrong, and what she did.",
    list: stories.map((s) => ({ title: s.lesson.title, note: `${s.name}. ${s.lesson.text.split(". ").slice(0, 2).join(". ")}.`.replace("..", ".") })),
    link: { label: "Read the whole story", href: "/work/life-os" },
  },
  ...(profile.openTo ? [{ words: "open remote available availability looking notice relocate roles role hybrid", text: profile.openTo, chapter: CONTACT, link: { label: "Write to her", href: `mailto:${links.email}` } }] : []),
  {
    words: "test testing tester qa sdet automation automate automated manual quality regression bug bugs defects selenium api",
    text: "It is her day job at Infosys, and the idea behind PromptProof.",
    list: jobs[0].did.map((title) => ({ title })),
    chapter: WORK,
  },
  ...more.slice(0, 6).map((name) => ({ words: name, text: `Yes, ${name} is one of the tools on her résumé.`, link: { label: "Open the résumé", href: links.resume } })),
  { words: "intern internship lenstrack noida", text: `${jobs[1].title} at ${jobs[1].place}. ${jobs[1].did.join(". ")}.`, chapter: WORK },
  { words: "college degree study studied education kiet btech graduate cgpa school marks qualification", text: "B.Tech in Computer Science, finished in 2025.", list: [...studies].reverse().map((e) => ({ title: `${e.title}, ${e.score}`, note: `${e.place}, ${e.when}` })), chapter: STUDY },
  { words: "certificate certificates certified certification aws wipro course courses", text: "Three, all for finished courses.", list: certificates.map((c) => ({ title: c.name, note: c.when })), link: { label: "See them on one page", href: "/plain" } },
  { words: "hackathon hackathons award awards win wins won achievement achievements prize rank contest", text: "A few she is proud of.", list: wins.map((title) => ({ title })), chapter: STUDY },
  {
    words: "skill skills stack tech technology technologies language languages tools",
    text: "Watch her run. Every key says where she used it.",
    list: rows.map((r, i) => ({ title: r.name, note: skills.slice(i * ROW, (i + 1) * ROW).map((k) => k.name).join(", ") })),
    chapter: KEYS,
  },
  { words: "contact email hire hiring reach talk mail interview call connect linkedin", text: `Write to her at ${links.email}. She likes hearing from people building things.`, chapter: CONTACT, link: { label: "Write to her", href: `mailto:${links.email}` } },
  { words: "resume cv pdf download", text: "Here you go.", link: { label: "Open the résumé", href: links.resume } },
  { words: "who sneha about herself introduce hello hi hey", text: "Sneha is a software engineer in Pune. By day she automates tests at Infosys. After that she builds whole products of her own, from the database to the last button.", chapter: HELLO },
  { words: "password passwords safe secure security encrypt encrypted keep locker life os", text: "Passwords are scrambled on your own phone before they are saved, with a key made from your passphrase. The server only ever holds the scrambled version, and no AI sees them.", chapter: chapters.findIndex((c) => c.id === "life-os"), link: { label: "Open LIFE OS", href: projects[0].live! } },
  { words: "chai tea coffee", text: "Chai. The glass on this desk is not decoration, it is equipment." },
  { words: "live lives location city pune based remote", text: "She is based in Pune, India." },
  ...skills.map((s, i) => ({
    words: s.name,
    text: /^(\d|two)/.test(s.usedIn) ? `${s.name}: ${s.usedIn}.` : `${s.name}: she has used it in ${s.usedIn}.`.replace("in my", "in her").replace("the desk you're looking at", "this desk"),
    chapter: KEYS,
    skill: i,
  })),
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
  // Half understood is not understood. Better to say so than to answer something else.
  if (best && (words.length > 2 ? best.hits <= words.length / 2 : best.hits < 1)) return null;
  return best && { ...best.entry, sure: best.hits === words.length };
}
