"use client";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { ArrowRight, Eye, X, Check } from "lucide-react";
import { collection, kinds, Kind, Story } from "@/lib/stories";
import { request, fields, statusFields } from "@/lib/request";
import { compressImage } from "@/lib/utils/image";
import Account from "@/components/Account";
import Player from "@/components/Player";
import Checkout from "@/components/Checkout";
import Share from "@/components/Share";
import s from "./create.module.css";

const titles = [
  "Choose a story",
  "Who is it for?",
  "Write your note",
  "Set the mood",
  "Review your gift",
  "Publish your gift",
];
const blank = (template: Kind): Story => ({
  template,
  senderName: "",
  recipientName: "",
  customMessage: "",
  photos: [],
  music: "nocturne",
  theme: "midnight",
});
const recovery = "storyshare-signin";
export default function Studio({
  initial,
  draft,
}: {
  initial: Kind;
  draft?: string;
}) {
  const { status } = useSession();
  const [story, edit] = useState<Story>(() => blank(initial));
  const [id, setId] = useState(draft),
    [link, setLink] = useState("");
  const [step, go] = useState(0),
    [error, fail] = useState(""),
    [loading, load] = useState(!!draft),
    [busy, setBusy] = useState(false);
  const [full, expand] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const { template, recipientName, senderName, customMessage, photos } = story;
  const item = collection[template];
  const film = template === "memory";
  const invite = template === "invitation";
  function patch(value: Partial<Story>) {
    edit((old) => ({ ...old, ...value }));
    fail("");
  }
  function move(to: number) {
    go(to);
    fail("");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    let active = true;
    if (!draft) {
      try {
        const json = sessionStorage.getItem(recovery);
        if (json && status === "authenticated") {
          sessionStorage.removeItem(recovery);
          const cached = JSON.parse(json);
          if (Date.now() - cached.at < 600000) {
            edit(cached.story);
            go(4);
          }
        }
      } catch {}
      return;
    }
    if (status !== "authenticated") return;
    request<Story & { id: string; checkoutStarted: boolean; publicId: string }>(
      "query($id:ID!){myStory(id:$id){" + fields + " " + statusFields + "}}",
      { id: draft },
    )
      .then((row) => {
        if (!active) return;
        const data = JSON.parse(
          JSON.stringify(row, (key, value) =>
            [
              "__typename",
              "id",
              "checkoutStarted",
              "shareUnlocked",
              "viewCount",
              "response",
              "publicId",
            ].includes(key)
              ? undefined
              : value,
          ),
        );
        edit(data);
        setLink(row.publicId);
        go(row.checkoutStarted ? 5 : 4);
        load(false);
      })
      .catch(() => {
        if (active)
          fail(
            "Could not load this private draft. Check your account or connection.",
          );
      });
    return () => {
      active = false;
    };
  }, [draft, status]);
  async function upload(files: FileList) {
    setBusy(true);
    fail("");
    try {
      const batch = Array.from(files);
      if (film && batch.length + photos.length > 6)
        return fail("Choose up to six photos.");
      const next = film ? [...photos] : [];
      for (const file of batch) {
        if (
          file.size > 8000000 ||
          !["image/png", "image/jpeg", "image/webp"].includes(file.type)
        )
          throw Error();
        const src = await compressImage(file, 1100, 1100);
        if (src.length > 560000) throw Error();
        next.push({ src, caption: "" });
      }
      patch({ photos: next });
    } catch {
      fail("Choose a valid JPG, PNG or WebP under 8 MB. Try a smaller image.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    setBusy(true);
    fail("");
    try {
      const result = await request<{ id: string }>(
        "mutation($id:ID,$input:ProposalInput!){saveStory(id:$id,input:$input){id}}",
        { id, input: story },
      );
      setId(result.id);
      move(5);
    } catch {
      fail(
        "Unable to save. Check the details and your connection, then retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  function advance() {
    if (
      step === 1 &&
      story.age != null &&
      (!Number.isInteger(story.age) || story.age < 1 || story.age > 130)
    )
      return fail("Enter an age between 1 and 130.");
    if (step === 1 && (!recipientName.trim() || !senderName.trim()))
      return fail("Enter both names.");
    if (step === 2 && film && !photos.length)
      return fail("Select at least one photograph.");
    if (
      step === 1 &&
      invite &&
      (!story.eventTitle?.trim() || !story.venue?.trim() || !story.eventTime)
    )
      return fail("Enter the event, date, time and location.");
    if (step === 2 && !customMessage.trim())
      return fail("Write a message first.");
    move(step + 1);
  }
  const preview = (
    <Player
      key={template + photos.length + !!story.question}
      story={{
        ...story,
        question: invite ? "Will you join me?" : story.question?.trim(),
        recipientName: recipientName || "Someone special",
        senderName: senderName || "You",
        customMessage: customMessage || "Your words will appear here.",
      }}
      mode="Preview"
    />
  );
  if ((draft || id) && status !== "authenticated")
    return (
      <div className="wrap section">
        <Account />
      </div>
    );
  if (loading)
    return (
      <div className="wrap section">
        <p role="status">{error || "Opening draft…"}</p>
        {error && <button onClick={() => location.reload()}>Try again</button>}
      </div>
    );
  return (
    <div className={"wrap " + s.studio}>
      <div className={s.editor}>
        <div className={s.top}>
          <span className="label">Studio · 0{step + 1} / 06</span>
          <button
            onClick={() => {
              expand(true);
              modal.current?.showModal();
            }}
          >
            <Eye size={17} /> Preview
          </button>
        </div>
        <progress aria-label="Creation progress" value={step + 1} max="6" />
        <h1>{titles[step]}</h1>
        <div className="stack">
          {step === 0 &&
            kinds.map((k) => (
              <button
                key={k}
                aria-pressed={k === template}
                className={s.choice}
                onClick={() => {
                  if (
                    k !== template &&
                    photos.length > 1 &&
                    !confirm(
                      "Switching stories keeps only the first photo. Continue?",
                    )
                  )
                    return;
                  if (k !== template)
                    patch({
                      template: k,
                      photos: k === "memory" ? photos : photos.slice(0, 1),
                      age: null,
                      nickname: null,
                      question: null,
                      venue: null,
                      eventTitle: null,
                      eventTime: null,
                    });
                }}
              >
                <Image
                  src={"/art/" + k + ".webp"}
                  alt=""
                  width={128}
                  height={128}
                />
                <span>
                  <small>{collection[k].kind}</small>
                  {collection[k].name}
                </span>
                {k === template && <Check size={20} />}
              </button>
            ))}
          {step === 1 && (
            <>
              <label>
                Recipient name
                <input
                  maxLength={60}
                  value={recipientName}
                  onChange={(e) => patch({ recipientName: e.target.value })}
                />
              </label>
              <label>
                Your name
                <input
                  maxLength={60}
                  value={senderName}
                  onChange={(e) => patch({ senderName: e.target.value })}
                />
              </label>
              {invite && (
                <>
                  <label>
                    Event title
                    <input
                      maxLength={100}
                      value={story.eventTitle || ""}
                      onChange={(e) => patch({ eventTitle: e.target.value })}
                    />
                  </label>
                  <label>
                    Date and time at the venue
                    <input
                      type="datetime-local"
                      value={story.eventTime || ""}
                      onChange={(e) => patch({ eventTime: e.target.value })}
                    />
                  </label>
                  <label>
                    Location
                    <input
                      maxLength={100}
                      value={story.venue || ""}
                      onChange={(e) => patch({ venue: e.target.value })}
                    />
                  </label>
                  <p>
                    The ticket shows local time at this location. No booking is
                    made.
                  </p>
                </>
              )}
              {template === "birthday" && (
                <>
                  <label>
                    Age (optional)
                    <input
                      type="number"
                      min={1}
                      max={130}
                      value={story.age ?? ""}
                      onChange={(e) =>
                        patch({
                          age: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                    />
                  </label>
                  <label>
                    Nickname (optional)
                    <input
                      maxLength={60}
                      value={story.nickname || ""}
                      onChange={(e) => patch({ nickname: e.target.value })}
                    />
                  </label>
                </>
              )}
            </>
          )}
          {step === 2 && (
            <>
              <label htmlFor="message">
                Message
                <textarea
                  aria-label="Message"
                  id="message"
                  rows={5}
                  maxLength={1200}
                  value={customMessage}
                  onChange={(e) => patch({ customMessage: e.target.value })}
                />
              </label>
              {template === "romantic" && (
                <label>
                  Yes or no question (optional)
                  <input
                    maxLength={100}
                    value={story.question || ""}
                    onChange={(e) => patch({ question: e.target.value })}
                  />
                </label>
              )}
              <label>
                {film ? "1–6 photos" : "Photo (optional)"} · JPG, PNG or WebP up
                to 8 MB
                <input
                  type="file"
                  multiple={film}
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={(e) => {
                    if (e.target.files?.length) upload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
              {photos.map((photo, i) => (
                <div className={s.photo} key={i}>
                  <img src={photo.src} alt="Selected photo" />
                  {film && (
                    <label>
                      Caption {i + 1}
                      <input
                        value={photo.caption}
                        maxLength={140}
                        onChange={(e) =>
                          patch({
                            photos: photos.map((x, j) =>
                              i === j ? { ...x, caption: e.target.value } : x,
                            ),
                          })
                        }
                      />
                    </label>
                  )}
                  <button
                    onClick={() =>
                      patch({ photos: photos.filter((_, j) => i !== j) })
                    }
                  >
                    Remove photo
                  </button>
                </div>
              ))}
            </>
          )}
          {step === 3 && (
            <>
              <label>
                Lighting
                <select
                  value={story.theme}
                  onChange={(e) => patch({ theme: e.target.value })}
                >
                  <option value="midnight">Midnight</option>
                  <option value="parchment">Candlelight</option>
                </select>
              </label>
              <label>
                Music
                <select
                  value={story.music}
                  onChange={(e) => patch({ music: e.target.value })}
                >
                  <option value="nocturne">Nocturne</option>
                  <option value="dawn">Dawn</option>
                  <option value="none">Silent</option>
                </select>
              </label>
              <p>Use the speaker in Preview to listen.</p>
            </>
          )}
          {step === 4 && (
            <>
              <h3>{item.name}</h3>
              <p>
                For {recipientName}, from {senderName}
              </p>
              <p>{customMessage}</p>
              <p>Free to save. Publish for ₹29.</p>
              {status === "authenticated" ? (
                <button className="btn" disabled={busy} onClick={save}>
                  {busy ? "Saving…" : "Save draft and continue"}
                </button>
              ) : (
                <Account
                  before={() =>
                    sessionStorage.setItem(
                      recovery,
                      JSON.stringify({ at: Date.now(), story }),
                    )
                  }
                />
              )}
            </>
          )}
          {step === 5 &&
            id &&
            (link ? <Share id={link} /> : <Checkout id={id} />)}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className={s.actions}>
            {step > 0 && step < 5 && (
              <button disabled={busy} onClick={() => move(step - 1)}>
                ← Back
              </button>
            )}
            {step < 4 && (
              <button disabled={busy} className="btn" onClick={advance}>
                Continue <ArrowRight size={17} />
              </button>
            )}
            {step === 5 && <a href="/stories">All my stories →</a>}
          </div>
        </div>
      </div>
      <aside className={s.preview}>{!full && preview}</aside>
      <dialog
        ref={modal}
        aria-label="Full preview"
        onClose={() => expand(false)}
      >
        <button
          className={s.close}
          aria-label="Close preview"
          onClick={() => modal.current?.close()}
        >
          <X size={18} /> Close preview
        </button>
        {full && preview}
      </dialog>
    </div>
  );
}
