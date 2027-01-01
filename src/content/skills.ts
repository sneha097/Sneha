export type Skill = { name: string; usedIn: string };

/**
 * In running order. Tiny Sneha runs along these keys, five to a row:
 * frontend, backend, data and APIs, then cloud and tools.
 */
export const skills: Skill[] = [
  { name: "React", usedIn: "LIFE OS, PromptProof, WASRUK and Infosys" },
  { name: "Next.js", usedIn: "LIFE OS and this website" },
  { name: "TypeScript", usedIn: "LIFE OS, PromptProof and this website" },
  { name: "Three.js", usedIn: "the desk you're looking at" },
  { name: "Tailwind", usedIn: "LIFE OS and PromptProof" },

  { name: "Java", usedIn: "PromptProof and Infosys" },
  { name: "Spring Boot", usedIn: "PromptProof and Infosys" },
  { name: "Node.js", usedIn: "LIFE OS and Lenstrack" },
  { name: "Express", usedIn: "Lenstrack" },
  { name: "Python", usedIn: "Infosys" },

  { name: "REST APIs", usedIn: "Infosys (35+) and Lenstrack (15+)" },
  { name: "PostgreSQL", usedIn: "LIFE OS and PromptProof" },
  { name: "pgvector", usedIn: "LIFE OS and PromptProof" },
  { name: "MongoDB", usedIn: "Lenstrack" },
  { name: "SQL", usedIn: "Infosys" },

  { name: "AWS", usedIn: "my Cloud Practitioner certification" },
  { name: "Docker", usedIn: "PromptProof" },
  { name: "GitHub Actions", usedIn: "PromptProof" },
  { name: "Selenium", usedIn: "Infosys" },
  { name: "Git", usedIn: "everything, always" },
];

export const ROW = 5;
export const rows = [
  { name: "Frontend", line: "What you see" },
  { name: "Backend", line: "What makes it work" },
  { name: "Data and APIs", line: "Where it's kept" },
  { name: "Cloud and tools", line: "How it ships" },
] as const;
