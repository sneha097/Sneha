"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { useWorld } from "@/lib/store";

// The 3D code is about 1 MB of JavaScript. It loads after the page is readable.
const World = dynamic(() => import("@/world/World"), { ssr: false });

class Fallback extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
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

export function Stage() {
  const ready = useWorld((s) => s.ready);
  const [able, setAble] = useState(false);
  useEffect(() => {
    if (canDraw()) setAble(true);
    else useWorld.getState().set({ opened: true });
  }, []);
  return (
    <div className="stage" data-ready={ready}>
      {able && (
        <Fallback>
          <World />
        </Fallback>
      )}
      <i id="dark" />
    </div>
  );
}
