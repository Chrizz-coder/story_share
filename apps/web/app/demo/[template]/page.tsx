import { notFound } from "next/navigation";
import Player from "@/components/Player";
import { Kind, kinds, sample } from "@/lib/stories";
export default async function Demo(props: { params: Promise<{ template: Kind }> }) { const params=await props.params;
  if (!kinds.includes(params.template)) notFound();
  return (
    <main>
      <Player story={sample(params.template)} mode="Demo" />
    </main>
  );
}
