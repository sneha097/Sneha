/** Facts about Sneha. Every page, the 3D world and Sneh-AI all read from here. */
export const links = {
  resume:
    "https://drive.google.com/file/d/1fgJsWTJXQWNUg9ZSA00cuSCIl0VkcV_6/view?usp=sharing",
  email: "snehasinghaug09@gmail.com",
  github: "https://github.com/sneha097",
  linkedin: "https://www.linkedin.com/in/sneha-singh-b9b52723b/",
  leetcode: "https://leetcode.com/u/Sneha__9/",
} as const;

export const profile = {
  name: "Sneha Singh",
  role: "System Engineer at Infosys, Pune",
  headline: "I'm Sneha. I build AI products for everyday people.",
  intro: "System Engineer at Infosys, Pune. On this desk, I'm two centimetres tall.",
} as const;

export type Project = {
  id: string;
  name: string;
  live: string;
  code?: string;
  summary: string;
  stack: string[];
};

export const projects: Project[] = [
  {
    id: "life-os",
    name: "LIFE OS",
    live: "https://lifegrid-os.vercel.app",
    summary:
      "One almirah for the things people scatter across chats, notes and diaries. You write in English or Hinglish, it puts each thing on the right shelf, and you ask for it later. Passwords are encrypted on your device before they are saved.",
    stack: ["AI", "Vercel"],
  },
  {
    id: "promptproof",
    name: "PromptProof",
    live: "https://promptproof.vercel.app",
    summary:
      "Checks whether an AI chatbot is telling the truth. It asks questions with known answers, trick questions included, and scores every reply.",
    stack: ["Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "pgvector"],
  },
  {
    id: "wasruk",
    name: "WASRUK",
    live: "https://wasruk-nu.vercel.app/",
    code: "https://github.com/sneha097/Wasruk",
    summary:
      "Makes waste segregation a game, with WCoins, dashboards and impact tracking.",
    stack: ["React", "Node.js", "MongoDB", "AWS"],
  },
  {
    id: "diva",
    name: "Diva",
    live: "https://sneha097.github.io/SHE/",
    code: "https://github.com/sneha097/SHE",
    summary:
      "A supportive space for women: wellness tracking, community, health resources and emergency help.",
    stack: ["React", "Node.js", "MongoDB", "Tailwind"],
  },
];

export const jobs = [
  {
    title: "System Engineer",
    place: "Infosys, Pune",
    when: "August 2025 to now",
    what: "Backend services and data workflows in Java, SQL and Python. Full-stack features in React and Spring Boot, contributing to 35+ REST endpoints.",
  },
  {
    title: "Backend Developer Intern",
    place: "Lenstrack, Noida",
    when: "July to August 2025",
    what: "Backend services in Node.js, Express and MongoDB, with authentication and role-based access. Worked with the frontend team to connect 15+ APIs.",
  },
  {
    title: "B.Tech, Computer Science",
    place: "KIET Group of Institutions",
    when: "2021 to 2025",
    what: "CGPA 8.3.",
  },
] as const;

export const certificates = ["AWS Cloud Practitioner", "Java Full Stack, Wipro"] as const;
