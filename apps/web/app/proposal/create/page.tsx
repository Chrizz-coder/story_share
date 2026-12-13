import { Header } from "@/components/Frame";
import Player from "@/components/Player";
import { sample } from "@/lib/stories";
export default function Create() {
  return (
    <>
      <Header />
      <main
        className="wrap section"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))",
          gap: 50,
        }}
      >
        <div className="stack">
          <div className="label">Studio · 01 / 05</div>
          <h1>
            Choose a <em>story.</em>
          </h1>
          <h3>The Sealed Letter</h3>
          <h3>The Midnight Wish</h3>
        </div>
        <Player story={sample("romantic")} mode="Preview" />
      </main>
    </>
  );
}
