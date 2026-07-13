import { Queue, MinHeap } from "./structures";

// Grid pathfinding — the clearest way to see how BFS, Dijkstra and A* differ.
// All three explore; what changes is the ORDER in which they do it, and that
// order is the whole algorithm.

export interface Cell {
  row: number;
  col: number;
}

export type Grid = number[][]; // cost per cell; 0 = wall

export interface Trace {
  visited: Cell[]; // in the order the algorithm expanded them
  path: Cell[]; // the final route, empty if unreachable
  cost: number;
}

const key = (c: Cell) => `${c.row},${c.col}`;

function neighbours(grid: Grid, cell: Cell): Cell[] {
  const deltas = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const out: Cell[] = [];
  for (const [dr, dc] of deltas) {
    const row = cell.row + dr;
    const col = cell.col + dc;
    if (row < 0 || col < 0 || row >= grid.length || col >= grid[0].length) continue;
    if (grid[row][col] === 0) continue; // wall
    out.push({ row, col });
  }
  return out;
}

function reconstruct(
  cameFrom: Map<string, Cell>,
  start: Cell,
  goal: Cell
): Cell[] {
  const path: Cell[] = [];
  let current: Cell | undefined = goal;

  while (current && key(current) !== key(start)) {
    path.push(current);
    current = cameFrom.get(key(current));
  }
  if (!current) return []; // never reached the start → unreachable
  path.push(start);
  return path.reverse();
}

const pathCost = (grid: Grid, path: Cell[]) =>
  path.slice(1).reduce((sum, c) => sum + grid[c.row][c.col], 0);

/**
 * BFS — explores in rings, ignoring cost. Finds the route with the fewest CELLS,
 * which is only the cheapest route when every cell costs the same.
 */
export function bfs(grid: Grid, start: Cell, goal: Cell): Trace {
  const queue = new Queue<Cell>();
  const cameFrom = new Map<string, Cell>();
  const seen = new Set<string>([key(start)]);
  const visited: Cell[] = [];

  queue.enqueue(start);

  while (!queue.isEmpty) {
    const current = queue.dequeue()!;
    visited.push(current);

    if (key(current) === key(goal)) {
      const path = reconstruct(cameFrom, start, goal);
      return { visited, path, cost: pathCost(grid, path) };
    }

    for (const next of neighbours(grid, current)) {
      if (seen.has(key(next))) continue;
      seen.add(key(next));
      cameFrom.set(key(next), current);
      queue.enqueue(next);
    }
  }
  return { visited, path: [], cost: 0 };
}

/**
 * Dijkstra — always expands the cheapest-so-far node, using the min-heap as the
 * priority queue. Guarantees the cheapest path, but explores in every direction.
 */
export function dijkstra(grid: Grid, start: Cell, goal: Cell): Trace {
  const heap = new MinHeap<Cell>();
  const cameFrom = new Map<string, Cell>();
  const best = new Map<string, number>([[key(start), 0]]);
  const settled = new Set<string>();
  const visited: Cell[] = [];

  heap.push(0, start);

  while (!heap.isEmpty) {
    const current = heap.pop()!;
    if (settled.has(key(current))) continue;
    settled.add(key(current));
    visited.push(current);

    if (key(current) === key(goal)) break;

    for (const next of neighbours(grid, current)) {
      const candidate = (best.get(key(current)) ?? Infinity) + grid[next.row][next.col];
      if (candidate < (best.get(key(next)) ?? Infinity)) {
        best.set(key(next), candidate);
        cameFrom.set(key(next), current);
        heap.push(candidate, next);
      }
    }
  }

  const path = settled.has(key(goal)) ? reconstruct(cameFrom, start, goal) : [];
  return { visited, path, cost: pathCost(grid, path) };
}

/**
 * A* — Dijkstra plus a hint. It prioritises by (cost so far + estimated cost to
 * the goal), so it walks toward the target instead of expanding in all
 * directions. With an admissible heuristic (one that never overestimates — here,
 * Manhattan distance) the path is still optimal, but far fewer cells are opened.
 */
export function aStar(grid: Grid, start: Cell, goal: Cell): Trace {
  const heuristic = (c: Cell) =>
    Math.abs(c.row - goal.row) + Math.abs(c.col - goal.col);

  const heap = new MinHeap<Cell>();
  const cameFrom = new Map<string, Cell>();
  const best = new Map<string, number>([[key(start), 0]]);
  const settled = new Set<string>();
  const visited: Cell[] = [];

  heap.push(heuristic(start), start);

  while (!heap.isEmpty) {
    const current = heap.pop()!;
    if (settled.has(key(current))) continue;
    settled.add(key(current));
    visited.push(current);

    if (key(current) === key(goal)) break;

    for (const next of neighbours(grid, current)) {
      const candidate = (best.get(key(current)) ?? Infinity) + grid[next.row][next.col];
      if (candidate < (best.get(key(next)) ?? Infinity)) {
        best.set(key(next), candidate);
        cameFrom.set(key(next), current);
        heap.push(candidate + heuristic(next), next);
      }
    }
  }

  const path = settled.has(key(goal)) ? reconstruct(cameFrom, start, goal) : [];
  return { visited, path, cost: pathCost(grid, path) };
}

export const PATHFINDERS = [
  {
    id: "bfs",
    name: "BFS",
    fn: bfs,
    complexity: "O(V + E)",
    note: "Explora en anillos. Encuentra la ruta con menos celdas, pero ignora el costo del terreno.",
  },
  {
    id: "dijkstra",
    name: "Dijkstra",
    fn: dijkstra,
    complexity: "O((V + E) log V)",
    note: "Siempre expande lo más barato hasta ahora. Ruta óptima, pero explora en todas las direcciones.",
  },
  {
    id: "astar",
    name: "A*",
    fn: aStar,
    complexity: "O((V + E) log V)",
    note: "Dijkstra con una pista: se guía hacia la meta. Misma ruta óptima, muchas menos celdas visitadas.",
  },
] as const;
