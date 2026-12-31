/** PromptProof runs on free servers that fall asleep. These addresses are fixed: visitors can't choose them. */
const sleepers = ["https://promptproof-api.onrender.com/actuator/health", "https://promptproof-hr-assist.onrender.com/actuator/health"];
let last = 0;

export const maxDuration = 10;

/** Called when somebody reaches the projects, so the servers are up by the time they click. */
export async function POST() {
  if (Date.now() - last > 5 * 60_000) {
    last = Date.now();
    // Asking is enough to wake them. There's no need to wait for the whole yawn.
    await Promise.allSettled(sleepers.map((url) => fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" })));
  }
  return new Response(null, { status: 204 });
}
