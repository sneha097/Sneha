import { readActions, type Action } from "@/lib/actions";
import type { Turn } from "@/lib/chat";
import { links } from "@/content/profile";
import { brief } from "./brief";

/** Asks Gemini and yields its words as they arrive. The key never leaves the server. */
export async function* gemini(question: string, history: Turn[], signal: AbortSignal): AsyncGenerator<string> {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const say = (role: "user" | "model", text: string) => ({ role, parts: [{ text }] });
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: brief }] },
      contents: [...history.flatMap((t) => [say("user", t.q), say("model", t.a)]), say("user", question)],
      generationConfig: { maxOutputTokens: 800 },
    }),
    signal,
  });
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

/** Splits the "do:" line from the answer, without waiting for the whole answer. */
export async function* split(words: AsyncIterable<string>): AsyncGenerator<Piece> {
  let head: string | null = "";
  for await (const w of words) {
    if (head === null) {
      yield { say: w };
      continue;
    }
    head = (head + w).trimStart();
    const start = head.slice(0, 3).toLowerCase();
    if (!"do:".startsWith(start)) {
      yield { say: head };
      head = null;
    } else if (start === "do:" && head.includes("\n")) {
      const end = head.indexOf("\n");
      yield { do: readActions(head.slice(3, end)) };
      const after = head.slice(end + 1).trimStart();
      if (after) yield { say: after };
      head = null;
    }
  }
  if (head) yield head.toLowerCase().startsWith("do:") ? { do: readActions(head.slice(3)) } : { say: head };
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
