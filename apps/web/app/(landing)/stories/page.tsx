"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Account from "@/components/Account";
import Share from "@/components/Share";
import { collection, Kind } from "@/lib/stories";
import { request, statusFields } from "@/lib/request";
import Link from "next/link";
import Image from "next/image";
import s from "./stories.module.css";

type Row = {
  id: string;
  template: Kind;
  recipientName: string;
  publicId?: string;
  checkoutStarted: boolean;
  viewCount: number;
  response?: string;
  question?: string;
};
export default function Stories() {
  const { status } = useSession();
  const [rows, set] = useState<Row[]>([]),
    [loaded, done] = useState(false),
    [error, fail] = useState(false),
    [more, show] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    if (status === "authenticated") read();
    else {
      set([]);
      done(false);
    }
    async function read() {
      try {
        const data = await page();
        if (active) {
          set(data);
          done(true);
          show(data.length === 20);
          fail(false);
        }
      } catch {
        if (active) fail(true);
      }
    }
    return () => {
      active = false;
    };
  }, [status, attempt]);
  function page(before?: string) {
    return request<Row[]>(
      "query($before:ID){myStories(before:$before){" +
        statusFields +
        " recipientName template question}}",
      { before },
    );
  }
  async function remove(id: string) {
    if (!confirm("Permanently delete this unpublished draft?")) return;
    try {
      await request("mutation($id:ID!){deleteDraft(id:$id)}", { id });
      set(rows.filter((r) => r.id !== id));
    } catch {
      fail(true);
    }
  }
  return (
    <div className={"wrap section stack " + s.library}>
      <div className={s.top}>
        <div>
          <span className="label">Private collection</span>
          <h1>
            My <em>stories.</em>
          </h1>
        </div>
        <Account />
      </div>
      {status === "authenticated" && (
        <>
          {error && (
            <div role="alert">
              Could not update your collection.{" "}
              <button onClick={() => retry(attempt + 1)}>Reload</button>
            </div>
          )}
          {!loaded && !error && <p role="status">Loading stories…</p>}
          {loaded && !rows.length && (
            <div className="stack">
              <h2>Your first story starts here.</h2>
              <p>Save a draft in the studio to return to it here.</p>
              <div>
                <Link href="/proposal/create" className="btn">
                  Create a story
                </Link>
              </div>
            </div>
          )}
          {rows.map((row) => (
            <article key={row.id}>
              <Image
                src={"/art/" + row.template + ".webp"}
                alt=""
                width={155}
                height={155}
              />
              <div className="stack">
                <div>
                  <span className="label">
                    {row.publicId
                      ? "Published · Paid"
                      : row.checkoutStarted
                        ? "Checkout started"
                        : "Draft"}
                  </span>
                  <h2>For {row.recipientName}</h2>
                  <p>{collection[row.template].name}</p>
                </div>
                {row.publicId && (
                  <p>
                    {row.viewCount} {row.viewCount === 1 ? "open" : "opens"}{" "}
                    {row.question
                      ? " · " + (row.response || "Awaiting answer")
                      : ""}
                  </p>
                )}
                <div className="row">
                  <Link
                    className="btn outline"
                    href={"/proposal/create?draft=" + row.id}
                  >
                    {row.publicId
                      ? "Preview"
                      : row.checkoutStarted
                        ? "Check payment"
                        : "Edit draft"}
                  </Link>
                  {!row.checkoutStarted && !row.publicId && (
                    <button onClick={() => remove(row.id)}>Delete draft</button>
                  )}
                </div>
              </div>
              {row.publicId && <Share id={row.publicId} />}
            </article>
          ))}
          {more && (
            <button
              onClick={async () => {
                try {
                  const next = await page(rows.at(-1)?.id);
                  set([...rows, ...next]);
                  show(next.length === 20);
                } catch {
                  fail(true);
                }
              }}
            >
              Load older stories
            </button>
          )}
        </>
      )}
    </div>
  );
}
