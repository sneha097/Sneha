import { type Action, isAction } from "./actions";

export type Turn = { q: string; a: string };
type On = { act: (actions: Action[]) => void; say: (words: string) => void };

/**
 * Asks the server and reads the answer as it is being written. The desk starts
 * moving before the sentence is finished. Resolves to false if nothing came.
 */
export async function chat(question: string, history: Turn[], on: On, signal: AbortSignal): Promise<boolean | "limit"> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question, history }),
    signal,
  });
  if (res.status === 429) return "limit";
  if (!res.ok || !res.body) return false;

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  let spoke = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return spoke;
    rest += value;
    const lines = rest.split("\n");
    rest = lines.pop()!;
    for (const line of lines) {
      if (!line) continue;
      const piece = JSON.parse(line) as { do?: unknown[]; say?: string };
      if (piece.do) on.act(piece.do.filter(isAction));
      if (piece.say) {
        spoke = true;
        on.say(piece.say);
      }
    }
  }
}
