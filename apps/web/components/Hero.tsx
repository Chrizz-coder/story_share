"use client";
import { useState } from "react";
import { ArrowRight, ArrowLeft, Play } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { kinds, collection } from "@/lib/stories";
import s from "./Hero.module.css";
export default function Hero() {
  const [index, set] = useState(0);
  const current = kinds[index];
  const demo = "/demo/" + current;
  return (
    <section className={s.hero}>
      <div className={"wrap " + s.inner}>
        <div className={s.copy}>
          <div className="label">Digital gifting studio</div>
          <h1>
            Some feelings
            <br />
            deserve more
            <br />
            <em>than a text.</em>
          </h1>
          <p>
            Turn your words, photos and music into a little film made just for
            them.
          </p>
          <div className="row">
            <Link className="btn" href="/proposal/create">
              Create a story <ArrowRight size={18} />
            </Link>
            <Link className={s.play} href={demo}>
              <Play size={16} fill="currentColor" /> Watch a demo
            </Link>
          </div>
        </div>
        <div className={s.stage}>
          <Link
            key={current}
            className={s.art}
            href={demo}
            aria-label={"Play " + collection[current].name}
          >
            <Image
              priority
              fill
              sizes="(max-width: 760px) 120vw, (max-width: 1440px) 65vw, 910px"
              src={"/art/" + current + ".webp"}
              alt=""
            />
          </Link>
          <div className={s.controls}>
            <button
              aria-label="Previous experience"
              className="icon"
              onClick={() => set((index + kinds.length - 1) % kinds.length)}
            >
              <ArrowLeft size={18} />
            </button>
            <span aria-live="polite">
              0{index + 1} &nbsp; / &nbsp; {collection[current].name}
            </span>
            <button
              aria-label="Next experience"
              className="icon"
              onClick={() => set((index + 1) % kinds.length)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
