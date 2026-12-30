"use client";
import { useEffect } from "react";
import { scrolled } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

/** Hands-free mode: the page scrolls itself until the visitor takes over. */
export function Tour() {
  const touring = useWorld((s) => s.touring);

  useEffect(() => {
    if (!touring) return;
    let frame = 0;
    let last = performance.now();
    let y = scrollY;
    const stop = () => useWorld.getState().set({ touring: false, tourEnd: null });
    const go = (now: number) => {
      const end = document.documentElement.scrollHeight - innerHeight;
      // Something else moved the page, such as a new note going in. Carry on from there.
      if (Math.abs(scrollY - y) > 60) y = scrollY;
      y += Math.min(50, now - last) * 0.001 * innerHeight * 0.3;
      last = now;
      scrollTo(0, y);
      const { tourEnd } = useWorld.getState();
      if (y >= end || (tourEnd !== null && scrolled() >= tourEnd)) stop();
      else frame = requestAnimationFrame(go);
    };
    if (y >= document.documentElement.scrollHeight - innerHeight - 4) y = 0;
    frame = requestAnimationFrame(go);
    // Any touch, wheel or key hands control back. The button looks after itself.
    const takeOver = (e: Event) => {
      if (!(e.target as Element | null)?.closest?.("[data-tour]")) stop();
    };
    const hands = ["wheel", "touchstart", "keydown"] as const;
    for (const h of hands) addEventListener(h, takeOver, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      for (const h of hands) removeEventListener(h, takeOver);
    };
  }, [touring]);

  return (
    <button className="label" data-tour aria-pressed={touring} onClick={() => useWorld.getState().set({ touring: !touring, tourEnd: null })}>
      {touring ? "Stop the tour" : "Walk me through"}
    </button>
  );
}
