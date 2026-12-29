export type Skill = { name: string; usedIn: string };

/**
 * In running order. Tiny Sneha runs along these keys, five to a row:
 * frontend, backend, data and APIs, then cloud and tools.
 */
export const skills: Skill[] = [
  { name: "React", usedIn: "PromptProof, WASRUK, Diva and Infosys" },
  { name: "Next.js", usedIn: "this website" },
  { name: "TypeScript", usedIn: "PromptProof and this website" },
  { name: "Three.js", usedIn: "the desk you're looking at" },
  { name: "Tailwind", usedIn: "Diva" },

  { name: "Java", usedIn: "PromptProof and Infosys" },
  { name: "Spring Boot", usedIn: "PromptProof and Infosys" },
  { name: "Node.js", usedIn: "WASRUK, Diva and Lenstrack" },
  { name: "Express", usedIn: "Lenstrack" },
  { name: "Python", usedIn: "Infosys" },

  { name: "REST APIs", usedIn: "Infosys (35+) and Lenstrack (15+)" },
  { name: "PostgreSQL", usedIn: "PromptProof" },
  { name: "pgvector", usedIn: "PromptProof" },
  { name: "MongoDB", usedIn: "WASRUK, Diva and Lenstrack" },
  { name: "SQL", usedIn: "Infosys" },

  { name: "AWS", usedIn: "WASRUK, and I'm a certified Cloud Practitioner" },
  { name: "Docker", usedIn: "my toolkit" },
  { name: "GitHub Actions", usedIn: "PromptProof" },
  { name: "Selenium", usedIn: "Infosys" },
  { name: "Git", usedIn: "everything, always" },
];

export const ROW = 5;
