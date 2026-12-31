/** A pocket-sized version of how LIFE OS sorts a note. Runs in the browser, saves nothing. */
export const shelves = ["shelf", "money", "bills", "diary", "locker"] as const;
export type Shelf = (typeof shelves)[number];

const rules: [Shelf, RegExp][] = [
  ["locker", /password|passcode|\bpin\b|aadhaar|\bpan\b/i],
  ["money", /\bdiye\b|\bdiya\b|\bdene\b|\bliye\b|\blent\b|\bowes?\b|udha+r|borrow|\bpaid\b|\d.*\bwith\s+\w/i],
  ["bills", /\bbill\b|\brent\b|\bdue\b|\bemi\b|recharge|\bfees?\b|expires?/i],
  ["diary", /\bfeel|\bmood\b|dear diary|\btoday i\b|\baaj\b/i],
];
export const sortNote = (text: string): Shelf => rules.find(([, r]) => r.test(text))?.[0] ?? "shelf";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Where a note goes, and what LIFE OS does about it. */
export function outcome(text: string): { shelf: Shelf | null; what: string } {
  if (/\botp\b|\b(?:\d[ -]?){14,16}\b/i.test(text)) return { shelf: null, what: "Refused. OTPs and card numbers are never kept." };
  const shelf = sortNote(text);
  const tiles = readNote(text);
  const amount = Number(tiles.find((t) => t.tag === "amount")?.word.replace(/[^\d.]/g, "") ?? 0);
  const person = tiles.find((t) => t.tag === "person")?.word;
  if (shelf === "locker") return { shelf, what: "Encrypted on your device before it's saved." };
  if (shelf === "diary") return { shelf, what: "Encrypted too. Only you can open it." };
  if (shelf === "bills")
    return { shelf, what: /every|har\b/i.test(text) ? "Comes back every month, with a reminder on your phone." : /expire/i.test(text) ? "Reminds you a month, a week and a day before." : "Reminds you before it's due." };
  if (shelf === "money") {
    const friends = text.match(/\bwith\s+(.+)$/i)?.[1].split(/\s*(?:,|&|\band\b|\baur\b)\s*/i).filter(Boolean).length ?? 0;
    if (friends && amount) return { shelf, what: `Split ${friends + 1} ways, ${rupees(amount / (friends + 1))} each.` };
    const youOwe = /\bdene\b|\bliye\b|borrow|\bi owe\b/i.test(text);
    if (person && amount) return { shelf, what: youOwe ? `You owe ${person} ${rupees(amount)}.` : `${person} owes you ${rupees(amount)}.` };
    return { shelf, what: "Added to your running balance." };
  }
  return { shelf, what: `Later, ask "${questionFor(text, shelf)}"` };
}

export type Tile = { word: string; tag: string };

/** Split a note into words and say what each one means. */
export function readNote(text: string): Tile[] {
  const words = text.trim().split(/\s+/).slice(0, 7);
  return words.map((word, i) => {
    const next = words[i + 1]?.toLowerCase();
    const before = words[i - 1]?.toLowerCase();
    let tag = "";
    const month = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i;
    if (/^\d{1,2}(st|nd|rd|th)$/i.test(word) || (/^\d+$/.test(word) && (month.test(next ?? "") || month.test(before ?? "")))) tag = "date";
    else if (/^(rs\.?|₹)?\d[\d,.]*$/i.test(word)) tag = /^(rs|₹)/i.test(word) || Number(word.replace(/\D/g, "")) >= 50 ? "amount" : "";
    else if (/@|\d.*[a-z]|[a-z].*\d/i.test(word) && word.length > 3) tag = "detail";
    else if (/^(ko|se|ne|ka|ki|to|at|is|the|a|in|on|and|aur|with|my|hain|hai)$/i.test(word)) tag = "";
    else if ((next && /^(ko|se|ne)$/.test(next)) || (before && /^(lent|with|and|aur|owe|paid)$/.test(before) && /^[a-z]+$/i.test(word))) tag = "person";
    else if (/^(diye|diya|lent|paid|gave)$/i.test(word)) tag = "you gave";
    else if (/^(liye|dene|borrowed|owe)$/i.test(word)) tag = "you owe";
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
