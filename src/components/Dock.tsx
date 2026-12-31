"use client";
import { useEffect } from "react";
import { chapters, CONTACT, HELLO } from "@/content/chapters";
import { goTo, letGo } from "@/lib/scroll";
import { useWorld } from "@/lib/store";
import { useTour } from "@/lib/useTour";

const step = (by: number) => {
  const { chapter, set } = useWorld.getState();
  const to = chapter + by;
  set({ touring: false, panel: false });
  goTo(to > CONTACT ? HELLO : Math.max(HELLO, to));
};

/** Always on screen: where you can go next, and one button that takes you there. */
export function Dock() {
  const chapter = useWorld((s) => s.chapter);
  const touring = useWorld((s) => s.touring);
  useTour();

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.("input") || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", key);
    // The moment a hand touches the page, the page stops moving by itself.
    addEventListener("wheel", letGo, { passive: true });
    addEventListener("touchstart", letGo, { passive: true });
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("wheel", letGo);
      removeEventListener("touchstart", letGo);
    };
  }, []);

  const last = chapter === CONTACT;
  return (
    <div className="dock">
      {chapter === HELLO && (
        <p className="hint">
          <span className="mouse">Scroll, press &rarr; or click Next</span>
          <span className="thumb">Swipe up or tap Next</span>
        </p>
      )}
      <div>
        <button className="auto" data-tour aria-pressed={touring} onClick={() => useWorld.getState().set({ touring: !touring, tourEnd: null })}>
          {touring ? "Stop" : "Play it for me"}
        </button>
        <button className="back" disabled={chapter === HELLO} aria-label="Previous section" onClick={() => step(-1)}>
          <Arrow up />
        </button>
        <button className="go" onClick={() => step(1)}>
          {last ? "Back to the start" : <><small>Next</small> {chapters[chapter + 1].title}</>}
          <Arrow up={last} />
        </button>
      </div>
    </div>
  );
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: up ? "180deg" : undefined }}>
      <path d="M9 2.5v13M3.5 10 9 15.5 14.5 10" />
    </svg>
  );
}
