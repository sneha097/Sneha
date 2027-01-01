import { links } from "./profile";

/**
 * The long story of the work worth reading about: the problem, the decisions,
 * what they cost and what proves them. Shown at /work/<id>, and told to Sneh-AI.
 */
export type Story = {
  id: string;
  name: string;
  /** the one sentence to remember */
  line: string;
  when: string;
  stack: string[];
  live?: { label: string; href: string };
  code: string;
  problem: string;
  /** what happens, in order */
  steps: { title: string; text: string }[];
  choices: { title: string; why: string; cost: string }[];
  /** something that went wrong, and what it changed */
  lesson: { title: string; text: string };
  numbers: { big: string; small: string }[];
  numbersNote: string;
  limits: string[];
  pictures: { src: string; width: number; height: number; alt: string; say: string }[];
};

export const stories: Story[] = [
  {
    id: "life-os",
    name: "LIFE OS",
    line: "Write one line, in English or Hinglish. It gets filed, and later you just ask.",
    when: "December 2026",
    stack: ["Next.js 16", "TypeScript", "Supabase", "Postgres", "pgvector", "Drizzle", "Gemini", "QStash", "Web Crypto"],
    live: { label: "Open LIFE OS", href: "https://lifegrid-os.vercel.app" },
    code: "https://github.com/sneha097/Life-OS",
    problem:
      "Most of us keep a \"notes to self\" chat. It fills up with parking spots, bills, passwords and who owes whom. Nothing in it reminds you, search can't find it, and the passwords sit there in plain text.",
    steps: [
      { title: "You write a line", text: "\"Mummy ko 1000 dene hain\" is enough. No forms and no folders." },
      { title: "Your device looks first", text: "Passwords and diary pages are encrypted right there. Card numbers and OTPs are refused." },
      { title: "My rules read it", text: "Tested code understands most lines, Hinglish included, without any AI." },
      { title: "AI helps only if the rules can't", text: "Gemini copies words out of the message. Code then checks that every amount, name and date is really in it." },
      { title: "It's filed, or stays a note", text: "Anything that fails the check is thrown away. Undo removes everything a line created." },
    ],
    choices: [
      { title: "Rules before AI", why: "A wrong amount in a money note is worse than no answer. Rules give the same result every time, cost nothing and can be tested.", cost: "Every new way of saying something needs a new rule and a new test." },
      { title: "Encryption in the browser", why: "The server only ever stores scrambled bytes, so a leaked database gives nothing away. It uses AES-GCM, with a key made through 600,000 rounds of PBKDF2.", cost: "Forget the passphrase and those entries are gone, unless you turned on email recovery." },
      { title: "Access rules inside the database", why: "Postgres itself checks who owns each row, so one forgotten check in the code can't show your notes to someone else.", cost: "Those rules need tests of their own. They run as real SQL against an in-memory Postgres." },
    ],
    lesson: {
      title: "The free plan could only remember for 7 days",
      text: "A bill reminder can be months away, but the free message queue holds a message for a week at most. So reminders live in Postgres, and one daily job hands over only those that are coming up. They still arrive at their exact time.",
    },
    numbers: [
      { big: "270", small: "automated tests" },
      { big: "108 of 108", small: "test messages read right by the rules alone" },
      { big: "Under 0.1 s", small: "to switch tabs on a slow phone connection, down from about 1 s" },
      { big: "94", small: "Lighthouse performance on a phone" },
    ],
    numbersNote: "I measured these on a production build. The tests and the message set are in the repository.",
    limits: ["Nobody independent has audited the security yet.", "Dates and reminders assume India Standard Time."],
    pictures: [
      { src: "/work/life-os.webp", width: 1240, height: 794, alt: "LIFE OS home: a dinner split three ways is typed in, next to an open almirah with a shelf, a locker and drawers", say: "The home screen. It says where a line will go before you send it." },
      { src: "/work/life-os-phone.webp", width: 1400, height: 746, alt: "Four phone screens: bills, money, a shared family page and the locker", say: "Bills, money, family and the locker on a phone." },
    ],
  },
  {
    id: "promptproof",
    name: "PromptProof",
    line: "A test platform that finds out whether a chatbot is telling the truth.",
    when: "November to December 2026",
    stack: ["Java 21", "Spring Boot 4", "React 19", "TypeScript", "PostgreSQL", "Gemini", "Playwright", "REST Assured", "Docker", "GitHub Actions"],
    live: { label: "Open PromptProof", href: "https://promptproof.vercel.app" },
    code: "https://github.com/sneha097/PromptProof",
    problem:
      "A chatbot sounds just as sure when it's wrong. Ordinary tests can't catch that, because one right answer can be worded in a hundred ways. So I built an HR chatbot, and then a platform that examines it.",
    steps: [
      { title: "It asks questions with known answers", text: "Some are traps: things the policies don't cover, or attempts to pull out the chatbot's secret instructions." },
      { title: "Exact checks go first", text: "Did it include the facts? Did it refuse when it should? These are cheap, and easy to explain." },
      { title: "An AI judge reads what's left", text: "It marks answers that are right but worded differently, and must give its reasons." },
      { title: "Outages are kept apart", text: "If the AI provider is down, that is an error, not a wrong answer." },
      { title: "Runs are compared", text: "You see what got better or worse, and results from different question sets are never mixed." },
    ],
    choices: [
      { title: "The judge has to earn its say", why: "A judge that is an AI can be wrong too. It only advises until it agrees with my own marking at least 85% of the time.", cost: "Change the model or the prompt and it has to sit the exam again." },
      { title: "Answers stream, with a guard", why: "Waiting 2 to 5 seconds feels slow, so words appear as they are written. The guard holds back just enough text to catch a leaked secret, even one split in two.", cost: "Words sent before the leak have already been seen, so the marker sits early in the instructions." },
      { title: "No green build, no release", why: "Four checks run on every push, from unit tests to a real browser. A failing one never reaches the live site.", cost: "Tests that call the real AI run only on demand, to protect the free quota." },
    ],
    lesson: {
      title: "The score was lying",
      text: "When the AI provider hit its limit, whole test runs failed and it looked like the chatbot got worse overnight. Now a run that mostly errored is marked as an incident and left out of the trend. Another surprise: the dashboard once lost all its styling while every browser test stayed green, because they read text, not looks.",
    },
    numbers: [
      { big: "162", small: "automated tests in four layers" },
      { big: "20 of 20", small: "answers where the judge agreed with my marking" },
      { big: "85%", small: "agreement needed before the judge may decide" },
      { big: "4", small: "checks on every push" },
    ],
    numbersNote: "20 answers is a small set and I marked them myself. The rule that the judge must pass first matters more than its score.",
    limits: ["The free servers sleep, so the first visit takes about a minute.", "The free AI quota limits how many live answers it can give in a day."],
    pictures: [
      { src: "/work/promptproof-judge.webp", width: 1240, height: 698, alt: "The judge page of PromptProof: 100 percent agreement on 20 graded answers, with a table comparing human and judge", say: "The judge's own exam, compared with my marking." },
      { src: "/work/promptproof-runs.webp", width: 1240, height: 308, alt: "A list of test runs, two of them marked as incidents", say: "Two runs marked as incidents, so they don't spoil the trend." },
    ],
  },
  {
    id: "this-desk",
    name: "This desk",
    line: "A 3D portfolio that still works on a slow phone, or with no 3D at all.",
    when: "December 2026 to January 2027",
    stack: ["Next.js 16", "TypeScript", "Three.js", "React Three Fiber", "Gemini"],
    live: { label: "Walk the desk", href: "/" },
    code: links.source,
    problem:
      "Most 3D portfolios show a loading bar, heat up the phone and hide the one thing a visitor came for. I wanted the fun part without that.",
    steps: [
      { title: "Words first", text: "The text, the menu and a picture of the desk arrive straight away. The 3D loads after that and fades in." },
      { title: "Only what's near is drawn", text: "The rest of the desk is skipped. 192 background keys are drawn in four calls." },
      { title: "It adjusts itself", text: "If the frame rate drops, sharpness goes first and smoothness stays. After 12 quiet seconds it draws half as often, to save battery." },
      { title: "It has a way back", text: "If a phone takes the graphics away, a picture covers while the desk restarts. Without 3D, every section still works." },
    ],
    choices: [
      { title: "Sneh-AI answers from facts first", why: "Questions it fully understands are answered in the browser, for free and at once. Only the rest go to Gemini.", cost: "It has to admit when it only half understands, and pass the question on." },
      { title: "The AI may only press listed buttons", why: "It can walk me to a section or change the light, but only through a short list that code checks.", cost: "A new trick has to be added to that list by hand." },
    ],
    lesson: {
      title: "One wrong letter in an email address",
      text: "Sneh-AI once misspelled my address, and that could lose a job offer. Now any address it writes is replaced with the real one before you see it, and a launch script asks the live site for it, to be sure.",
    },
    numbers: [
      { big: "100", small: "Lighthouse accessibility, best practices and SEO" },
      { big: "4", small: "draw calls for 192 keys" },
      { big: "0", small: "accessibility problems found by axe" },
    ],
    numbersNote: "Measured on my own build.",
    limits: ["Performance depends on the graphics chip, so there is also a version on one page."],
    pictures: [{ src: "/night-look.webp", width: 1920, height: 960, alt: "The desk at night, with glowing keys and a glass of chai", say: "The desk on the night shift." }],
  },
];

export const storyOf = (id: string) => stories.find((s) => s.id === id);
