import { ALGORITHMS, type Sorter } from "./sorting";

// Big O is usually taught as a claim to memorise. Here it is measured: run the
// real generators, count the operations they emit, and let the growth curve show
// itself. O(n²) doesn't need to be asserted — it becomes visible.

export interface Measurement {
  comparisons: number;
  writes: number;
  operations: number;
}

/** Runs a sorter to completion and counts what it actually did. */
export function measure(sorter: Sorter, input: number[]): Measurement {
  const array = [...input];
  let comparisons = 0;
  let writes = 0;

  for (const step of sorter(array)) {
    if (step.type === "compare") comparisons++;
    else if (step.type === "swap") writes += 2;
    else if (step.type === "overwrite") writes++;
  }

  return { comparisons, writes, operations: comparisons + writes };
}

export type Distribution = "random" | "sorted" | "reversed";

export function makeInput(n: number, distribution: Distribution, seed = 7): number[] {
  // Deterministic: the same n always produces the same input, so the curves are
  // reproducible rather than jittering between runs.
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };

  const array = Array.from({ length: n }, (_, i) => i + 1);
  if (distribution === "reversed") return array.reverse();
  if (distribution === "sorted") return array;

  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export interface CurvePoint {
  n: number;
  operations: number;
}

export interface Curve {
  id: string;
  name: string;
  points: CurvePoint[];
}

/** Measures every algorithm across a range of input sizes. */
export function buildCurves(
  sizes: number[],
  distribution: Distribution
): Curve[] {
  return ALGORITHMS.map((algorithm) => ({
    id: algorithm.id,
    name: algorithm.name,
    points: sizes.map((n) => ({
      n,
      operations: measure(algorithm.sorter, makeInput(n, distribution)).operations,
    })),
  }));
}

/**
 * The reference curves the measurements are compared against. Each is scaled to
 * pass through the largest measured point, so the SHAPE is what's being
 * compared — the constant factor is irrelevant to Big O.
 */
export function referenceCurve(
  kind: "n" | "n log n" | "n²",
  sizes: number[],
  anchorN: number,
  anchorOps: number
): CurvePoint[] {
  const f = (n: number) =>
    kind === "n" ? n : kind === "n log n" ? n * Math.log2(n) : n * n;

  const scale = anchorOps / f(anchorN);
  return sizes.map((n) => ({ n, operations: f(n) * scale }));
}
