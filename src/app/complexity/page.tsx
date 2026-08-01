"use client";

import ComplexityChart from "@/components/ComplexityChart";
import { useUi } from "@/components/ui";
import { T } from "@/lib/i18n";

export default function ComplexityPage() {
  const { lang } = useUi();
  const t = T[lang];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{t.bigOTitle}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t.bigOLead}</p>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-6">
        <ComplexityChart />
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-semibold">{t.standsOutTitle}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            {t.standsOut.map((li, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {li}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-semibold">{t.interviewTitle}</h2>
          {t.interview.map((p, i) => (
            <p key={i} className="mt-3 text-sm text-muted">
              {p}
            </p>
          ))}
        </div>
      </section>
    </main>
  );
}
