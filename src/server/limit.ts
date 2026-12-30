import { createHash } from "node:crypto";

type Rule = { key: string; max: number; seconds: number };
const memory = new Map<string, { count: number; ends: number }>();

function countHere({ key, seconds }: Rule) {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.ends < now) memory.delete(k);
  const slot = memory.get(key);
  if (!slot || slot.ends < now) {
    memory.set(key, { count: 1, ends: now + seconds * 1000 });
    return 1;
  }
  return ++slot.count;
}

/** Counts in Upstash Redis when it is set up, so every server shares one number. */
async function count(rules: Rule[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
        body: JSON.stringify(rules.flatMap((r) => [["INCR", r.key], ["EXPIRE", r.key, r.seconds]])),
        signal: AbortSignal.timeout(1500),
      });
      const out = (await res.json()) as { result: number }[];
      const counts = rules.map((_, i) => out[i * 2]?.result);
      if (res.ok && counts.every((c) => typeof c === "number")) return counts;
    } catch {
      // Redis is having a bad moment. Count here instead of letting everyone in.
    }
  }
  return rules.map(countHere);
}

/** 8 questions a minute and 40 a day each, and 400 a day for everyone together. */
export async function allowed(address: string) {
  const who = createHash("sha256").update(address).digest("hex").slice(0, 16);
  const now = Math.floor(Date.now() / 1000);
  const day = Math.floor(now / 86400);
  const rules: Rule[] = [
    { key: `ask:${who}:${Math.floor(now / 60)}`, max: 8, seconds: 60 },
    { key: `ask:${who}:d${day}`, max: 40, seconds: 86400 },
  ];
  const own = await count(rules);
  if (own.some((c, i) => c > rules[i].max)) return false;
  // Only counted once the visitor is inside their own limit, so one person can't use up the day.
  const [everyone] = await count([{ key: `ask:all:d${day}`, max: 400, seconds: 86400 }]);
  return everyone <= 400;
}
