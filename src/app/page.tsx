import { SnehAI } from "@/components/SnehAI";
import { Stage } from "@/components/Stage";
import { Tour } from "@/components/Tour";
import { Words } from "@/components/Words";
import { chapters } from "@/content/chapters";
import { links, profile, projects } from "@/content/profile";

export default function Home() {
  return (
    <>
      <Stage />
      <header>
        <a href="#hello" className="label name">
          {profile.name}
          <span>{profile.role}</span>
        </a>
        <nav>
          <Tour />
          <a className="label" href="/plain">Plain page</a>
          <a className="label solid" href={links.resume} target="_blank" rel="noopener">Résumé</a>
        </nav>
      </header>
      <main>
        <h1 className="sr">{profile.headline}</h1>
        <Words />
        {chapters.map((c) => (
          <section key={c.id} id={c.id} aria-label={c.title} style={{ height: `${c.length * 100}lvh` }} />
        ))}
        <ul className="sr">
          {projects.map((p) => (
            <li key={p.id}>
              <a href={p.live}>{p.name}</a>: {p.summary}
            </li>
          ))}
        </ul>
      </main>
      <SnehAI />
    </>
  );
}
