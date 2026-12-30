/** A pocket-sized version of how LIFE OS sorts a note. Runs in the browser, saves nothing. */
export const shelves = ["shelf", "money", "bills", "diary", "locker"] as const;
export type Shelf = (typeof shelves)[number];

const rules: [Shelf, RegExp][] = [
  ["locker", /password|passcode|\bpin\b|\botp\b|aadhaar|\bpan\b/i],
  ["money", /\bdiye\b|\bdiya\b|\bliye\b|\blent\b|\bowes?\b|udha+r|borrow|\bpaid\b/i],
  ["bills", /\bbill\b|\brent\b|\bdue\b|\bemi\b|recharge|\bfees?\b/i],
  ["diary", /\bfeel|\bmood\b|dear diary|\btoday i\b|\baaj\b/i],
];
export const sortNote = (text: string): Shelf => rules.find(([, r]) => r.test(text))?.[0] ?? "shelf";

export type Tile = { word: string; tag: string };

/** Split a note into words and say what each one means. */
export function readNote(text: string): Tile[] {
  const words = text.trim().split(/\s+/).slice(0, 6);
  return words.map((word, i) => {
    const next = words[i + 1]?.toLowerCase();
    let tag = "";
    if (/^(rs\.?|₹)?\d[\d,.]*$/i.test(word)) tag = "amount";
    else if (/@|\d.*[a-z]|[a-z].*\d/i.test(word) && word.length > 3) tag = "detail";
    else if (/^(ko|se|ne|ka|ki|to|at|is|the|a|in)$/i.test(word)) tag = "";
    else if (next && /^(ko|se|ne)$/.test(next)) tag = "person";
    else if (/^(diye|diya|lent|paid|gave)$/i.test(word)) tag = "you gave";
    else if (/^(liye|borrowed|owe)$/i.test(word)) tag = "you owe";
    else if (/^(parked|kept|rakha)$/i.test(word)) tag = "a place";
    else if (/password|passcode|pin|otp/i.test(word)) tag = "secret";
    else if (/bill|rent|due|emi|recharge|fees?/i.test(word)) tag = "a bill";
    return { word, tag };
  });
}

/** How you might ask for it later. */
export function questionFor(text: string, shelf: Shelf) {
  const person = readNote(text).find((t) => t.tag === "person")?.word;
  if (shelf === "money") return person ? `${person} ko kitne diye?` : "Who owes me?";
  if (shelf === "locker") return "What was that password?";
  if (shelf === "bills") return "What's due this month?";
  if (shelf === "diary") return "How was that day?";
  return /park/i.test(text) ? "Where did I park?" : "Where did I note that?";
}

export function answerFor(text: string, shelf: Shelf) {
  const amount = readNote(text).find((t) => t.tag === "amount")?.word.replace(/^(rs\.?|₹)/i, "");
  return shelf === "money" && amount ? `₹${amount}` : text;
}
