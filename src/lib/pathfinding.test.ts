import { describe, expect, it } from "vitest";
import { aStar, bfs, dijkstra, type Grid } from "./pathfinding";

const start = { row: 0, col: 0 };

/** Uniform-cost open field: every step costs 1. */
const open: Grid = Array.from({ length: 8 }, () => Array(8).fill(1));

/** A wall with a single gap — the only way through is row 3. */
const walled: Grid = Array.from({ length: 8 }, (_, r) =>
  Array.from({ length: 8 }, (_, c) => (c === 4 && r !== 3 ? 0 : 1))
);

/** The straight line is expensive; detouring around it is cheaper. */
const costly: Grid = Array.from({ length: 8 }, (_, r) =>
  Array.from({ length: 8 }, () => (r === 0 ? 9 : 1))
);

describe("BFS", () => {
  it("finds a path in an open grid", () => {
    const goal = { row: 7, col: 7 };
    const trace = bfs(open, start, goal);

    expect(trace.path.length).toBeGreaterThan(0);
    expect(trace.path[0]).toEqual(start);
    expect(trace.path.at(-1)).toEqual(goal);
    // Manhattan distance is 14 steps, so 15 cells including the start.
    expect(trace.path.length).toBe(15);
  });

  it("goes through the only gap in a wall", () => {
    const goal = { row: 0, col: 7 };
    const trace = bfs(walled, start, goal);

    expect(trace.path.length).toBeGreaterThan(0);
    expect(trace.path.some((c) => c.row === 3 && c.col === 4)).toBe(true);
  });

  it("returns no path when the goal is walled off", () => {
    const sealed: Grid = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, (_, col) => (col === 2 ? 0 : 1))
    );
    const trace = bfs(sealed, start, { row: 0, col: 4 });

    expect(trace.path).toEqual([]);
  });
});

describe("Dijkstra", () => {
  it("takes the cheap detour instead of the short expensive line", () => {
    const goal = { row: 0, col: 7 };

    const straight = bfs(costly, start, goal);
    const cheapest = dijkstra(costly, start, goal);

    // BFS walks the short row of 9-cost cells; Dijkstra pays to go around.
    expect(cheapest.cost).toBeLessThan(straight.cost);
    expect(cheapest.path.length).toBeGreaterThan(straight.path.length);
  });

  it("matches BFS when every cell costs the same", () => {
    const goal = { row: 7, col: 7 };
    expect(dijkstra(open, start, goal).cost).toBe(bfs(open, start, goal).cost);
  });
});

describe("A*", () => {
  it("finds the same optimal cost as Dijkstra", () => {
    const goal = { row: 7, col: 7 };
    expect(aStar(costly, start, goal).cost).toBe(dijkstra(costly, start, goal).cost);
    expect(aStar(walled, start, goal).cost).toBe(dijkstra(walled, start, goal).cost);
  });

  it("gets there by opening fewer cells — that is the point of the heuristic", () => {
    const goal = { row: 7, col: 7 };

    const guided = aStar(open, start, goal);
    const blind = dijkstra(open, start, goal);

    expect(guided.visited.length).toBeLessThan(blind.visited.length);
    expect(guided.cost).toBe(blind.cost); // and it gives up nothing for it
  });
});
