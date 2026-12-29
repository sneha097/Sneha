"use client";
import { KEYS, HELLO, NEXT } from "@/content/chapters";
import { links, profile } from "@/content/profile";
import { ROW, skills } from "@/content/skills";
import { useWorld } from "@/lib/store";

const rows = ["What you see", "What makes it work", "Where it's kept", "How it ships"];

/** The words on the desk. They change by themselves as the walk goes on. */
export function Words() {
  const { chapter, opened, leaving, skill } = useWorld();
  const now = skills[skill];
  return (
    <>
      <div className="words hello" data-on={opened && !leaving} aria-hidden={chapter !== HELLO}>
        <h1>{profile.headline}</h1>
        <p>{profile.intro}</p>
      </div>
      <div className="words skill" data-on={chapter === KEYS} aria-hidden>
        <p>{rows[Math.floor(skill / ROW)]}</p>
        <strong key={skill}>{now.name}</strong>
        <p>Used in {now.usedIn}</p>
      </div>
      <div className="words next" data-on={chapter === NEXT} aria-hidden={chapter !== NEXT}>
        <h2>Next stop, LIFE OS.</h2>
        <p>
          I&apos;m still building this desk. Until then, <a href={`mailto:${links.email}`}>write to me</a> or find me on{" "}
          <a href={links.linkedin}>LinkedIn</a> and <a href={links.github}>GitHub</a>.
        </p>
      </div>
    </>
  );
}
