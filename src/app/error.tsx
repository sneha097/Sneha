"use client";
import Link from "next/link";

export default function Broken({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="plain">
      <h1>Somebody spilled the chai.</h1>
      <p className="lead">Something broke on this page. The plain page has everything too.</p>
      <p className="row">
        <button className="label solid" onClick={reset}>Try again</button>
        <Link className="label" href="/plain">Open the plain page</Link>
      </p>
    </main>
  );
}
