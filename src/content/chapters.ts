/** The walk. `length` is how much scrolling a chapter lasts, in screen heights. */
export const chapters = [
  { id: "hello", title: "Hello", length: 1.5 },
  { id: "keys", title: "Skills", length: 5 },
  { id: "life-os", title: "LIFE OS", length: 8 },
  { id: "next", title: "Say hi", length: 1 },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];
export const HELLO = 0;
export const KEYS = 1;
export const LIFE = 2;
export const NEXT = 3;
