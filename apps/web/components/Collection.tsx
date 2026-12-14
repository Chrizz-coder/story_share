import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { collection, kinds } from "@/lib/stories";
import s from "./Collection.module.css";
export default function Collection({ gallery = false }: { gallery?: boolean }) {
  const Heading = gallery ? "h1" : "h2";
  return (
    <section className={"wrap section " + s.collection}>
      <span className="label">The collection</span>
      <Heading>
        Choose your <em>moment.</em>
      </Heading>
      <div className={s.shelf}>
        {kinds.map((key, i) => {
          const item = collection[key];
          return (
            <article key={key}>
              <Link
                className={s.image}
                href={"/demo/" + key}
                aria-label={"Play " + item.name}
              >
                <Image
                  src={"/art/" + key + ".webp"}
                  alt=""
                  fill
                  sizes={
                    i < 2
                      ? "(max-width: 800px) 90vw, (max-width: 1440px) 45vw, 615px"
                      : "(max-width: 800px) 90vw, (max-width: 1049px) 45vw, 400px"
                  }
                />
                <span>
                  <Play size={17} fill="currentColor" />
                </span>
              </Link>
              <span className="label">
                0{i + 1} &nbsp; / &nbsp; {item.kind}
              </span>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="row">
                <Link href={"/proposal/create?type=" + key}>
                  Use this story <ArrowUpRight size={16} />
                </Link>
                <Link href={"/demo/" + key}>Play demo</Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
