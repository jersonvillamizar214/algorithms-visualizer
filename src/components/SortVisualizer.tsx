"use client";

import { useEffect, useRef, useState } from "react";
import { ALGORITHMS, getAlgorithm, type Step } from "@/lib/sorting";
import { makeInput, type Distribution } from "@/lib/benchmark";
import { useUi } from "./ui";
import { T } from "@/lib/i18n";

const STEPS_PER_FRAME = [1, 4, 20]; // slow · normal · fast
const INITIAL_SIZE = 40;

export default function SortVisualizer() {
  const { lang } = useUi();
  const t = T[lang];

  const [algorithmId, setAlgorithmId] = useState("bubble");
  const [size, setSize] = useState(INITIAL_SIZE);
  const [distribution, setDistribution] = useState<Distribution>("random");
  const [speed, setSpeed] = useState(1);

  const [array, setArray] = useState<number[]>(() => makeInput(INITIAL_SIZE, "random"));
  const [active, setActive] = useState<[number, number] | null>(null);
  const [sorted, setSorted] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState({ comparisons: 0, writes: 0 });
  const [running, setRunning] = useState(false);

  const workingRef = useRef<number[]>(makeInput(INITIAL_SIZE, "random"));
  const stepsRef = useRef<Generator<Step> | null>(null);

  const algorithm = getAlgorithm(algorithmId);
  const speeds = [t.slow, t.normal, t.fast];

  function reset(nextSize = size, nextDistribution = distribution) {
    setRunning(false);
    const fresh = makeInput(nextSize, nextDistribution);
    workingRef.current = [...fresh];
    stepsRef.current = null;
    setArray(fresh);
    setActive(null);
    setSorted(new Set());
    setStats({ comparisons: 0, writes: 0 });
  }

  useEffect(() => {
    if (!running) return;
    if (!stepsRef.current) stepsRef.current = algorithm.sorter(workingRef.current);
    const generator = stepsRef.current;
    let frame = 0;

    const loop = () => {
      let comparisons = 0;
      let writes = 0;
      let lastActive: [number, number] | null = null;
      const newlySorted: number[] = [];

      for (let i = 0; i < STEPS_PER_FRAME[speed]; i++) {
        const { value: step, done } = generator.next();
        if (done) {
          setArray([...workingRef.current]);
          setSorted(new Set(workingRef.current.map((_, index) => index)));
          setActive(null);
          setRunning(false);
          return;
        }
        switch (step.type) {
          case "compare":
            comparisons++;
            lastActive = [step.i, step.j];
            break;
          case "swap":
            writes += 2;
            lastActive = [step.i, step.j];
            break;
          case "overwrite":
            writes++;
            lastActive = [step.i, step.i];
            break;
          case "sorted":
            newlySorted.push(step.i);
            break;
        }
      }

      setArray([...workingRef.current]);
      setActive(lastActive);
      setStats((s) => ({ comparisons: s.comparisons + comparisons, writes: s.writes + writes }));
      if (newlySorted.length) {
        setSorted((current) => {
          const next = new Set(current);
          newlySorted.forEach((i) => next.add(i));
          return next;
        });
      }
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, speed, algorithm]);

  const max = Math.max(...array, 1);
  const selectCls =
    "rounded-lg border border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent disabled:opacity-50";

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-surface p-5">
        <Control label={t.algorithm}>
          <select
            value={algorithmId}
            onChange={(e) => {
              setAlgorithmId(e.target.value);
              reset();
            }}
            disabled={running}
            className={selectCls}
          >
            {ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </Control>

        <Control label={t.input}>
          <select
            value={distribution}
            onChange={(e) => {
              const next = e.target.value as Distribution;
              setDistribution(next);
              reset(size, next);
            }}
            disabled={running}
            className={selectCls}
          >
            <option value="random">{t.random}</option>
            <option value="sorted">{t.sortedIn}</option>
            <option value="reversed">{t.reversed}</option>
          </select>
        </Control>

        <Control label={`${t.size}: ${size}`}>
          <input
            type="range"
            min={10}
            max={80}
            value={size}
            onChange={(e) => {
              const next = Number(e.target.value);
              setSize(next);
              reset(next, distribution);
            }}
            disabled={running}
            className="w-32 accent-[var(--accent)]"
          />
        </Control>

        <Control label={t.speed}>
          <div className="flex gap-1">
            {speeds.map((label, i) => (
              <button
                key={label}
                onClick={() => setSpeed(i)}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  speed === i
                    ? "bg-accent font-medium text-accent-ink"
                    : "border border-line text-muted hover:bg-hover"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Control>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition hover:brightness-110"
          >
            {running ? t.pause : t.sort}
          </button>
          <button
            onClick={() => reset()}
            className="rounded-lg border border-line-2 px-4 py-2 text-sm font-medium text-muted transition hover:bg-hover"
          >
            {t.reset}
          </button>
        </div>
      </div>

      {/* Bars */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex h-64 items-end gap-[2px]">
          {array.map((value, index) => {
            const isActive = active?.includes(index);
            const isSorted = sorted.has(index);
            return (
              <div
                key={index}
                className={`flex-1 rounded-t-sm transition-[height] duration-75 ${
                  isActive ? "bg-rose-500" : isSorted ? "bg-emerald-500" : "bg-accent"
                }`}
                style={{ height: `${(value / max) * 100}%` }}
              />
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <Stat label={t.comparisons} value={stats.comparisons} locale={t.locale} />
          <Stat label={t.writes} value={stats.writes} locale={t.locale} />
          <Stat label={t.total} value={stats.comparisons + stats.writes} locale={t.locale} accent />
          <span className="ml-auto flex gap-3 text-xs text-dim">
            <Legend color="bg-rose-500" text={t.comparing} />
            <Legend color="bg-emerald-500" text={t.sortedLegend} />
            <Legend color="bg-accent" text={t.pending} />
          </span>
        </div>
      </div>

      {/* Complexity of the selected algorithm */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Complexity label={t.best} value={algorithm.best} />
          <Complexity label={t.average} value={algorithm.average} />
          <Complexity label={t.worst} value={algorithm.worst} />
          <Complexity label={t.memory} value={algorithm.space} />
          <Complexity label={t.stable} value={algorithm.stable ? t.yes : t.no} />
        </div>
        <p className="mt-3 text-sm text-muted">{t.algoNotes[algorithmId]}</p>
      </div>
    </div>
  );
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs text-dim">{label}</span>
      {children}
    </label>
  );
}

function Stat({
  label,
  value,
  locale,
  accent,
}: {
  label: string;
  value: number;
  locale: string;
  accent?: boolean;
}) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-xs text-dim">{label}</span>
      <span className={`font-semibold tabular-nums ${accent ? "text-accent" : "text-fg"}`}>
        {value.toLocaleString(locale)}
      </span>
    </span>
  );
}

function Complexity({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-xs text-dim">{label}</span>
      <code className="font-mono text-sm text-accent">{value}</code>
    </span>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-sm ${color}`} />
      {text}
    </span>
  );
}
