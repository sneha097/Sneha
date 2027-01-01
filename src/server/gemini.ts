import { readActions, type Action } from "@/lib/actions";
import type { Turn } from "@/lib/chat";
import { links } from "@/content/profile";
import { brief } from "./brief";

/** Asks Gemini and yields its words as they arrive. The key never leaves the server. */
export async function* gemini(question: string, history: Turn[], signal: AbortSignal): AsyncGenerator<string> {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const say = (role: "user" | "model", text: string) => ({ role, parts: [{ text }] });
  const ask = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: brief() }] },
      contents: [...history.flatMap((t) => [say("user", t.q), say("model", t.a)]), say("user", question)],
      generationConfig: { maxOutputTokens: 800 },
    }),
    signal,
  });
  let res = await ask();
  // Gemini is sometimes too busy for a moment. Nothing has been shown yet, so try again quietly.
  for (const pause of [500, 1500]) {
    if (![429, 500, 502, 503, 504].includes(res.status)) break;
    await res.body?.cancel();
    await new Promise((done) => setTimeout(done, pause));
    signal.throwIfAborted();
    res = await ask();
  }
  if (!res.ok || !res.body) throw new Error(`Gemini said ${res.status}: ${(await res.text()).slice(0, 300)}`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { value, done } = await reader.read();
    rest += done ? "\n" : value;
    const lines = rest.split(/\r?\n/);
    rest = lines.pop()!;
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const parts = JSON.parse(line.slice(5)).candidates?.[0]?.content?.parts ?? [];
      for (const p of parts) if (p.text && !p.thought) yield p.text;
    }
    if (done) return;
  }
}

export type Piece = { do: Action[] } | { say: string };

const order = /^[\s*`]*do:/i;
/** could these letters still turn into "do:"? */
const maybe = (s: string) => "do:".startsWith(s.replace(/[\s*`]/g, "").toLowerCase());

/**
 * Splits the "do:" lines from the answer, without waiting for the whole answer.
 * The model is told to put them first but sometimes puts them last, so every
 * line is checked. Visitors must never see one.
 */
export async function* split(words: AsyncIterable<string>): AsyncGenerator<Piece> {
  let line = "";
  let spoke = false;
  let open = false; // this line has been recognised as words, and is passing through
  for await (const w of words) {
    for (const bit of w.split(/(?<=\n)/)) {
      line += bit;
      const ended = line.endsWith("\n");
      if (!open && order.test(line)) {
        if (!ended) continue;
        yield { do: readActions(line.replace(order, "").replace(/[*`]/g, "")) };
        line = "";
        continue;
      }
      if (!open && !ended && maybe(line)) continue;
      if (line.trim() || spoke) {
        spoke = true;
        yield { say: line };
      }
      line = "";
      open = !ended;
    }
  }
  if (line.trim()) yield !open && order.test(line) ? { do: readActions(line.replace(order, "").replace(/[*`]/g, "")) } : { say: line };
}

const address = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

/**
 * Models sometimes misspell an address, and one wrong letter loses a job offer.
 * Whatever address the model writes, visitors see the real one. Words are held
 * back until they are complete, so an address can't slip through in two halves.
 */
export async function* proofread(pieces: AsyncIterable<Piece>): AsyncGenerator<Piece> {
  let held = "";
  for await (const p of pieces) {
    if ("do" in p) {
      yield p;
      continue;
    }
    held += p.say;
    const end = held.search(/\S*$/);
    if (end > 0) yield { say: held.slice(0, end).replace(address, links.email) };
    held = held.slice(end);
  }
  if (held) yield { say: held.replace(address, links.email) };
}
