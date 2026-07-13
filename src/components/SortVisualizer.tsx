"use client";

import { useEffect, useRef, useState } from "react";
import { ALGORITHMS, getAlgorithm, type Step } from "@/lib/sorting";
import { makeInput, type Distribution } from "@/lib/benchmark";

const SPEEDS = [
  { label: "Lento", stepsPerFrame: 1 },
  { label: "Normal", stepsPerFrame: 4 },
  { label: "Rápido", stepsPerFrame: 20 },
];

const INITIAL_SIZE = 40;

export default function SortVisualizer() {
  const [algorithmId, setAlgorithmId] = useState("bubble");
  const [size, setSize] = useState(INITIAL_SIZE);
  const [distribution, setDistribution] = useState<Distribution>("random");
  const [speed, setSpeed] = useState(1);

  const [array, setArray] = useState<number[]>(() => makeInput(INITIAL_SIZE, "random"));
  const [active, setActive] = useState<[number, number] | null>(null);
  const [sorted, setSorted] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState({ comparisons: 0, writes: 0 });
  const [running, setRunning] = useState(false);

  // The generator mutates this array in place; the UI renders copies of it.
  const workingRef = useRef<number[]>(makeInput(INITIAL_SIZE, "random"));
  const stepsRef = useRef<Generator<Step> | null>(null);

  const algorithm = getAlgorithm(algorithmId);

  // Rebuilds the input. Called from the handlers — never from an effect, so no
  // cascading renders.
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

  // The animation loop lives in an effect keyed on `running`: it pulls a handful
  // of steps per frame and paints them. The algorithm is untouched — the
  // visualizer is only a consumer of the steps it already emits.
  useEffect(() => {
    if (!running) return;

    if (!stepsRef.current) {
      stepsRef.current = algorithm.sorter(workingRef.current);
    }
    const generator = stepsRef.current;
    let frame = 0;

    const loop = () => {
      let comparisons = 0;
      let writes = 0;
      let lastActive: [number, number] | null = null;
      const newlySorted: number[] = [];

      for (let i = 0; i < SPEEDS[speed].stepsPerFrame; i++) {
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
      setStats((s) => ({
        comparisons: s.comparisons + comparisons,
        writes: s.writes + writes,
      }));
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

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-white/10 bg-slate-900 p-5">
        <Control label="Algoritmo">
          <select
            value={algorithmId}
            onChange={(e) => {
              setAlgorithmId(e.target.value);
              reset();
            }}
            disabled={running}
            className="rounded-lg border border-white/10 bg-slate-950 px-3 py-1.5 text-sm outline-none focus:border-amber-500 disabled:opacity-50"
          >
            {ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </Control>

        <Control label="Entrada">
          <select
            value={distribution}
            onChange={(e) => {
              const next = e.target.value as Distribution;
              setDistribution(next);
              reset(size, next);
            }}
            disabled={running}
            className="rounded-lg border border-white/10 bg-slate-950 px-3 py-1.5 text-sm outline-none focus:border-amber-500 disabled:opacity-50"
          >
            <option value="random">Aleatoria</option>
            <option value="sorted">Ya ordenada</option>
            <option value="reversed">Invertida</option>
          </select>
        </Control>

        <Control label={`Tamaño: ${size}`}>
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
            className="w-32 accent-amber-500"
          />
        </Control>

        <Control label="Velocidad">
          <div className="flex gap-1">
            {SPEEDS.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setSpeed(i)}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  speed === i
                    ? "bg-amber-500 font-medium text-slate-950"
                    : "border border-white/10 text-slate-400 hover:bg-white/5"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </Control>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            {running ? "Pausar" : "Ordenar"}
          </button>
          <button
            onClick={() => reset()}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5"
          >
            Reiniciar
          </button>
        </div>
      </div>

      {/* Bars */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div className="flex h-64 items-end gap-[2px]">
          {array.map((value, index) => {
            const isActive = active?.includes(index);
            const isSorted = sorted.has(index);
            return (
              <div
                key={index}
                className={`flex-1 rounded-t-sm transition-[height] duration-75 ${
                  isActive ? "bg-rose-400" : isSorted ? "bg-emerald-400" : "bg-sky-500"
                }`}
                style={{ height: `${(value / max) * 100}%` }}
              />
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <Stat label="Comparaciones" value={stats.comparisons} />
          <Stat label="Escrituras" value={stats.writes} />
          <Stat label="Total" value={stats.comparisons + stats.writes} accent />
          <span className="ml-auto flex gap-3 text-xs text-slate-500">
            <Legend color="bg-rose-400" text="comparando" />
            <Legend color="bg-emerald-400" text="ordenado" />
            <Legend color="bg-sky-500" text="pendiente" />
          </span>
        </div>
      </div>

      {/* Complexity of the selected algorithm */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Complexity label="Mejor" value={algorithm.best} />
          <Complexity label="Promedio" value={algorithm.average} />
          <Complexity label="Peor" value={algorithm.worst} />
          <Complexity label="Memoria" value={algorithm.space} />
          <Complexity label="Estable" value={algorithm.stable ? "sí" : "no"} />
        </div>
        <p className="mt-3 text-sm text-slate-400">{algorithm.note}</p>
      </div>
    </div>
  );
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-xs text-slate-500">{label}</span>
      <span
        className={`font-semibold tabular-nums ${accent ? "text-amber-400" : "text-slate-200"}`}
      >
        {value.toLocaleString("es-CO")}
      </span>
    </span>
  );
}

function Complexity({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-xs text-slate-500">{label}</span>
      <code className="font-mono text-sm text-amber-400">{value}</code>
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
