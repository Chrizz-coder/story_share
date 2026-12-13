"use client";
import { useState, useEffect } from "react";
import type { Story } from "@/lib/stories";
import s from "./Player.module.css";
export default function Film({
  photos,
  sender,
  done,
}: {
  photos: Story["photos"];
  sender: string;
  done: () => void;
}) {
  const [frame, show] = useState(0);
  const [auto, play] = useState(false);
  const photo = photos[frame];
  const last = frame === photos.length - 1;
  useEffect(() => {
    if (!auto || last) return;
    const timer = setTimeout(() => show(frame + 1), 4000);
    return () => clearTimeout(timer);
  }, [auto, frame, last]);
  return (
    <>
      <figure aria-live="polite" key={frame} className={s.print}>
        <img src={photo.src} alt={photo.caption || "A memory from " + sender} />
        <figcaption>{photo.caption}</figcaption>
      </figure>
      {photos.length > 1 && (
        <span className="label">
          Frame {frame + 1} of {photos.length}
        </span>
      )}
      <div className="row" style={{ justifyContent: "center" }}>
        {frame > 0 && (
          <button
            onClick={() => {
              play(false);
              show(frame - 1);
            }}
          >
            Previous
          </button>
        )}
        {last ? (
          <button className="btn" onClick={done}>
            Read the note
          </button>
        ) : (
          <>
            <button
              className="btn"
              onClick={() => {
                play(false);
                show(frame + 1);
              }}
            >
              Next photo
            </button>
            <button onClick={() => play(!auto)}>
              {auto ? "Pause" : "Autoplay"}
            </button>
          </>
        )}
      </div>
    </>
  );
}
