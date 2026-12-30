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
  /** what search engines and screen readers get */
  headline: "I'm Sneha. I turn everyday headaches into software.",
  /** what the landing page says, one after another. `note` is stuck on the chai glass */
  headaches: [
    { ask: "Lost the wifi password again?", note: "wifi password??" },
    { ask: "Forgot where you parked?", note: "parked at... B2? B3?" },
    { ask: "Rahul still owes you 500?", note: "Rahul ko 500 diye" },
    { ask: "Is that chatbot making things up?", note: "ask the bot. then check." },
  ],
  answer: "I built something for that.",
  intro:
    "I'm Sneha, a software engineer in Pune. I notice small, annoying problems and build the whole fix, from the database to the last button.",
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
    stack: ["Supabase", "Gemini", "Upstash", "Vercel"],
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
