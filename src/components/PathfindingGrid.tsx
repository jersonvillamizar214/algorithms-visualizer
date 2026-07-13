"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PATHFINDERS, type Cell, type Grid } from "@/lib/pathfinding";

const ROWS = 15;
const COLS = 31;
const START: Cell = { row: 7, col: 2 };
const GOAL: Cell = { row: 7, col: 28 };

// Deterministic map: walls plus a band of expensive terrain (cost 6) that BFS
// happily walks through and Dijkstra/A* pay to avoid.
function buildGrid(): Grid {
  let seed = 424242;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => {
      const isEndpoint =
        (row === START.row && col === START.col) || (row === GOAL.row && col === GOAL.col);
      if (isEndpoint) return 1;

      // Two wall columns with a gap each, so a detour is always required.
      if (col === 10 && row !== 3 && row !== 12) return 0;
      if (col === 20 && row !== 6 && row !== 11) return 0;
      if (rand() < 0.08) return 0; // scattered obstacles

      // Expensive band across the middle.
      if (row >= 6 && row <= 8 && col > 10 && col < 20) return 6;
      return 1;
    })
  );
}

const key = (c: Cell) => `${c.row},${c.col}`;

export default function PathfindingGrid() {
  const grid = useMemo(() => buildGrid(), []);
  const [algorithmId, setAlgorithmId] = useState<string>("bfs");
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [path, setPath] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const algorithm = PATHFINDERS.find((p) => p.id === algorithmId)!;

  // Run all three once so the comparison table is always there to read.
  const results = useMemo(
    () =>
      PATHFINDERS.map((p) => {
        const trace = p.fn(grid, START, GOAL);
        return { ...p, trace };
      }),
    [grid]
  );
  const current = results.find((r) => r.id === algorithmId)!;

  function stop() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRunning(false);
  }

  function run() {
    stop();
    setVisited(new Set());
    setPath(new Set());
    setRunning(true);

    const { visited: order, path: route } = current.trace;
    let i = 0;

    const step = () => {
      // Reveal several cells per tick, or a 400-cell search takes forever.
      const batch = order.slice(i, i + 6);
      if (batch.length === 0) {
        setPath(new Set(route.map(key)));
        setRunning(false);
        return;
      }
      setVisited((seen) => {
        const next = new Set(seen);
        batch.forEach((c) => next.add(key(c)));
        return next;
      });
      i += batch.length;
      timerRef.current = setTimeout(step, 16);
    };
    step();
  }

  useEffect(() => stop, []);

  // Switching algorithm clears the board — done here in the handler rather than
  // in an effect, so no render cascade.
  function selectAlgorithm(id: string) {
    stop();
    setAlgorithmId(id);
    setVisited(new Set());
    setPath(new Set());
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div className="flex gap-1">
          {PATHFINDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => selectAlgorithm(p.id)}
              disabled={running}
              className={`rounded-md px-3 py-1.5 text-sm transition ${
                algorithmId === p.id
                  ? "bg-amber-500 font-medium text-slate-950"
                  : "border border-white/10 text-slate-400 hover:bg-white/5"
              } disabled:opacity-50`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <button
          onClick={run}
          disabled={running}
          className="ml-auto rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
        >
          {running ? "Buscando…" : "Buscar ruta"}
        </button>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div
          className="mx-auto grid gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, maxWidth: 720 }}
        >
          {grid.map((row, r) =>
            row.map((cost, c) => {
              const cell = { row: r, col: c };
              const id = key(cell);
              const isStart = r === START.row && c === START.col;
              const isGoal = r === GOAL.row && c === GOAL.col;

              let className = "bg-slate-800"; // walkable, cost 1
              if (cost === 0) className = "bg-slate-950";
              else if (cost > 1) className = "bg-amber-900/50"; // expensive terrain
              if (visited.has(id)) className = "bg-sky-500/40";
              if (path.has(id)) className = "bg-emerald-400";
              if (isStart) className = "bg-white";
              if (isGoal) className = "bg-rose-400";

              return (
                <div
                  key={id}
                  title={cost === 0 ? "muro" : `costo ${cost}`}
                  className={`aspect-square rounded-[2px] transition-colors ${className}`}
                />
              );
            })
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
          <Legend className="bg-white" text="inicio" />
          <Legend className="bg-rose-400" text="meta" />
          <Legend className="bg-slate-950" text="muro" />
          <Legend className="bg-amber-900/50" text="terreno caro (costo 6)" />
          <Legend className="bg-sky-500/40" text="explorado" />
          <Legend className="bg-emerald-400" text="ruta" />
        </div>
      </div>

      <p className="text-sm text-slate-400">{algorithm.note}</p>

      {/* Comparison */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-500">
            <tr className="border-b border-white/10">
              <th className="px-5 py-3">Algoritmo</th>
              <th className="px-5 py-3">Complejidad</th>
              <th className="px-5 py-3 text-right">Celdas exploradas</th>
              <th className="px-5 py-3 text-right">Longitud ruta</th>
              <th className="px-5 py-3 text-right">Costo total</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr
                key={r.id}
                className={`border-b border-white/5 ${
                  r.id === algorithmId ? "bg-white/5" : ""
                }`}
              >
                <td className="px-5 py-3 font-medium text-white">{r.name}</td>
                <td className="px-5 py-3 font-mono text-xs text-amber-400">
                  {r.complexity}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-slate-300">
                  {r.trace.visited.length}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-slate-300">
                  {r.trace.path.length}
                </td>
                <td className="px-5 py-3 text-right tabular-nums font-semibold text-slate-200">
                  {r.trace.cost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-slate-400">
        Fíjate en la tabla: <strong className="text-slate-200">BFS</strong> encuentra la
        ruta más corta en número de celdas, pero la atraviesa por el terreno caro y acaba
        pagando más. <strong className="text-slate-200">Dijkstra</strong> y{" "}
        <strong className="text-slate-200">A*</strong> llegan al mismo costo mínimo — pero
        A* lo consigue explorando bastantes menos celdas, porque la heurística lo empuja
        hacia la meta.
      </p>
    </div>
  );
}

function Legend({ className, text }: { className: string; text: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-[2px] ${className}`} />
      {text}
    </span>
  );
}
