import Link from "next/link";
export default function Missing() {
  return (
    <main className="wrap section center stack">
      <h1>Page not found</h1>
      <Link href="/">Return to StoryShare</Link>
    </main>
  );
}
