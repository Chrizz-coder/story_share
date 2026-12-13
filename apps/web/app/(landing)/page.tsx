import Hero from "@/components/Hero";
import Collection from "@/components/Collection";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import s from "./landing.module.css";
const steps = [
  ["Pick a story", "Open a demo to find the right feeling."],
  [
    "Make it yours",
    "Add a note, photos and a soundtrack. Play it through before you pay.",
  ],
  [
    "Share the surprise",
    "Publish once, then send the link in a message or a group chat.",
  ],
];
const faq = [
  [
    "Does the recipient need an account?",
    "No. Anyone with the published link can open the story. Send it only to people you trust.",
  ],
  [
    "Can I try it first?",
    "Yes. Play a demo or preview your own story in the studio for free. Sign in to save a draft and publish.",
  ],
  [
    "Can I change a story?",
    "You can edit a saved draft in My stories until you start checkout. Review the preview carefully before continuing.",
  ],
  [
    "Will the music play right away?",
    "They choose when to start the soundtrack and can mute it at any time.",
  ],
];
export default function Home() {
  return (
    <>
      <Hero />
      <Collection />
      <section id="how" className={"section " + s.steps}>
        <div className="wrap">
          <span className="label">How it works</span>
          <h2>
            From a thought to <em>a gift.</em>
          </h2>
          <div>
            {steps.map(([title, body], i) => (
              <article key={title}>
                <em>0{i + 1}</em>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="pricing" className={"wrap section " + s.pricing}>
        <div>
          <span className="label">Pricing</span>
          <h2>
            ₹29 <em>per story.</em>
          </h2>
          <p>
            Free to create and preview.
            <br />
            One payment to publish. No subscription.
          </p>
          <Link href="/proposal/create" className="btn outline">
            Start creating <ArrowRight size={18} />
          </Link>
        </div>
        <div>
          <h3>Common questions</h3>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={18} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className={"section center " + s.end}>
        <h2>
          Make a moment.
          <br />
          <em>Leave a memory.</em>
        </h2>
        <Link className="btn" href="/proposal/create">
          Create a story <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}
