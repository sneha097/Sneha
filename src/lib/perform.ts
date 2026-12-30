import { KEYS, LIFE } from "@/content/chapters";
import { skills } from "@/content/skills";
import type { Action } from "./actions";
import { goTo } from "./scroll";
import { useWorld } from "./store";

let count = 0;

/** Makes the desk do it. Links are never opened for the visitor, only offered. */
export function perform(actions: Action[]) {
  const { set } = useWorld.getState();
  for (const a of actions) {
    if ("go" in a) goTo(a.go, a.go === LIFE ? 0.115 : 0);
    if ("skill" in a) goTo(KEYS, (a.skill + 0.3) / skills.length);
    if ("light" in a) set({ light: a.light });
    if ("sneha" in a) set({ act: { move: a.sneha, id: ++count } });
  }
}
