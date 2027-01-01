import type { Turn } from "@/lib/chat";
import { gemini, proofread, split } from "@/server/gemini";
import { allowed } from "@/server/limit";

export const maxDuration = 20;

const no = (status: number, why: string) => Response.json({ error: why }, { status });
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  if (!process.env.GEMINI_API_KEY) return no(503, "The AI is not set up here.");
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return no(403, "Ask from the site itself.");

  const raw = await req.text();
  if (raw.length > 6000) return no(413, "Too long.");
  let question = "";
  let history: Turn[] = [];
  try {
    const body = JSON.parse(raw);
    question = text(body?.question, 200);
    history = (Array.isArray(body?.history) ? body.history : [])
      .slice(-3)
      .map((t: Partial<Turn> | null) => ({ q: text(t?.q, 200), a: text(t?.a, 600) }))
      .filter((t: Turn) => t.q && t.a);
  } catch {
    return no(400, "That was not JSON.");
  }
  if (!question) return no(400, "Ask something.");

  const address = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!(await allowed(address))) return no(429, "Too many questions.");

  const pieces = proofread(split(gemini(question, history, AbortSignal.any([req.signal, AbortSignal.timeout(18000)]))));
  try {
    // Wait for the first piece, so a failure can still be a proper error.
    const first = await pieces.next();
    if (first.done) return no(502, "The AI had nothing to say.");
    const encoder = new TextEncoder();
    const line = (piece: unknown) => encoder.encode(JSON.stringify(piece) + "\n");
    const stream = new ReadableStream<Uint8Array>({
      start: (c) => c.enqueue(line(first.value)),
      async pull(c) {
        try {
          const next = await pieces.next();
          if (next.done) c.close();
          else c.enqueue(line(next.value));
        } catch (e) {
          console.error("Sneh-AI stopped halfway:", e);
          c.close();
        }
      },
      cancel: () => void pieces.return(undefined),
    });
    return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
  } catch (e) {
    console.error("Sneh-AI could not answer:", e);
    // The number helps the launch check say what is wrong. It gives nothing away.
    return no(502, `The AI did not answer. ${/^Error: (Gemini said \d+)/.exec(String(e))?.[1] ?? "It took too long"}.`);
  }
}
