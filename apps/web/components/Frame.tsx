"use client";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useState } from "react";
export function Logo() {
  return (
    <Link href="/" className="logo">
      <img alt="" src="/icon.svg" width="35" height="35" />
      StoryShare
    </Link>
  );
}
export function Header() {
  const [open, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="wrap bar">
        <Logo />
        <nav
          id="menu"
          aria-label="Main"
          className={open ? "opened" : ""}
          onClick={() => set(false)}
        >
          <Link href="/experiences">Experiences</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/#pricing">Pricing</Link>
          <Link className="smallOnly" href="/stories">
            My stories
          </Link>
        </nav>
        <div className="row">
          <Link className="desk" href="/stories">
            My stories
          </Link>
          <Link className="btn outline" href="/proposal/create">
            Create a story <ArrowUpRight size={16} />
          </Link>
          <button
            className="smallOnly icon"
            aria-label="Menu"
            aria-controls="menu"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Logo />
        <div className="row">
          {["contact", "privacy", "terms", "refund-policy"].map((p) => (
            <Link key={p} href={"/" + p}>
              {p.replace("-", " ")}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
