"use client";
import { collection, Story } from "@/lib/stories";
import { motion, useReducedMotion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { RotateCcw, ArrowRight } from "lucide-react";
import Link from "next/link";
import { request } from "@/lib/request";
import Film from "./Film";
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
    ...(template === "invitation" ? ["ticket"] : []),
    ...(photos.length ? ["photo"] : []),
    "note",
    ...(question ? ["question"] : []),
    "end",
  ];
  const [step, setStep] = useState(0);
  const [opening, unseal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answer, answered] = useState("");
  const [error, setError] = useState("");
  const reduce = useReducedMotion();
  const content = useRef<HTMLDivElement>(null);
  const replyId = useRef<string>();
  const current = chapters[step] || "end";
  function next() {
    setStep((n) => n + 1);
  }
  useEffect(() => {
    if (step) content.current?.focus();
  }, [step]);
  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(() => {
      unseal(false);
      setStep(1);
    }, 650);
    return () => clearTimeout(timer);
  }, [opening]);
  async function reply(yes: boolean) {
    setBusy(true);
    setError("");
    try {
      if (link && mode === "Gift") {
        replyId.current ??= Array.from(
          crypto.getRandomValues(new Uint8Array(16)),
          (byte) => byte.toString(16).padStart(2, "0"),
        ).join("");
        await request(
          "mutation($id:ID!,$yes:Boolean!,$replyId:ID!){respond(id:$id,yes:$yes,replyId:$replyId)}",
          { id: link, yes, replyId: replyId.current },
        );
      }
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
        {birthday && step === 1 && !reduce && (
          <div className={s.stars} aria-hidden="true">
            {Array.from({ length: 28 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: (i % 6) * 0.07 + "s",
                }}
              >
                ✦
              </i>
            ))}
          </div>
        )}
        <motion.div
          role="group"
          aria-label={card.name}
          tabIndex={-1}
          ref={content}
          className={s.scene}
          key={step}
          initial={reduce || step === 0 ? false : { opacity: 0, y: 16 }}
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
                data-opening={opening}
                onClick={() => {
                  if (reduce || opening) {
                    unseal(false);
                    next();
                  } else unseal(true);
                }}
              >
                <img
                  className={s.art}
                  src={"/art/" + template + ".webp"}
                  alt=""
                />
                <span className="btn">
                  {opening ? "Continue" : card.action}
                </span>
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
          {current === "ticket" && (
            <>
              <article className={s.ticket}>
                <span>ADMIT TWO</span>
                <h2>{story.eventTitle || "Your event"}</h2>
                <time>
                  {story.eventTime?.replace("T", " · ") || "Date and time"}
                </time>
                <p>{story.venue || "Your location"}</p>
                <small>Local time at the venue</small>
              </article>
              <button className="btn" onClick={next}>
                Open message
              </button>
            </>
          )}
          {current === "photo" && (
            <>
              <Film photos={photos} sender={senderName} done={next} />
            </>
          )}
          {current === "note" && (
            <>
              <article className={s.letter}>
                <h2>
                  {birthday ? "Happy birthday, " : "Dear "}
                  {nickname && birthday ? nickname : recipientName}
                </h2>
                {birthday && age && <p>Celebrating {age} years of you.</p>}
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
                {birthday
                  ? "Happy birthday"
                  : template === "thanks"
                    ? "Thank you"
                    : template === "invitation"
                      ? "Until next time"
                      : "For you"}
                , <em>{recipientName}.</em>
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
              Create yours →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
