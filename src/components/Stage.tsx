"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { HELLO, partOf } from "@/content/chapters";
import { locate, scrolled } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

// The 3D code is about 1 MB of JavaScript. It loads after the page is readable.
const World = dynamic(() => import("@/world/World"), { ssr: false });

class Fallback extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    useWorld.getState().set({ flat: true });
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

function canDraw() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** The desk. A picture of it is there from the first moment, and the 3D fades in over it. */
export function Stage() {
  const { ready, veil, flat } = useWorld();
  const [able, setAble] = useState(false);
  useEffect(() => {
    if (canDraw()) setAble(true);
    else useWorld.getState().set({ flat: true });
  }, []);

  // Without 3D, scrolling still turns the pages.
  useEffect(() => {
    if (!flat) return;
    const turn = () => {
      const { chapter, local } = locate(scrolled());
      useWorld.getState().set({ chapter, part: partOf(chapter, local), leaving: chapter > HELLO || local > 0.4 });
    };
    turn();
    addEventListener("scroll", turn, { passive: true });
    return () => removeEventListener("scroll", turn);
  }, [flat]);

  return (
    <div className="stage" data-ready={ready}>
      {able && (
        <Fallback>
          <World />
        </Fallback>
      )}
      <i id="dark" />
      <i id="veil" data-on={veil} />
    </div>
  );
}
