import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail, SavePdf } from "@/components/buttons";
import { certificates, jobs, links, profile, projects, studies, wins } from "@/content/profile";
import { more, ROW, rows, skills } from "@/content/skills";
import { storyOf } from "@/content/work";

export const metadata: Metadata = {
  title: "Sneha Singh on one page",
  alternates: { canonical: "/plain" },
  description: "Software engineer in Pune, in QA automation at Infosys. Experience, projects, skills and education on one page, without the 3D desk.",
};

const [degree, ...school] = [...studies].reverse();
const main = projects.filter((p) => storyOf(p.id));
const others = projects.filter((p) => !storyOf(p.id));

/** Everything a recruiter needs, in the order they look for it. Prints as a clean PDF. */
export default function Plain() {
  return (
    <main className="plain">
      <p className="row screen">
        <Link className="label solid" href="/">Back to the desk</Link>
        <SavePdf />
      </p>
      <h1>{profile.name}</h1>
      <p className="lead">{jobs[0].title} at {jobs[0].place}</p>
      <p>I automate tests for a living, and build whole products of my own: Java and Spring Boot, React and Next.js, Postgres, and AI that gets checked.{profile.openTo && <b> {profile.openTo}</b>}</p>
      <p className="row">
        <a href={`mailto:${links.email}`}>{links.email}</a>
        <CopyEmail />
        <a href={links.linkedin}>LinkedIn</a>
        <a href={links.github}>GitHub</a>
        <a href={links.resume}>Résumé</a>
      </p>

      <h2>Experience</h2>
      {jobs.map((j) => (
        <article key={j.place}>
          <h3>{j.title}, {j.place} <span>{j.when}</span></h3>
          <ul>{j.did.map((d) => <li key={d}>{d}</li>)}</ul>
        </article>
      ))}

      <h2>Projects</h2>
      {main.map((p) => (
        <article key={p.id}>
          <h3>{p.name}</h3>
          <p>{p.summary}</p>
          <ul>{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="with">{p.stack.join(", ")}</p>
          <p className="row">
            <Link href={`/work/${p.id}`}>How I built it</Link>
            {p.live && <a href={p.live}>Live</a>}
            <a href={p.code}>Code</a>
          </p>
        </article>
      ))}
      <h3>Smaller ones</h3>
      <ul>
        {others.map((p) => <li key={p.id}><b>{p.name}.</b> {p.summary} <a href={p.code}>Code</a></li>)}
        <li><b>This website.</b> A 3D desk in Three.js that also works without 3D. <Link href="/work/this-desk">How it works</Link></li>
      </ul>

      <h2>Skills</h2>
      <dl>
        {rows.map((r, i) => (
          <div key={r.name}><dt>{r.name}</dt><dd>{skills.slice(i * ROW, (i + 1) * ROW).map((s) => s.name).join(", ")}</dd></div>
        ))}
        <div><dt>Also</dt><dd>{more.join(", ")}</dd></div>
      </dl>

      <h2>Education</h2>
      <h3>{degree.title}, {degree.score} <span>{degree.when}</span></h3>
      <p>{degree.place}</p>
      <p className="small">{school.map((e) => `${e.title}: ${e.score}`).join(". ")}.</p>

      <h2>Certificates</h2>
      <ul>{certificates.map((c) => <li key={c.name}><a href={c.href}>{c.name}</a>, {c.when}</li>)}</ul>

      <h2>Achievements</h2>
      <ul>
        {wins.map((w) => <li key={w}>{w}</li>)}
      </ul>
    </main>
  );
}
