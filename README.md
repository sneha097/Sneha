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
| `src/lib` | Scroll, motion, state and the question matcher |

## How it stays fast

- Per-frame values live in a plain object, so moving things never re-renders React
- 192 background keys are drawn in four calls with instancing
- The 3D code loads after the page is readable
- Sharpness drops before smoothness does, on slower machines
- Sneh-AI answers known questions in the browser, with no network call
