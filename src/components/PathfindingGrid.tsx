"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PATHFINDERS, type Cell, type Grid } from "@/lib/pathfinding";
import { useUi } from "./ui";
import { T } from "@/lib/i18n";

const ROWS = 15;
const COLS = 31;
const START: Cell = { row: 7, col: 2 };
const GOAL: Cell = { row: 7, col: 28 };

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
      if (col === 10 && row !== 3 && row !== 12) return 0;
      if (col === 20 && row !== 6 && row !== 11) return 0;
      if (rand() < 0.08) return 0;
      if (row >= 6 && row <= 8 && col > 10 && col < 20) return 6;
      return 1;
    })
  );
}

const key = (c: Cell) => `${c.row},${c.col}`;

// Theme-aware cell classes (light / dark).
const CELL = {
  walkable: "bg-slate-200 dark:bg-slate-800",
  wall: "bg-slate-400 dark:bg-slate-950",
  expensive: "bg-amber-300/70 dark:bg-amber-900/50",
  visited: "bg-sky-400/50 dark:bg-sky-500/40",
  path: "bg-emerald-400",
  start: "bg-slate-900 dark:bg-white",
  goal: "bg-rose-500 dark:bg-rose-400",
};

export default function PathfindingGrid() {
  const { lang } = useUi();
  const t = T[lang];

  const grid = useMemo(() => buildGrid(), []);
  const [algorithmId, setAlgorithmId] = useState<string>("bfs");
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [path, setPath] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const results = useMemo(
    () => PATHFINDERS.map((p) => ({ ...p, trace: p.fn(grid, START, GOAL) })),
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

  function selectAlgorithm(id: string) {
    stop();
    setAlgorithmId(id);
    setVisited(new Set());
    setPath(new Set());
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-5">
        <div className="flex gap-1">
          {PATHFINDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => selectAlgorithm(p.id)}
              disabled={running}
              className={`rounded-md px-3 py-1.5 text-sm transition ${
                algorithmId === p.id
                  ? "bg-accent font-medium text-accent-ink"
                  : "border border-line text-muted hover:bg-hover"
              } disabled:opacity-50`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <button
          onClick={run}
          disabled={running}
          className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition hover:brightness-110 disabled:opacity-50"
        >
          {running ? t.searching : t.findRoute}
        </button>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface p-5">
        <div
          className="mx-auto grid gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, maxWidth: 720 }}
        >
          {grid.map((row, r) =>
            row.map((cost, c) => {
              const id = key({ row: r, col: c });
              const isStart = r === START.row && c === START.col;
              const isGoal = r === GOAL.row && c === GOAL.col;

              let cls = CELL.walkable;
              if (cost === 0) cls = CELL.wall;
              else if (cost > 1) cls = CELL.expensive;
              if (visited.has(id)) cls = CELL.visited;
              if (path.has(id)) cls = CELL.path;
              if (isStart) cls = CELL.start;
              if (isGoal) cls = CELL.goal;

              return (
                <div
                  key={id}
                  title={cost === 0 ? t.wall : `${t.cost} ${cost}`}
                  className={`aspect-square rounded-[2px] transition-colors ${cls}`}
                />
              );
            })
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-dim">
          <Legend className={CELL.start} text={t.legStart} />
          <Legend className={CELL.goal} text={t.legGoal} />
          <Legend className={CELL.wall} text={t.legWall} />
          <Legend className={CELL.expensive} text={t.legExpensive} />
          <Legend className={CELL.visited} text={t.legExplored} />
          <Legend className={CELL.path} text={t.legPath} />
        </div>
      </div>

      <p className="text-sm text-muted">{t.pathNotes[algorithmId]}</p>

      {/* Comparison */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-dim">
            <tr className="border-b border-line">
              <th className="px-5 py-3">{t.thAlgorithm}</th>
              <th className="px-5 py-3">{t.thComplexity}</th>
              <th className="px-5 py-3 text-right">{t.thCells}</th>
              <th className="px-5 py-3 text-right">{t.thPathLen}</th>
              <th className="px-5 py-3 text-right">{t.thCost}</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr
                key={r.id}
                className={`border-b border-line ${r.id === algorithmId ? "bg-hover" : ""}`}
              >
                <td className="px-5 py-3 font-medium text-fg">{r.name}</td>
                <td className="px-5 py-3 font-mono text-xs text-accent">{r.complexity}</td>
                <td className="px-5 py-3 text-right tabular-nums text-muted">
                  {r.trace.visited.length}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-muted">
                  {r.trace.path.length}
                </td>
                <td className="px-5 py-3 text-right tabular-nums font-semibold text-fg">
                  {r.trace.cost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-muted">{t.pathExplain}</p>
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
