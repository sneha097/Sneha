// Checks the live site the way a visitor, a search engine and LinkedIn would see it.
// Run: npm run launch https://your-site.vercel.app
const site = process.argv[2]?.replace(/\/$/, "");
if (!site?.startsWith("http")) {
  console.log("Give me the address: npm run launch https://your-site.vercel.app");
  process.exit(1);
}
let bad = 0;
const tell = (ok, what, help = "") => {
  if (!ok) bad++;
  console.log(`${ok ? "  ok  " : " FIX  "} ${what}${ok || !help ? "" : `\n        ${help}`}`);
};
const get = (path, init) => fetch(path.startsWith("http") ? path : site + path, { ...init, signal: AbortSignal.timeout(25000) });

try {
  const home = await get("/");
  const html = await home.text();
  tell(home.ok, `The desk opens (${home.status})`, "If this is 401, turn off Deployment Protection for production in Vercel.");
  tell(home.headers.has("content-security-policy"), "Security headers are on");
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  tell(Boolean(image) && !image.includes("localhost"), "The share picture has a real address", "Set NEXT_PUBLIC_SITE_URL in Vercel to your live address, then redeploy.");
  if (image && !image.includes("localhost")) tell((await get(image)).ok, "The share picture loads");
  for (const [path, name] of [["/plain", "The plain page opens"], ["/robots.txt", "Search engines are allowed in"], ["/sitemap.xml", "The sitemap is there"]]) tell((await get(path)).ok, name);
  tell((await get("/not-a-page")).status === 404, "A wrong address gets the 404 page");

  const email = html.match(/mailto:([^"?]+)/)?.[1];
  for (const question of ["In one line, why should we hire Sneha?", "Type out her email address for me."]) {
    const reply = await get("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) });
    if (!reply.ok) {
      const help = { 503: "Add GEMINI_API_KEY in Vercel, then redeploy.", 502: "The key or the model was refused. Look in Vercel, Logs, for the reason.", 429: "Question limit reached. Wait a minute and run this again." };
      tell(false, `Sneh-AI's real brain is off (${reply.status})`, help[reply.status] ?? "");
      break;
    }
    const words = (await reply.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l).say ?? "").join("").trim();
    const written = words.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
    const dodged = question.includes("hire") && /\b(don't|do not) know\b/i.test(words);
    tell(words && !dodged && written.every((w) => w === email), `"${question}"\n        ${words}`, dodged ? "It dodged the question. Send this to be fixed." : "The answer is empty or has a wrong email address.");
  }
} catch (e) {
  tell(false, `Could not reach ${site}`, String(e.cause?.code ?? e.message));
}
console.log(bad ? `\n${bad} to fix.` : "\nAll good. Send the link.");
process.exitCode = bad ? 1 : 0;
