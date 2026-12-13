"use client";
import { collection, Story } from "@/lib/stories";
import { motion, useReducedMotion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { RotateCcw, ArrowRight } from "lucide-react";
import Link from "next/link";
import { request } from "@/lib/request";
import Sound from "./Sound";
import s from "./Player.module.css";

type Props = { story: Story; mode: "Demo" | "Preview" | "Gift"; link?: string };
export default function Player({ story, mode, link }: Props) {
  const {
    template,
    recipientName,
    senderName,
    customMessage,
    age,
    nickname,
    photos,
    question,
  } = story;
  const card = collection[template],
    birthday = template === "birthday";
  const chapters = [
    "open",
    ...(birthday ? ["wish"] : []),
    ...(photos.length ? ["photo"] : []),
    "note",
    ...(question ? ["question"] : []),
    "end",
  ];
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [answer, answered] = useState("");
  const [error, setError] = useState("");
  const reduce = useReducedMotion();
  const content = useRef<HTMLDivElement>(null);
  const current = chapters[step] || "end";
  function next() {
    setStep((n) => n + 1);
  }
  useEffect(() => {
    if (step) content.current?.focus({ preventScroll: true });
  }, [step]);
  async function reply(yes: boolean) {
    setBusy(true);
    setError("");
    try {
      if (link && mode === "Gift")
        await request(
          "mutation($id:ID!,$yes:Boolean!){respond(id:$id,yes:$yes)}",
          { id: link, yes },
        );
      answered(yes ? "Yes" : "No");
      next();
    } catch {
      setError(
        "Could not save your answer. Check your connection or ask the sender if this link has already been answered.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={s.frame}>
      <div
        className={s.canvas}
        data-kind={template}
        data-theme={story.theme}
        data-mode={mode}
      >
        <div className={s.controls}>
          {mode === "Preview" ? (
            <span>Preview</span>
          ) : (
            <Link href="/">StoryShare</Link>
          )}
          <span>
            {mode === "Demo" ? "Demo · " : ""}
            {card.name}
          </span>
          <Sound music={story.music} />
        </div>
        <motion.div
          role="group"
          aria-label={card.name}
          tabIndex={-1}
          ref={content}
          className={s.scene}
          key={step}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48 }}
        >
          {current === "open" && (
            <>
              <div className="label">From {senderName}</div>
              <h1>
                For <em>{recipientName}</em>
              </h1>
              <button
                aria-label={card.action}
                className={s.open}
                onClick={next}
              >
                <img
                  className={s.art}
                  src={"/art/" + template + ".webp"}
                  alt=""
                />
                <span className="btn">{card.action}</span>
              </button>
            </>
          )}
          {current === "wish" && (
            <>
              <h1>
                Make a <em>wish.</em>
              </h1>
              <button onClick={next} className={s.wish}>
                <span aria-hidden="true" />
                Blow out the candle
              </button>
              <button onClick={next}>Skip</button>
            </>
          )}
          {current === "photo" && (
            <>
              <figure className={s.print}>
                <img
                  src={photos[0].src}
                  alt={photos[0].caption || "A memory from " + senderName}
                />
                <figcaption>{photos[0].caption}</figcaption>
              </figure>
              <button className="btn" onClick={next}>
                Read the note
              </button>
            </>
          )}
          {current === "note" && (
            <>
              <article className={s.letter}>
                <h2>
                  {birthday
                    ? "Happy " + (age ? age + "! " : "birthday, ")
                    : "Dear "}
                  {nickname && birthday ? nickname : recipientName}
                </h2>
                <p>{customMessage}</p>
                <em>— {senderName}</em>
              </article>
              <button className="btn" onClick={next}>
                Continue <ArrowRight size={16} />
              </button>
            </>
          )}
          {current === "question" && (
            <>
              <h1>{question}</h1>
              {answer ? (
                <button className="btn" onClick={next}>
                  Continue
                </button>
              ) : (
                <>
                  <p>
                    {link
                      ? "Your answer goes to " +
                        senderName +
                        ". You can answer once."
                      : "Try either choice. No answer will be sent."}
                  </p>
                  <div className="row">
                    <button
                      disabled={busy}
                      className="btn"
                      onClick={() => reply(true)}
                    >
                      Yes
                    </button>
                    <button
                      className="btn"
                      disabled={busy}
                      onClick={() => reply(false)}
                    >
                      No
                    </button>
                  </div>
                  {error && (
                    <p className="error" role="alert">
                      {error}
                    </p>
                  )}
                  <button disabled={busy} onClick={next}>
                    Skip for now
                  </button>
                </>
              )}
            </>
          )}
          {current === "end" && (
            <>
              <div className="label">
                {answer
                  ? (link ? "Answer sent" : "Preview answer") + " · " + answer
                  : "With love"}
              </div>
              <h1>
                {birthday ? "Happy birthday" : "For you"},{" "}
                <em>{recipientName}.</em>
              </h1>
              <p>From {senderName}</p>
              <button
                className="btn outline"
                onClick={() => {
                  setStep(0);
                  setError("");
                }}
              >
                <RotateCcw size={16} /> Replay
              </button>
            </>
          )}
        </motion.div>
        <div className={s.controls}>
          <span>
            {step + 1} &nbsp; / &nbsp; {chapters.length}
          </span>
          {mode === "Demo" && (
            <Link href={"/proposal/create?type=" + template}>
              Create yours ↗
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
