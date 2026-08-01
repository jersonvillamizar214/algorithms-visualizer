"use client";

import { useUi } from "@/components/ui";
import { T } from "@/lib/i18n";

export default function StructuresPage() {
  const { lang } = useUi();
  const t = T[lang];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{t.structuresTitle}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t.structuresLead}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {t.structures.map((s) => (
          <section key={s.name} className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-semibold text-fg">{s.name}</h2>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              {s.ops.map(([op, complexity]) => (
                <span key={op} className="flex items-baseline gap-1.5 text-xs">
                  <span className="text-dim">{op}</span>
                  <code className="font-mono text-accent">{complexity}</code>
                </span>
              ))}
            </div>

            <p className="mt-4 text-sm text-muted">{s.use}</p>

            <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-500 dark:text-rose-200/80">
              <strong className="text-rose-500 dark:text-rose-300">{t.theTrap}</strong>
              {s.gotcha}
            </p>
          </section>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-semibold">{t.testedTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.testedBody}</p>
      </section>
    </main>
  );
}
