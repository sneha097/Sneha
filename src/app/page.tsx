import { Dock } from "@/components/Dock";
import { Nav } from "@/components/Nav";
import { SnehAI } from "@/components/SnehAI";
import { Stage } from "@/components/Stage";
import { Words } from "@/components/Words";
import { chapters } from "@/content/chapters";
import { profile } from "@/content/profile";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Stage />
      <Nav />
      <main>
        <h1 className="sr">{profile.headline}</h1>
        <Words />
        {chapters.map((c) => (
          <div key={c.id} id={c.id} style={{ height: `${c.length * 100}lvh` }} />
        ))}
      </main>
      <SnehAI />
      <Dock />
    </>
  );
}
