import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { links } from "@/content/profile";
import { stories, storyOf } from "@/content/work";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => stories.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = storyOf((await params).id);
  return s ? { title: `${s.name}, how I built it. Sneha Singh`, description: s.line, alternates: { canonical: `/work/${s.id}` } } : {};
}

/** One project in depth: the problem, the decisions and the proof. Two minutes to read. */
export default async function Work({ params }: Props) {
  const s = storyOf((await params).id);
  if (!s) notFound();
  const next = stories[(stories.indexOf(s) + 1) % stories.length];
  const outside = s.live?.href.startsWith("http");
  return (
    <main className="plain story">
      <p className="row screen">
        <Link className="label solid" href={s.id === "this-desk" ? "/" : `/#${s.id}`}>Back to the desk</Link>
        <Link href="/plain">Everything on one page</Link>
      </p>
      <h1>{s.name}</h1>
      <p className="lead">{s.line}</p>
      <p className="with">{s.when}. {s.stack.join(", ")}.</p>
      <p className="row">
        {s.live && <a className="label solid" href={s.live.href} target={outside ? "_blank" : undefined} rel="noopener">{s.live.label}</a>}
        <a className="label" href={s.code} target="_blank" rel="noopener">Read the code</a>
      </p>

      <ul className="numbers">{s.numbers.map((n) => <li key={n.small}><b>{n.big}</b> {n.small}</li>)}</ul>
      <p className="small">{s.numbersNote}</p>

      <h2>The problem</h2>
      <p>{s.problem}</p>
      <Picture {...s.pictures[0]} first />

      <h2>How it works</h2>
      <ol className="flow">{s.steps.map((t) => <li key={t.title}><b>{t.title}</b> {t.text}</li>)}</ol>
      {s.pictures[1] && <Picture {...s.pictures[1]} />}

      <h2>Decisions, and what they cost</h2>
      {s.choices.map((c) => (
        <article key={c.title}>
          <h3>{c.title}</h3>
          <p>{c.why}</p>
          <p><b>The cost:</b> {c.cost}</p>
        </article>
      ))}

      <h2>What went wrong</h2>
      <h3>{s.lesson.title}</h3>
      <p>{s.lesson.text}</p>

      <h2>What it can&apos;t do yet</h2>
      <ul>{s.limits.map((l) => <li key={l}>{l}</li>)}</ul>

      <p className="row end">
        <Link className="label solid" href={`/work/${next.id}`}>Next: {next.name}</Link>
        <a href={`mailto:${links.email}`}>Write to me</a>
      </p>
    </main>
  );
}

function Picture({ src, width, height, alt, say, first }: (typeof stories)[number]["pictures"][number] & { first?: boolean }) {
  return (
    <figure>
      {/* already sized and compressed by hand, so next/image has nothing to add */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={width} height={height} alt={alt} loading={first ? "eager" : "lazy"} decoding="async" />
      <figcaption>{say}</figcaption>
    </figure>
  );
}
