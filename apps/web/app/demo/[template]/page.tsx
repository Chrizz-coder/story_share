import { notFound } from "next/navigation";
import Player from "@/components/Player";
import { Kind, kinds, sample } from "@/lib/stories";
export default function Demo({ params }: { params: { template: Kind } }) {
  if (!kinds.includes(params.template)) notFound();
  return (
    <main>
      <Player story={sample(params.template)} mode="Demo" />
    </main>
  );
}
