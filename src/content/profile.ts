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
  headline: "Hi, I'm Sneha, a software engineer in Pune.",
  /** the landing page. The greeting stays, the second line changes, and `note` lands on the chai glass */
  greeting: "Hi, I'm Sneha.",
  lines: [
    { say: "I write the code.", note: "write it" },
    { say: "Then I try to break it.", note: "break it" },
    { say: "Then I fix it properly.", note: "fix it" },
    { say: "Then there's chai.", note: "chai o'clock" },
  ],
  intro:
    "I'm a software engineer in Pune, and I like building the whole thing, from the database to the last button. On this desk, I'm two centimetres tall.",
} as const;

export type Project = {
  id: string;
  name: string;
  live: string;
  code?: string;
  /** a few words for the list */
  tagline: string;
  summary: string;
  stack: string[];
};

export const projects: Project[] = [
  {
    id: "life-os",
    name: "LIFE OS",
    tagline: "One place for everything you'd forget",
    live: "https://lifegrid-os.vercel.app",
    summary:
      "One almirah for the things people scatter across chats, notes and diaries. You write in English or Hinglish, it puts each thing on the right shelf, and you ask for it later. Passwords are encrypted on your device before they are saved.",
    stack: ["Supabase", "Gemini", "Upstash", "Vercel"],
  },
  {
    id: "promptproof",
    name: "PromptProof",
    tagline: "Catches chatbots that make things up",
    live: "https://promptproof.vercel.app",
    summary:
      "Checks whether an AI chatbot is telling the truth. It asks questions with known answers, trick questions included, and scores every reply.",
    stack: ["Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "pgvector"],
  },
  {
    id: "wasruk",
    name: "WASRUK",
    tagline: "Makes sorting rubbish a game",
    live: "https://wasruk-nu.vercel.app/",
    code: "https://github.com/sneha097/Wasruk",
    summary:
      "Makes waste segregation a game, with WCoins, dashboards and impact tracking.",
    stack: ["React", "Node.js", "MongoDB", "AWS"],
  },
  {
    id: "diva",
    name: "Diva",
    tagline: "A supportive space for women",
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
    page: ["AUG", "2025", "Infosys"],
    what: "Backend services and data workflows in Java, SQL and Python. Full-stack features in React and Spring Boot, contributing to 35+ REST endpoints.",
  },
  {
    title: "Backend Developer Intern",
    place: "Lenstrack, Noida",
    when: "July to August 2025",
    page: ["JUL", "2025", "Lenstrack"],
    what: "Services in Node.js, Express and MongoDB, with login and role-based access. Worked with the frontend team to connect 15+ APIs.",
  },
] as const;

/** Oldest first, because she climbs them like stairs. */
export const studies = [
  { title: "Class 10, CBSE", place: "OPS International School", when: "2018 to 2019", score: "87%", spine: "CLASS 10" },
  { title: "Class 12, CBSE", place: "HSS Public School, PCM with Computer Science", when: "2020 to 2021", score: "86%", spine: "CLASS 12" },
  { title: "B.Tech, Computer Science", place: "KIET Group of Institutions, AKTU", when: "2021 to 2025", score: "CGPA 8.3", spine: "B.TECH, CSE" },
] as const;

export const certificates = ["AWS Cloud Practitioner", "Java Full Stack, Wipro"] as const;
