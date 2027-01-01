# Desk World

My portfolio. I'm two centimetres tall, and everything on the desk is something I built.

## Run it

    npm install
    npm run dev

Open http://localhost:3000

## Where things are

| Folder | What lives there |
| --- | --- |
| `src/content` | My facts: projects, jobs, skills. Start here to change words |
| `src/world` | The 3D desk: light, keys, chai, me, and the camera |
| `src/components` | Everything written on top of the desk, and Sneh-AI |
| `src/lib` | Scroll, motion, state, the question matcher and what Sneh-AI may do |
| `src/server` | The AI's brief, the Gemini call and the question limits |

## The sections

Home, Skills, Experience, Education, Projects (LIFE OS, PromptProof, WASRUK, Diva), Contact. The order, the length of each and where the Next button lands are all in `src/content/chapters.ts`. Move with the Next button, the menu, the arrow keys, a swipe or the wheel.

Every project card has something to play with (`src/components/play.tsx`): sort a note, judge a chatbot, throw rubbish in the right bin, breathe with a flower. On the PromptProof card, the site's own chatbot also gets three questions with known answers, two of them traps, and is marked by the rules in `src/lib/prove.ts`.

The desk has two moods, Night shift and Chai break. Night is the default, and the choice is remembered in the browser.

The words don't wait for the 3D, and without WebGL every section still works over a picture of the desk.

## The pages without 3D

- `/plain` has everything on one page, in the order a recruiter looks for it. "Save as PDF" prints it cleanly
- `/work/life-os`, `/work/promptproof` and `/work/this-desk` tell the long story: the problem, the decisions, what they cost and what went wrong. The words are in `src/content/work.ts`

Set `openTo` in `src/content/profile.ts` to say what role you want. It then shows everywhere, and Sneh-AI knows it too.

## Inside LIFE OS

Try a note on the card, then follow it through the keyhole. `src/lib/almirah.ts` sorts it with a small copy of the idea behind LIFE OS's rules. It runs in the browser and saves nothing.

## How it stays fast

- Only what's near the camera is drawn. The rest of the desk is skipped
- On a phone, shadows are redrawn every second frame, and nobody can tell
- If the frame rate drops, sharpness goes first, then shadow updates
- After 12 quiet seconds it draws half the frames, to save battery. In a hidden tab it stops
- If a phone takes the graphics away, a picture of the desk covers while it restarts
- Per-frame values live in a plain object, so moving things never re-renders React
- 192 background keys are drawn in four calls with instancing
- The 3D code loads after the page is readable
- Sharpness drops before smoothness does, on slower machines
- The desk and the inside of the almirah are never drawn together
- Sixty drawers inside the almirah are one draw call
- Sneh-AI answers known questions in the browser, with no network call

## How Sneh-AI thinks

1. Plain orders ("make it night", "dance") run in the browser
2. Questions it fully understands are answered from `src/content`, also in the browser
3. The rest go to `/api/ask`, which streams an answer from Gemini

The model can also move the desk. It writes actions on a line of their own, which visitors never see, and only the ones listed in `src/lib/actions.ts` do anything. Any email address it writes is replaced with the real one before a visitor sees it. The key stays on the server, questions are limited per visitor and per day, and if the AI is slow or down the browser answers instead.

Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY` to switch it on.

## Going live

```
npm run launch https://your-site.vercel.app
```

It checks the page, the security headers, the share picture, the 404 page and that Sneh-AI really answers.
