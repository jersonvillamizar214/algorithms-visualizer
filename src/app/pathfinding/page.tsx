"use client";

import PathfindingGrid from "@/components/PathfindingGrid";
import { useUi } from "@/components/ui";
import { T } from "@/lib/i18n";

export default function PathfindingPage() {
  const { lang } = useUi();
  const t = T[lang];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{t.graphsTitle}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t.graphsLead}</p>

      <section className="mt-8">
        <PathfindingGrid />
      </section>
    </main>
  );
}
