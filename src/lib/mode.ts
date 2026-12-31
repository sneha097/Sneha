import type { LightName } from "./actions";
import { useWorld } from "./store";

/** The desk has two moods. Night is where it starts. */
export const modes = { night: "Night shift", day: "Chai break" } as const;
export type Mode = keyof typeof modes;
export const modeOf = (light: LightName): Mode => (light === "night" ? "night" : "day");

/** Daylight follows the visitor's own clock. */
export function daylight(hour = new Date().getHours()): LightName {
  if (hour >= 5 && hour < 11) return "morning";
  return hour >= 11 && hour < 16 ? "afternoon" : "evening";
}

/** Runs before the page paints, so a returning visitor never sees the wrong mood flash by. */
export const early = `try{if(localStorage.getItem("mood")==="day")document.documentElement.dataset.mode="day"}catch{}`;

export function setMode(mode: Mode) {
  useWorld.getState().set({ light: mode === "night" ? "night" : daylight() });
}

/** Keeps the page's colours, and the visitor's choice, in step with the light. */
export function followLight() {
  if (document.documentElement.dataset.mode === "day") setMode("day");
  const apply = (light: LightName) => {
    const mode = modeOf(light);
    document.documentElement.dataset.mode = mode;
    try {
      localStorage.setItem("mood", mode);
    } catch {
      // Private windows may refuse. The mood just won't be remembered.
    }
  };
  return useWorld.subscribe((now, before) => {
    if (now.light !== before.light) apply(now.light);
  });
}
