"use client";
import { useEffect, useState } from "react";
import { chapters, HELLO, isProject, menu, PROJECTS } from "@/content/chapters";
import { links, profile } from "@/content/profile";
import { followLight, modeOf, modes, setMode } from "@/lib/mode";
import { goTo } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

/** The name, the menu and the résumé. On a phone the menu folds away. */
export function Nav() {
  const chapter = useWorld((s) => s.chapter);
  const mode = useWorld((s) => modeOf(s.light));
  const other = mode === "night" ? "day" : "night";
  const [open, setOpen] = useState(false);
  useEffect(followLight, []);
  const here = isProject(chapter) ? PROJECTS : chapter;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const go = (c: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    useWorld.getState().set({ touring: false, panel: false });
    goTo(c);
  };
  return (
    <header>
      <a href="#hello" className="label name" onClick={go(HELLO)}>
        {profile.name}
        <span>{profile.role}</span>
      </a>
      <button className="label mood" onClick={() => setMode(other)} title={`Switch to ${modes[other]}`}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {other === "day" ? (
            <path d="M3 8h11v4.5A4.5 4.5 0 0 1 9.500 17h-2A4.500 4.500 0 0 1 3 12.500ZM14 9.500h1.200a2.300 2.300 0 0 1 0 4.600H13.700M6.500 5.200c0-1.200 1-1.200 1-2.400M10.500 5.200c0-1.200 1-1.200 1-2.400" />
          ) : (
            <path d="M16.500 12.200A7 7 0 0 1 7.800 3.500a7 7 0 1 0 8.700 8.700Z" />
          )}
        </svg>
        <span>{modes[other]}</span>
      </button>
      <button className="label burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="menu" data-open={open} aria-label="Sections">
        {menu.map((c) => (
          <a key={c} href={`#${chapters[c].id}`} aria-current={here === c ? "true" : undefined} onClick={go(c)}>
            {chapters[c].title}
          </a>
        ))}
        <a className="plainlink" href="/plain">One page</a>
        <a className="solid" href={links.resume} target="_blank" rel="noopener">Résumé</a>
      </nav>
    </header>
  );
}
