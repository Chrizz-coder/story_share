import Studio from "./Studio";
import { Header } from "@/components/Frame";
import { Kind, kinds } from "@/lib/stories";
export default function Page({
  searchParams,
}: {
  searchParams: { type?: Kind; draft?: string };
}) {
  const { type, draft } = searchParams;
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
