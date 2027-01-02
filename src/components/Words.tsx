"use client";
import { useEffect } from "react";
import { chapters, CONTACT, DIVA, HELLO, isProject, KEYS, LIFE, PROJECTS, PROOF, STUDY, WASTE, WORK } from "@/content/chapters";
import { stations } from "@/content/lifeos";
import { certificates, jobs, links, profile, projects, studies, wins } from "@/content/profile";
import { ROW, rows, skills } from "@/content/skills";
import { storyOf } from "@/content/work";
import { goTo } from "@/lib/scroll";
import { useWorld } from "@/lib/store";
import { CopyEmail } from "./buttons";
import { Breathe, Judge, KeepIt, Sort } from "./play";

const numberOf = (id: string) => chapters.findIndex((c) => c.id === id);
const games: Record<number, () => React.ReactNode> = { [LIFE]: KeepIt, [PROOF]: Judge, [WASTE]: Sort, [DIVA]: Breathe };

/** A card. One is on screen at a time, and it always says which section it belongs to. */
function Card({ on, label, children }: { on: boolean; label: string; children: React.ReactNode }) {
  return (
    <section className="words card" data-on={on} aria-label={label}>
      <p className="section">{label}</p>
      {children}
    </section>
  );
}

/** The words on the desk. They change by themselves as the walk goes on. */
export function Words() {
  const { chapter, leaving, skill, line, station, part, flat } = useWorld();
  const now = skills[skill];
  const row = Math.floor(skill / ROW);
  const stop = stations[Math.max(0, station)];

  // PromptProof's free servers take a minute to wake, so call them before anyone clicks.
  const near = isProject(chapter) || chapter === PROJECTS;
  useEffect(() => {
    if (near) fetch("/api/wake", { method: "POST" }).catch(() => undefined);
  }, [near]);

  return (
    <>
      <div className="words hello" data-on={!leaving} aria-hidden={chapter !== HELLO}>
        <p className="headline">
          <span>{profile.greeting}</span>
          <b key={line}>{profile.lines[line].say}</b>
        </p>
        <p>{profile.intro}</p>
        {profile.openTo && <p>{profile.openTo}</p>}
        <p className="quick"><a className="label" href="/plain">Short on time? See it on one page</a></p>
      </div>

      {flat ? (
        <Card on={chapter === KEYS} label="Skills">
          {rows.map((r, i) => <p key={r.name}><b>{r.name}:</b> {skills.slice(i * ROW, (i + 1) * ROW).map((s) => s.name).join(", ")}</p>)}
        </Card>
      ) : (
        <div className="words skill" data-on={chapter === KEYS}>
          <p><i className="tag">Skills</i> {rows[row].line}</p>
          <strong key={skill}>{now.name}</strong>
          <p>{/^\d|^two/.test(now.usedIn) ? "" : "Used in "}{now.usedIn.replace(/^two/, "Two")}</p>
          <div className="steps">
            {rows.map((r, i) => (
              <button key={r.name} aria-pressed={row === i} onClick={() => goTo(KEYS, (i * ROW + 0.4) / skills.length)}>{r.name}</button>
            ))}
          </div>
        </div>
      )}

      <Card on={chapter === WORK} label="Experience">
        {jobs.map((j, i) => (
          <article key={j.place} data-now={part === i}>
            <h2>{j.title}</h2>
            <h3>{j.place} <span>{j.when}</span></h3>
            <ul className="facts">{j.did.map((d) => <li key={d}>{d}</li>)}</ul>
          </article>
        ))}
      </Card>

      <Card on={chapter === STUDY} label="Education">
        {[...studies].reverse().map((e, i) => (
          <article key={e.title} data-now={part === studies.length - 1 - i}>
            <h2>{e.title}</h2>
            <h3>{e.place} <span>{e.when}</span> <b>{e.score}</b></h3>
          </article>
        ))}
        <div className="extra">
          <h2>Also</h2>
          <ul className="facts">
            {wins.map((w) => <li key={w}>{w}</li>)}
            <li>Certificates: {certificates.map((c, i) => <span key={c.name}>{i > 0 && ", "}<a href={c.href} target="_blank" rel="noopener">{c.name}</a></span>)}</li>
          </ul>
        </div>
      </Card>

      <Card on={chapter === PROJECTS} label="Projects">
        <h2>Four things I built</h2>
        <p>Each one has something to play with.</p>
        <ol className="list">
          {projects.map((p) => (
            <li key={p.id}>
              <button onClick={() => goTo(numberOf(p.id))}>
                <b>{p.name}</b>
                <span>{p.tagline}</span>
              </button>
            </li>
          ))}
        </ol>
      </Card>

      {projects.map((p, i) => {
        const mine = numberOf(p.id);
        const Game = games[mine];
        return (
          <Card key={p.id} on={chapter === mine && station < 0} label={`Project ${i + 1} of ${projects.length}`}>
            <h2>{p.name}</h2>
            <p>{p.summary}</p>
            {chapter === mine && <Game />}
            {p.facts.length > 0 && (
              <details>
                <summary>What&apos;s under the hood</summary>
                <ul className="facts">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>
              </details>
            )}
            <p className="stack">{p.stack.join(" · ")}</p>
            {p.tip && <p className="tip">{p.tip}</p>}
            {/* pinned to the bottom of the card, so nobody has to scroll to find the way in */}
            <p className="links pinned">
              {p.live && <a className="solid" href={p.live} target="_blank" rel="noopener">Live site<span className="sr"> of {p.name}</span></a>}
              {storyOf(p.id) && <a href={`/work/${p.id}`}>How I built it</a>}
              <a className={p.live ? "" : "solid"} href={p.code} target="_blank" rel="noopener">{p.live ? "Code" : "Read the code"}</a>
            </p>
          </Card>
        );
      })}

      <div className="words skill stop" data-on={chapter === LIFE && station >= 0}>
        <p><i className="tag">Project 1: LIFE OS</i> The journey of one note</p>
        <strong key={station}>{stop.word}</strong>
        <p>{stop.line}</p>
        <div className="steps">
          {stations.map((s, i) => (
            <button key={s.name} aria-pressed={station === i} onClick={() => { useWorld.getState().set({ touring: false }); goTo(LIFE, 0.2 + ((i + 0.55) / stations.length) * 0.72, true); }}>{i + 1}. {s.name}</button>
          ))}
        </div>
      </div>

      <Card on={chapter === CONTACT} label="Contact">
        <h2>Let&apos;s talk.</h2>
        <p>Hiring, building something, or just curious how the keys work? Write to me.</p>
        {profile.openTo && <p><b>{profile.openTo}</b></p>}
        <p className="links">
          <a className="solid" href={`mailto:${links.email}`}>{links.email}</a>
          <CopyEmail />
          <a href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noopener">GitHub</a>
          <a href={links.resume} target="_blank" rel="noopener">Résumé</a>
          <a href="/work/this-desk">How this desk works</a>
        </p>
      </Card>
    </>
  );
}
