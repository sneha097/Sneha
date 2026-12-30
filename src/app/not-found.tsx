import Link from "next/link";

export default function NotFound() {
  return (
    <main className="plain">
      <h1>Nothing on this part of the desk.</h1>
      <p className="lead">The page you wanted isn&apos;t here. Maybe it rolled under the almirah.</p>
      <p className="row"><Link className="label solid" href="/">Back to the desk</Link></p>
    </main>
  );
}
