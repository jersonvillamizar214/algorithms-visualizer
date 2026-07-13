import Link from "next/link";

const LINKS = [
  { href: "/", label: "Ordenamiento" },
  { href: "/complexity", label: "Big O" },
  { href: "/pathfinding", label: "Grafos" },
  { href: "/structures", label: "Estructuras" },
];

export default function NavBar() {
  return (
    <header className="border-b border-white/10 bg-slate-950/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500 font-mono text-xs font-bold text-slate-950">
            O(n)
          </span>
          <span>Algorithms</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
