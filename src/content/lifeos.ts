/** What each stop inside the almirah says. Every claim can be checked in LIFE OS's own README. */
export const stations = [
  { name: "Read", word: "It reads", line: "Rules I wrote go first. Gemini only helps when they can't, and anything it invents is thrown away." },
  { name: "Sort", word: "It sorts", line: "Money, bills, shelf, diary or locker. You never pick a folder." },
  { name: "Lock", word: "It locks", line: "Secrets are scrambled on your own device. The server never sees the password, and neither does the AI." },
  { name: "Keep", word: "It keeps", line: "Everything lives in Postgres, where each drawer opens only for its owner." },
  { name: "Find", word: "It finds", line: "Ask in your own words. It searches by word and by meaning, then answers from your notes alone." },
] as const;

export const firstNote = "Parked at B2 pillar 14";
export const examples = [
  "Parked at B2 pillar 14",
  "wifi password is mango-42",
  "Dinner 2400 with Rahul and Priya",
  "Mummy ko 1000 dene hain",
  "Rent 12000 due on 1st every month",
  "My OTP is 482913",
] as const;
