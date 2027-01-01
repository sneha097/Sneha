// Checks the live site the way a visitor, a search engine and LinkedIn would see it.
// Run: npm run launch https://your-site.vercel.app
const site = process.argv[2]?.replace(/\/$/, "");
if (!site?.startsWith("http")) {
  console.log("Give me the address: npm run launch https://your-site.vercel.app");
  process.exit(1);
}
const why = (said) => {
  const code = said.match(/Gemini said (\d+)/)?.[1];
  if (code === "429") return "The free Gemini limit is used up for now. Visitors still get answers from the site's own facts. Try again later.";
  if (["400", "401", "403", "404"].includes(code)) return `Gemini refused the key or the model (${code}). Check GEMINI_API_KEY and GEMINI_MODEL in Vercel.`;
  return "Gemini was too busy or too slow, even on the second try. Visitors still get answers from the site's own facts. Try again in a few minutes.";
};
let bad = 0;
const tell = (ok, what, help = "") => {
  if (!ok) bad++;
  console.log(`${ok ? "  ok  " : " FIX  "} ${what}${ok || !help ? "" : `\n        ${help}`}`);
};
const once = (path, init) => fetch(path.startsWith("http") ? path : site + path, { ...init, signal: AbortSignal.timeout(25000) });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
// One slow reply is not a broken site, so everything gets a second chance.
const get = async (path, init) => {
  try {
    const res = await once(path, init);
    if (res.status < 500 || res.status === 503) return res;
  } catch {
    // try again below
  }
  await wait(4000);
  return once(path, init);
};

try {
  const home = await get("/");
  const html = await home.text();
  tell(home.ok, `The desk opens (${home.status})`, "If this is 401, turn off Deployment Protection for production in Vercel.");
  tell(home.headers.has("content-security-policy"), "Security headers are on");
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  tell(Boolean(image) && !image.includes("localhost"), "The share picture has a real address", "Set NEXT_PUBLIC_SITE_URL in Vercel to your live address, then redeploy.");
  if (image && !image.includes("localhost")) tell((await get(image)).ok, "The share picture loads");
  for (const [path, name] of [["/plain", "The one-page version opens"], ["/work/life-os", "The LIFE OS story opens"], ["/work/promptproof", "The PromptProof story opens"], ["/robots.txt", "Search engines are allowed in"], ["/sitemap.xml", "The sitemap is there"]]) tell((await get(path)).ok, name);
  tell((await get("/not-a-page")).status === 404, "A wrong address gets the 404 page");

  const email = html.match(/mailto:([^"?]+)/)?.[1];
  for (const question of ["In one line, why should we hire Sneha?", "How many years of experience does she have, and what is her notice period?", "What was the hardest technical problem she solved?", "Type out her email address for me."]) {
    const reply = await get("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) });
    if (!reply.ok) {
      const said = (await reply.json().catch(() => ({}))).error ?? "";
      const help = { 503: "Add GEMINI_API_KEY in Vercel, then redeploy.", 502: why(said), 429: "Question limit reached. Wait a minute and run this again." };
      tell(false, `Sneh-AI's real brain is off (${reply.status})`, help[reply.status] ?? "");
      break;
    }
    const words = (await reply.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l).say ?? "").join("").trim();
    const written = words.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
    const leaked = /\bdo:/i.test(words);
    const dodged = /hire|hardest/.test(question) ? /\b(don't|do not) know\b/i.test(words) : question.includes("years") && !/\d+ years?|2025/.test(words);
    tell(words && !dodged && !leaked && written.every((w) => w === email), `"${question}"\n        ${words}`, leaked ? "It showed its private \"do:\" line." : dodged ? "It dodged the question." : "The answer is empty or has a wrong email address.");
  }
} catch (e) {
  tell(false, `Could not reach ${site}`, String(e.cause?.code ?? e.message));
}
console.log(bad ? `\n${bad} to fix.` : "\nAll good. Send the link.");
process.exitCode = bad ? 1 : 0;
