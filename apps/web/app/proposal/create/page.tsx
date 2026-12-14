import Studio from "./Studio";
import { Header } from "@/components/Frame";
import { Kind, kinds } from "@/lib/stories";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: Kind; draft?: string }>;
}) {
  const { type, draft } = await searchParams;
  return (
    <>
      <Header />
      <main>
        <Studio
          key={draft || type || "new"}
          initial={type && kinds.includes(type) ? type : "romantic"}
          draft={draft}
        />
      </main>
    </>
  );
}
