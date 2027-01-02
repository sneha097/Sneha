/**
 * The walk, in order. `length` is how much scrolling a chapter lasts, in screen
 * heights. `stop` is the best spot to land on when somebody jumps straight here.
 */
export const chapters = [
  { id: "hello", title: "Home", length: 1.2, stop: 0 },
  { id: "skills", title: "Skills", length: 5.4, stop: 0.01 },
  { id: "experience", title: "Experience", length: 2, stop: 0.45 },
  { id: "education", title: "Education", length: 2.2, stop: 0.9 },
  { id: "projects", title: "Projects", length: 1.4, stop: 0.6 },
  { id: "life-os", title: "LIFE OS", length: 7, stop: 0.1 },
  { id: "promptproof", title: "PromptProof", length: 1.6, stop: 0.6 },
  { id: "wasruk", title: "WASRUK", length: 1.5, stop: 0.8 },
  { id: "diva", title: "Diva", length: 1.5, stop: 0.85 },
  { id: "contact", title: "Contact", length: 2.2, stop: 0.54 },
] as const;

export const [HELLO, KEYS, WORK, STUDY, PROJECTS, LIFE, PROOF, WASTE, DIVA, CONTACT] = chapters.map((_, i) => i);

/** What the menu shows. The four projects live under Projects. */
export const menu = [KEYS, WORK, STUDY, PROJECTS, CONTACT];
export const isProject = (chapter: number) => chapter >= LIFE && chapter <= DIVA;

/** Which job or which class is being shown right now. */
export function partOf(chapter: number, local: number) {
  if (chapter === WORK) return local < 0.68 ? 0 : 1;
  if (chapter === STUDY) return local < 0.54 ? 0 : local < 0.74 ? 1 : 2;
  return 0;
}
