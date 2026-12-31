import type { Metadata } from "next";
import Link from "next/link";
import { certificates, jobs, links, profile, projects, studies, wins } from "@/content/profile";
import { ROW, rows, skills } from "@/content/skills";

export const metadata: Metadata = {
  title: "Sneha Singh on one page",
  alternates: { canonical: "/plain" },
  description: "Projects, experience and skills, without the 3D desk.",
};

export default function Plain() {
  return (
    <main className="plain">
      <Link className="label solid" href="/">Back to the desk</Link>
      <h1>{profile.name}</h1>
      <p className="lead">{profile.role}. I build whole products: Java and Spring Boot, React and Next.js, Postgres, and AI that gets checked.</p>
      <p className="row">
        <a href={`mailto:${links.email}`}>{links.email}</a>
        <a href={links.resume}>Résumé</a>
        <a href={links.linkedin}>LinkedIn</a>
        <a href={links.github}>GitHub</a>
      </p>

      <h2>Experience</h2>
      {jobs.map((j) => (
        <article key={j.place}>
          <h3>{j.title}, {j.place}</h3>
          <p><b>{j.when}.</b> {j.what}</p>
        </article>
      ))}

      <h2>Education</h2>
      {[...studies].reverse().map((e) => (
        <article key={e.title}>
          <h3>{e.title}</h3>
          <p>{e.place}, {e.when}. {e.score}.</p>
        </article>
      ))}

      <h2>Projects</h2>
      {projects.map((p) => (
        <article key={p.id}>
          <h3>{p.name}</h3>
          <p>{p.summary}</p>
          {p.facts.length > 0 && <ul>{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
          <p className="row">
            <span>{p.stack.join(", ")}</span>
            {p.live && <a href={p.live}>Live</a>}
            <a href={p.code}>Code</a>
          </p>
        </article>
      ))}

      <h2>Skills</h2>
      {rows.map((r, i) => (
        <p key={r.name}><b>{r.name}:</b> {skills.slice(i * ROW, (i + 1) * ROW).map((s) => s.name).join(", ")}</p>
      ))}
      <h2>Achievements</h2>
      <ul>{wins.map((w) => <li key={w}>{w}</li>)}</ul>
      <h2>Certificates</h2>
      <p>{certificates.join(", ")}</p>
    </main>
  );
}
