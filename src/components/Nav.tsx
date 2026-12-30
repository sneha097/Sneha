"use client";
import { useEffect, useState } from "react";
import { chapters, HELLO, isProject, menu, PROJECTS } from "@/content/chapters";
import { links, profile } from "@/content/profile";
import { goTo } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

/** The name, the menu and the résumé. On a phone the menu folds away. */
export function Nav() {
  const chapter = useWorld((s) => s.chapter);
  const [open, setOpen] = useState(false);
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
    useWorld.getState().set({ touring: false });
    goTo(c);
  };
  return (
    <header>
      <a href="#hello" className="label name" onClick={go(HELLO)}>
        {profile.name}
        <span>{profile.role}</span>
      </a>
      <button className="label burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="menu" data-open={open} aria-label="Sections">
        {menu.map((c) => (
          <a key={c} href={`#${chapters[c].id}`} aria-current={here === c ? "true" : undefined} onClick={go(c)}>
            {chapters[c].title}
          </a>
        ))}
        <a className="plainlink" href="/plain">Plain page</a>
        <a className="solid" href={links.resume} target="_blank" rel="noopener">Résumé</a>
      </nav>
    </header>
  );
}
