/** Facts about Sneha. Every page, the 3D world and Sneh-AI all read from here. */
export const links = {
  resume:
    "https://drive.google.com/file/d/1xpcVZyyIuHSFKqsuaSAxeQLlLl3Sv-5m/view?usp=sharing",
  email: "snehasinghaug09@gmail.com",
  github: "https://github.com/sneha097",
  linkedin: "https://www.linkedin.com/in/sneha-singh-b9b52723b/",
  /** the code of this website */
  source: "https://github.com/sneha097/Sneha",
} as const;

export const profile = {
  name: "Sneha Singh",
  role: "QA Automation at Infosys, Pune",
  /**
   * The role you want and when you can start, like "Open to full-stack roles, remote or in Pune".
   * Shown on the desk, the one-page version and the contact card, and told to Sneh-AI.
   * Empty means nothing is shown. Remember that your employer can read it too.
   */
  openTo: "",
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
    "By day I automate tests at Infosys, so broken releases don't get out. After that I build whole products: Java and Spring Boot, React and Next.js, Postgres, and AI that gets checked. On this desk, I'm two centimetres tall.",
} as const;

export type Project = {
  id: string;
  name: string;
  /** leave out until the live site is good enough to show */
  live?: string;
  code: string;
  /** a few words for the list */
  tagline: string;
  summary: string;
  stack: string[];
  /** things a visitor can check in the code */
  facts: string[];
  /** said next to the live link */
  tip?: string;
};

export const projects: Project[] = [
  {
    id: "life-os",
    name: "LIFE OS",
    tagline: "Stop texting yourself. Write it once, just ask later",
    live: "https://lifegrid-os.vercel.app",
    code: "https://github.com/sneha097/Life-OS",
    summary:
      "For everyone who keeps a \"notes to self\" chat. Write one line, in English or Hinglish, and it lands on the right shelf. Later, you just ask.",
    stack: ["Next.js", "TypeScript", "Supabase", "Postgres", "pgvector", "Gemini"],
    facts: [
      "My own rules read messages first. On a test set of 108 English and Hinglish lines, they get every one right without AI.",
      "Passwords and diary pages are encrypted on your device with AES-GCM. The server only stores scrambled bytes.",
      "Search matches words and meaning, and only answers from your own notes.",
      "Groups share bills and settle up in a few payments. Every table checks who is allowed to read it.",
      "270 automated tests, including one that checks no user can read another's data.",
    ],
    tip: "No sign-up: press \"Explore with sample data\".",
  },
  {
    id: "promptproof",
    name: "PromptProof",
    tagline: "Catches chatbots that make things up",
    live: "https://promptproof.vercel.app",
    code: "https://github.com/sneha097/PromptProof",
    summary:
      "Checks whether an AI chatbot is telling the truth. It asks questions with known answers, trick ones included, and marks every reply.",
    stack: ["Java 21", "Spring Boot", "React", "TypeScript", "PostgreSQL", "Docker"],
    facts: [
      "Cheap exact checks run first. An AI judge only steps in where the wording can vary.",
      "The judge isn't trusted by default. It had to agree with 20 answers I marked by hand first.",
      "A busy AI provider counts as an error, not a wrong answer, so the scores stay honest.",
      "162 automated tests. A failing build never reaches the live site.",
    ],
    tip: "Its free servers nap. This page has started waking them, so give it a minute.",
  },
  {
    id: "wasruk",
    name: "WASRUK",
    tagline: "Sort your waste, earn something back",
    live: "https://wasruk-nu.vercel.app/",
    code: "https://github.com/sneha097/Wasruk",
    summary: "A website for getting sorted waste picked up and rewarded. A team project with Satyendra Singh.",
    stack: ["React", "React Router", "CSS"],
    facts: [],
  },
  {
    id: "diva",
    name: "Diva",
    tagline: "Workouts in AR and calm in VR, for women",
    code: "https://github.com/sneha097/SHE",
    summary: "A women's wellness idea with AR-guided workouts, VR meditation and period tracking. A 2023 team project with Saumya Sinha.",
    stack: ["HTML", "CSS", "JavaScript", "Unity"],
    facts: [],
  },
];

export const jobs = [
  {
    title: "Systems Engineer, QA Automation",
    place: "Infosys, Pune",
    when: "August 2025 to now",
    since: "2025-08",
    page: ["AUG", "2025", "Infosys"],
    did: [
      "Built an API test suite for 35+ REST endpoints in REST Assured and TestNG, and made it a release gate. Release cycles got 20% shorter",
      "Automated 120+ UI scenarios in Selenium and Cucumber, run in parallel on BrowserStack. Manual regression work fell by 40%",
      "Caught 50+ defects before production in Oracle E-Business Suite, checking screens against the records in Oracle SQL",
    ],
  },
  {
    title: "Backend Development Intern",
    place: "Lenstrack, Noida",
    when: "July to August 2025",
    page: ["JUL", "2025", "Lenstrack"],
    did: [
      "Shipped 10+ REST APIs in Node.js, Express and MongoDB",
      "Secured them with JWT login and role-based access, and checked each one in Postman",
    ],
  },
] as const;

/** "1 year and 5 months", counted from the month she started at Infosys. */
export function experience(today = new Date()) {
  const [year, month] = jobs[0].since.split("-").map(Number);
  const months = (today.getFullYear() - year) * 12 + today.getMonth() + 1 - month;
  const say = (n: number, word: string) => (n ? `${n} ${word}${n > 1 ? "s" : ""}` : "");
  return [say(Math.floor(months / 12), "year"), say(months % 12, "month")].filter(Boolean).join(" and ");
}

/** Oldest first, because she climbs them like stairs. */
export const studies = [
  { title: "Class 10, CBSE", place: "OPS International School", when: "2018 to 2019", score: "87%", spine: "CLASS 10" },
  { title: "Class 12, CBSE", place: "HSS Public School, PCM with Computer Science", when: "2020 to 2021", score: "86%", spine: "CLASS 12" },
  { title: "B.Tech, Computer Science", place: "KIET Group of Institutions, AKTU", when: "2021 to 2025", score: "CGPA 8.3", spine: "B.TECH, CSE" },
] as const;

/** All three are for finished courses. The dates are the ones printed on the certificates. */
export const certificates = [
  { name: "Wipro TalentNext Java Full Stack", when: "2024", href: "https://drive.google.com/file/d/1B1rJEIufZbMgq_smJSCg5XiD06c6ktvr/view" },
  { name: "AWS Cloud Practitioner Essentials", when: "August 2024", href: "https://drive.google.com/file/d/19w--yboqkCIpy0T_vV7E4kSf2iqMZBm9/view" },
  { name: "AWS Academy Cloud Architecting", when: "April 2024", href: "https://drive.google.com/file/d/1uPUjI3xxgllRQgAlJys2-978sYF6JVfr/view" },
] as const;

/** From the résumé. */
export const wins = [
  "First place in 5+ hackathons, in health, sustainability and web development",
  "Rank 239 of 10,000+ in GeeksforGeeks Weekly Contest 163",
  "Led the web team at Kinesis Technical Society and mentored 20+ students",
] as const;
