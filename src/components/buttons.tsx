"use client";
import { useState } from "react";
import { links } from "@/content/profile";

/** For everyone whose computer opens the wrong mail app. */
export function CopyEmail() {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(links.email);
    } catch {
      return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  }
  return <button className="copy" onClick={copy}><span aria-live="polite">{done ? "Copied" : "Copy email"}</span></button>;
}

export const SavePdf = () => <button className="copy" onClick={() => print()}>Save as PDF</button>;
