"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap section center stack">
      <h1>Something went wrong</h1>
      <button onClick={reset}>Try again</button>
      <a href="/">Return home</a>
    </main>
  );
}
