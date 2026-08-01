"use client";

import SortVisualizer from "@/components/SortVisualizer";
import { useUi } from "@/components/ui";
import { T } from "@/lib/i18n";

export default function Home() {
  const { lang } = useUi();
  const t = T[lang];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header>
        <span className="inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
          {t.badge}
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.h1pre}
          <span className="text-accent">{t.h1accent}</span>
        </h1>
        <p className="mt-3 max-w-2xl text-muted">{t.lead}</p>
      </header>

      <section className="mt-10">
        <SortVisualizer />
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-semibold">{t.oneImplTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.oneImplBody}</p>
      </section>
    </main>
  );
}
