"use client";
import { HELLO, KEYS, LIFE, NEXT } from "@/content/chapters";
import { stations } from "@/content/lifeos";
import { links, profile, projects } from "@/content/profile";
import { ROW, skills } from "@/content/skills";
import { useWorld } from "@/lib/store";

const rows = ["What you see", "What makes it work", "Where it's kept", "How it ships"];
const lifeOs = projects[0];

/** The words on the desk. They change by themselves as the walk goes on. */
export function Words() {
  const { chapter, opened, leaving, skill, headache, station } = useWorld();
  const now = skills[skill];
  const stop = stations[Math.max(0, station)];
  return (
    <>
      <div className="words hello" data-on={opened && !leaving} aria-hidden={chapter !== HELLO}>
        <p className="headline">
          <span key={headache}>{profile.headaches[headache].ask}</span>
          <b>{profile.answer}</b>
        </p>
        <p>{profile.intro}</p>
      </div>
      <div className="words skill" data-on={chapter === KEYS} aria-hidden>
        <p>{rows[Math.floor(skill / ROW)]}</p>
        <strong key={skill}>{now.name}</strong>
        <p>Used in {now.usedIn}</p>
      </div>
      <div className="words skill stop" data-on={chapter === LIFE && station >= 0} aria-hidden={station < 0}>
        <strong key={station}>{stop.word}</strong>
        <p>{stop.line}</p>
      </div>
      <div className="words next" data-on={chapter === NEXT} aria-hidden={chapter !== NEXT}>
        <h2>That was LIFE OS. It&apos;s real, and it&apos;s live.</h2>
        <p>
          <a className="label solid" href={lifeOs.live} target="_blank" rel="noopener">Open LIFE OS</a>
        </p>
        <p>
          Next on the desk: a chatbot that gets interrogated. Until then, <a href={`mailto:${links.email}`}>write to me</a> or
          find me on <a href={links.linkedin}>LinkedIn</a>.
        </p>
      </div>
    </>
  );
}
