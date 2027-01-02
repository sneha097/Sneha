export type Skill = { name: string; usedIn: string };

/**
 * In running order. Tiny Sneha runs along these keys, five to a row. Add a row
 * here and the keyboard on the desk grows by itself.
 */
export const skills: Skill[] = [
  { name: "Selenium", usedIn: "120+ UI scenarios at Infosys" },
  { name: "REST Assured", usedIn: "PromptProof and the API suite at Infosys" },
  { name: "TestNG", usedIn: "PromptProof and the API suite at Infosys" },
  { name: "Cucumber", usedIn: "UI scenarios at Infosys" },
  { name: "Playwright", usedIn: "PromptProof" },

  { name: "React", usedIn: "LIFE OS, PromptProof and WASRUK" },
  { name: "Next.js", usedIn: "LIFE OS and this website" },
  { name: "TypeScript", usedIn: "LIFE OS, PromptProof and this website" },
  { name: "Three.js", usedIn: "the desk you're looking at" },
  { name: "Tailwind", usedIn: "LIFE OS and PromptProof" },

  { name: "Java", usedIn: "PromptProof, and the test suites at Infosys" },
  { name: "Spring Boot", usedIn: "PromptProof" },
  { name: "Node.js", usedIn: "my internship at Lenstrack" },
  { name: "Express", usedIn: "my internship at Lenstrack" },
  { name: "REST APIs", usedIn: "10+ built at Lenstrack, 35+ tested at Infosys" },

  { name: "PostgreSQL", usedIn: "LIFE OS and PromptProof" },
  { name: "pgvector", usedIn: "LIFE OS and PromptProof" },
  { name: "Supabase", usedIn: "LIFE OS" },
  { name: "Oracle SQL", usedIn: "defect checks at Infosys" },
  { name: "MongoDB", usedIn: "my internship at Lenstrack" },

  { name: "Docker", usedIn: "PromptProof" },
  { name: "GitHub Actions", usedIn: "PromptProof" },
  { name: "AWS", usedIn: "two courses, with certificates" },
  { name: "Postman", usedIn: "my internship at Lenstrack" },
  { name: "Git", usedIn: "everything, always" },
];

export const ROW = 5;
export const rows = [
  { name: "Testing", line: "How I find what breaks" },
  { name: "Frontend", line: "What you see" },
  { name: "Backend", line: "What makes it work" },
  { name: "Data", line: "Where it's kept" },
  { name: "Cloud and tools", line: "How it ships" },
] as const;

/** On the résumé too, but without a key of their own. */
export const more = ["JavaScript", "Python", "JUnit", "Page Object Model", "BrowserStack", "Maven", "LLM and RAG evaluation", "functional, regression, smoke, UAT and contract testing"] as const;
