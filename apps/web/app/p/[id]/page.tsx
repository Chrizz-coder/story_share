"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { fields, request } from "@/lib/request";
import { kinds, Story } from "@/lib/stories";
import Player from "@/components/Player";

import {useParams} from "next/navigation";
export default function Recipient(){ const {id}=useParams<{id:string}>();
  const [story, set] = useState<Story>();
  const [error, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    set(undefined);
    fail(false);
    request<Story>("query($id:ID!){story(id:$id){" + fields + "}}", { id })
      .then((result) => {
        if (!active) return;
        if (!kinds.includes(result.template)) throw Error();
        set(result);
        try {
          const key = "visit:" + id;
          let visit = sessionStorage.getItem(key);
          if (!visit) {
            visit = crypto.randomUUID();
            sessionStorage.setItem(key, visit);
          }
          request(
            "mutation($id:ID!,$visit:String!){recordView(id:$id,visit:$visit)}",
            { id, visit },
          ).catch(() => {});
        } catch {
          /* Viewing does not require tab storage. */
        }
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);
  return (
    <main>
      {story ? (
        <Player key={id} story={story} mode="Gift" link={id} />
      ) : (
        <div className="wrap section center stack">
          {error ? (
            <>
              <h1>Story unavailable</h1>
              <p>Check your connection or ask the sender for a new link.</p>
              <div>
                <button className="btn" onClick={() => retry(attempt + 1)}>
                  Try again
                </button>
              </div>
              <Link href="/">Back to StoryShare</Link>
            </>
          ) : (
            <p role="status">Opening your gift…</p>
          )}
        </div>
      )}
    </main>
  );
}
