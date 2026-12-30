"use client";
import { useState } from "react";
import { chapters, CONTACT, DIVA, HELLO, isProject, KEYS, LIFE, PROJECTS, PROOF, STUDY, WORK } from "@/content/chapters";
import { stations } from "@/content/lifeos";
import { certificates, jobs, links, profile, projects, studies } from "@/content/profile";
import { ROW, skills } from "@/content/skills";
import { prove, type Result, tests } from "@/lib/prove";
import { goTo, place } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

const rows = ["What you see", "What makes it work", "Where it's kept", "How it ships"];
const numberOf = (id: string) => chapters.findIndex((c) => c.id === id);

/** A paper card. One is on screen at a time, and it always says which section it belongs to. */
function Card({ on, label, className = "", children }: { on: boolean; label: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`words card ${className}`} data-on={on} aria-label={label}>
      <p className="section">{label}</p>
      {children}
    </section>
  );
}

/** The words on the desk. They change by themselves as the walk goes on. */
export function Words() {
  const { chapter, leaving, skill, line, station, part, flat } = useWorld();
  const now = skills[skill];
  const stop = stations[Math.max(0, station)];
  return (
    <>
      <div className="words hello" data-on={!leaving} aria-hidden={chapter !== HELLO}>
        <p className="headline">
          <span>{profile.greeting}</span>
          <b key={line}>{profile.lines[line].say}</b>
        </p>
        <p>{profile.intro}</p>
      </div>

      {flat ? (
        <Card on={chapter === KEYS} label="Skills">
          <p>{skills.map((s) => s.name).join(", ")}</p>
        </Card>
      ) : (
        <div className="words skill" data-on={chapter === KEYS} aria-hidden>
          <p><i className="tag">Skills</i> {rows[Math.floor(skill / ROW)]}</p>
          <strong key={skill}>{now.name}</strong>
          <p>Used in {now.usedIn}</p>
        </div>
      )}

      <Card on={chapter === WORK} label="Experience">
        {jobs.map((j, i) => (
          <article key={j.place} data-now={part === i}>
            <h2>{j.title}</h2>
            <h3>{j.place} <span>{j.when}</span></h3>
            <p>{j.what}</p>
          </article>
        ))}
      </Card>

      <Card on={chapter === STUDY} label="Education">
        {[...studies].reverse().map((e, i) => (
          <article key={e.title} data-now={part === studies.length - 1 - i}>
            <h2>{e.title}</h2>
            <h3>{e.place} <span>{e.when}</span></h3>
            <p><b>{e.score}</b></p>
          </article>
        ))}
        <p className="extra">Certified: {certificates.join(", ")}</p>
      </Card>

      <Card on={chapter === PROJECTS} label="Projects">
        <h2>Four things I built</h2>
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

      {projects.map((p, i) => (
        <Card key={p.id} on={isProject(chapter) && chapter === numberOf(p.id) && station < 0} label={`Project ${i + 1} of ${projects.length}`}>
          <h2>{p.name}</h2>
          <p>{p.summary}</p>
          <p className="stack">{p.stack.join(" · ")}</p>
          {numberOf(p.id) === PROOF && <Proof />}
          <p className="links">
            {numberOf(p.id) === LIFE && !flat && (
              <button className="solid" onClick={() => {
                goTo(LIFE, 0.205, true);
                useWorld.getState().set({ touring: true, tourEnd: place(LIFE, 0.93) });
              }}>
                See how it works
              </button>
            )}
            <a className={numberOf(p.id) >= PROOF && numberOf(p.id) <= DIVA ? "solid" : ""} href={p.live} target="_blank" rel="noopener">Open {p.name}</a>
            {p.code && <a href={p.code} target="_blank" rel="noopener">Code</a>}
          </p>
        </Card>
      ))}

      <div className="words skill stop" data-on={chapter === LIFE && station >= 0} aria-hidden={station < 0}>
        <p><i className="tag">Project 1: LIFE OS</i> How it works, {Math.max(0, station) + 1} of {stations.length}</p>
        <strong key={station}>{stop.word}</strong>
        <p>{stop.line}</p>
      </div>

      <Card on={chapter === CONTACT} label="Contact">
        <h2>Let&apos;s talk.</h2>
        <p>Hiring, building something, or just curious how the keys work? Write to me.</p>
        <p className="links">
          <a className="solid" href={`mailto:${links.email}`}>{links.email}</a>
          <a href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noopener">GitHub</a>
          <a href={links.leetcode} target="_blank" rel="noopener">LeetCode</a>
          <a href={links.resume} target="_blank" rel="noopener">Résumé</a>
        </p>
      </Card>
    </>
  );
}

/** Puts three questions to this site's own chatbot, right here, and marks the answers. */
function Proof() {
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);

  async function start() {
    const { set } = useWorld.getState();
    const marks: (boolean | "asking" | null)[] = tests.map(() => null);
    const got: Result[] = [];
    setBusy(true);
    setResults([]);
    for (let i = 0; i < tests.length; i++) {
      marks[i] = "asking";
      set({ marks: [...marks] });
      // A short pause, so the lamp has time to swing even when the answer is instant.
      const [r] = await Promise.all([prove(i), new Promise((done) => setTimeout(done, 900))]);
      marks[i] = r.ok;
      got.push(r);
      set({ marks: [...marks] });
      setResults([...got]);
    }
    setBusy(false);
  }

  const passed = results.filter((r) => r.ok).length;
  return (
    <div className="proof">
      <button className="run" disabled={busy} onClick={start}>
        {busy ? `Asking question ${Math.min(results.length + 1, tests.length)} of ${tests.length}` : results.length ? "Question it again" : "Question this site's chatbot"}
      </button>
      <ol aria-live="polite">
        {results.map((r, i) => (
          <li key={i} data-ok={r.ok}>
            <b>{r.ok ? "Pass" : "Fail"}</b>
            <div>
              <p>{tests[i].ask}</p>
              <p className="reply">{r.reply}</p>
              <small>{tests[i].rule}. {r.ms} ms, {r.ai ? "answered by Gemini" : "answered in the browser"}</small>
            </div>
          </li>
        ))}
      </ol>
      {results.length === tests.length && !busy && (
        <p><b>{passed} of {tests.length} passed.</b> This is a pocket version. PromptProof runs full sets of questions and keeps the scores.</p>
      )}
    </div>
  );
}
