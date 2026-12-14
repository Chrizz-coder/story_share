"use client";
import { useState, useEffect } from "react";
import { Copy, Share2 } from "lucide-react";
export default function Share({ id }: { id: string }) {
  const [url, set] = useState(""),
    [status, info] = useState("");
  useEffect(() => set(location.origin + "/p/" + id), [id]);
  async function send(native: boolean) {
    try {
      if (native && navigator.share) {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      info("Link copied.");
    } catch {
      info("Select the link above and copy it manually.");
    }
  }
  return (
    <div className="stack">
      <label>
        Recipient link
        <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
      </label>
      <div className="row">
        <button className="btn" onClick={() => send(false)}>
          <Copy size={16} /> Copy link
        </button>
        <button className="btn outline" onClick={() => send(true)}>
          <Share2 size={16} /> Share
        </button>
      </div>
      <p role="status">
        {status || "Anyone with this link can open the story."}
      </p>
    </div>
  );
}
