"use client";

import { useMemo, useState } from "react";
import { buildCurves, referenceCurve, type Distribution } from "@/lib/benchmark";
import { useUi } from "./ui";
import { T } from "@/lib/i18n";

const SIZES = [50, 100, 200, 300, 400, 500, 600, 800, 1000];

// Categorical palette, assigned in fixed order — a series keeps its colour no
// matter which ones are switched off.
const COLORS: Record<string, string> = {
  bubble: "#3987e5",
  insertion: "#199e70",
  selection: "#c98500",
  merge: "#9085e9",
  quick: "#e66767",
};

const W = 720;
const H = 320;
const PAD = { top: 16, right: 16, bottom: 34, left: 56 };

export default function ComplexityChart() {
  const { lang } = useUi();
  const t = T[lang];
  const [distribution, setDistribution] = useState<Distribution>("random");
  const [hidden, setHidden] = useState<Set<string>>(new Set());

  // Every point here is a real measurement: the generator was run and its
  // operations counted. Nothing is extrapolated from a formula.
  const curves = useMemo(() => buildCurves(SIZES, distribution), [distribution]);
  const shown = curves.filter((c) => !hidden.has(c.id));

  const maxOps = Math.max(
    ...shown.flatMap((c) => c.points.map((p) => p.operations)),
    1
  );

  const anchorOps =
    curves.find((c) => c.id === "bubble")?.points.at(-1)?.operations ?? maxOps;
  const references = [
    { label: "n²", points: referenceCurve("n²", SIZES, 1000, anchorOps) },
    { label: "n log n", points: referenceCurve("n log n", SIZES, 1000, anchorOps / 40) },
  ];

  const x = (n: number) =>
    PAD.left + ((n - SIZES[0]) / (SIZES.at(-1)! - SIZES[0])) * (W - PAD.left - PAD.right);
  const y = (ops: number) =>
    H - PAD.bottom - (ops / maxOps) * (H - PAD.top - PAD.bottom);

  const line = (points: { n: number; operations: number }[]) =>
    points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.n).toFixed(1)} ${y(p.operations).toFixed(1)}`)
      .join(" ");

  const toggle = (id: string) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {(["random", "sorted", "reversed"] as Distribution[]).map((d) => (
            <button
              key={d}
              onClick={() => setDistribution(d)}
              className={`rounded-md px-3 py-1.5 text-xs transition ${
                distribution === d
                  ? "bg-accent font-medium text-accent-ink"
                  : "border border-line text-muted hover:bg-hover"
              }`}
            >
              {d === "random" ? t.random : d === "sorted" ? t.sortedIn : t.reversed}
            </button>
          ))}
        </div>
        <span className="text-xs text-dim">{t.opsCounted}</span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-5 w-full" role="img" aria-label="Operaciones frente al tamaño de entrada">
        {/* gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={PAD.left}
            y1={y(maxOps * t)}
            x2={W - PAD.right}
            y2={y(maxOps * t)}
            stroke="var(--border)"
            strokeWidth="1"
          />
        ))}
        {[0, 0.5, 1].map((t) => (
          <text
            key={t}
            x={PAD.left - 8}
            y={y(maxOps * t) + 4}
            textAnchor="end"
            fill="var(--dim)"
            fontSize="11"
          >
            {maxOps * t >= 1000
              ? `${Math.round((maxOps * t) / 1000)}K`
              : Math.round(maxOps * t)}
          </text>
        ))}

        {/* reference curves — the shapes the measurements are compared against */}
        {references.map((r) => (
          <g key={r.label}>
            <path
              d={line(r.points)}
              fill="none"
              stroke="var(--dim)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text
              x={x(SIZES.at(-1)!) - 4}
              y={y(r.points.at(-1)!.operations) - 6}
              textAnchor="end"
              fill="var(--dim)"
              fontSize="11"
              fontStyle="italic"
            >
              {r.label}
            </text>
          </g>
        ))}

        {/* measured curves */}
        {shown.map((curve) => (
          <g key={curve.id}>
            <path
              d={line(curve.points)}
              fill="none"
              stroke={COLORS[curve.id]}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle
              cx={x(curve.points.at(-1)!.n)}
              cy={y(curve.points.at(-1)!.operations)}
              r="4"
              fill={COLORS[curve.id]}
              stroke="var(--surface)"
              strokeWidth="2"
            />
          </g>
        ))}

        {/* x axis */}
        <line
          x1={PAD.left}
          y1={H - PAD.bottom}
          x2={W - PAD.right}
          y2={H - PAD.bottom}
          stroke="var(--border-2)"
          strokeWidth="1"
        />
        {[SIZES[0], 500, SIZES.at(-1)!].map((n) => (
          <text
            key={n}
            x={x(n)}
            y={H - PAD.bottom + 18}
            textAnchor="middle"
            fill="var(--dim)"
            fontSize="11"
          >
            n={n}
          </text>
        ))}
      </svg>

      {/* legend — identity never rests on colour alone */}
      <div className="mt-4 flex flex-wrap gap-2">
        {curves.map((curve) => {
          const off = hidden.has(curve.id);
          const last = curve.points.at(-1)!;
          return (
            <button
              key={curve.id}
              onClick={() => toggle(curve.id)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition ${
                off
                  ? "border-line text-dim"
                  : "border-line-2 text-muted hover:bg-hover"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: off ? "var(--dim)" : COLORS[curve.id] }}
              />
              {curve.name}
              {!off && (
                <span className="tabular-nums text-dim">
                  {last.operations >= 1000
                    ? `${Math.round(last.operations / 1000)}K`
                    : last.operations}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
