"use client";

import Link from "next/link";
import { Controls, useUi } from "./ui";
import { T } from "@/lib/i18n";

export default function NavBar() {
  const { lang } = useUi();
  const t = T[lang];
  const links = [
    { href: "/", label: t.nav.sorting },
    { href: "/complexity", label: t.nav.bigO },
    { href: "/pathfinding", label: t.nav.graphs },
    { href: "/structures", label: t.nav.structures },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent font-mono text-xs font-bold text-accent-ink">
            O(n)
          </span>
          <span>Algorithms</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-muted transition hover:bg-hover hover:text-fg"
            >
              {l.label}
            </Link>
          ))}
          <span className="ml-1"><Controls /></span>
        </div>
      </nav>
    </header>
  );
}
