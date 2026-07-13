// One implementation per algorithm, written as a generator.
//
// The generator yields the *operations* — compare, swap, overwrite — instead of
// snapshots of the array. That single decision buys two things at once:
//
//   · the visualizer can animate step by step, and
//   · the benchmark can count operations,
//
// both driving the exact same code. The algorithm you watch on screen is
// literally the algorithm being measured — there is no second copy to drift.

export type Step =
  | { type: "compare"; i: number; j: number }
  | { type: "swap"; i: number; j: number }
  | { type: "overwrite"; i: number; value: number }
  | { type: "sorted"; i: number };

export type Sorter = (array: number[]) => Generator<Step, void, unknown>;

export interface Algorithm {
  id: string;
  name: string;
  sorter: Sorter;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: boolean;
  note: string;
}

// ── Bubble sort ───────────────────────────────────────────────────────────────
export function* bubbleSort(a: number[]): Generator<Step> {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      yield { type: "compare", i: j, j: j + 1 };
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        yield { type: "swap", i: j, j: j + 1 };
        swapped = true;
      }
    }
    yield { type: "sorted", i: n - 1 - i };
    if (!swapped) {
      // Already ordered — this early exit is what makes the best case O(n).
      for (let k = 0; k < n - 1 - i; k++) yield { type: "sorted", i: k };
      return;
    }
  }
  yield { type: "sorted", i: 0 };
}

// ── Insertion sort ────────────────────────────────────────────────────────────
export function* insertionSort(a: number[]): Generator<Step> {
  for (let i = 1; i < a.length; i++) {
    const value = a[i];
    let j = i - 1;
    while (j >= 0) {
      yield { type: "compare", i: j, j: i };
      if (a[j] <= value) break;
      a[j + 1] = a[j];
      yield { type: "overwrite", i: j + 1, value: a[j] };
      j--;
    }
    a[j + 1] = value;
    yield { type: "overwrite", i: j + 1, value };
  }
  for (let i = 0; i < a.length; i++) yield { type: "sorted", i };
}

// ── Selection sort ────────────────────────────────────────────────────────────
export function* selectionSort(a: number[]): Generator<Step> {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      yield { type: "compare", i: j, j: min };
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      yield { type: "swap", i, j: min };
    }
    yield { type: "sorted", i };
  }
  yield { type: "sorted", i: n - 1 };
}

// ── Merge sort ────────────────────────────────────────────────────────────────
function* merge(a: number[], lo: number, mid: number, hi: number): Generator<Step> {
  const left = a.slice(lo, mid + 1);
  const right = a.slice(mid + 1, hi + 1);
  let i = 0;
  let j = 0;
  let k = lo;

  while (i < left.length && j < right.length) {
    yield { type: "compare", i: lo + i, j: mid + 1 + j };
    if (left[i] <= right[j]) {
      a[k] = left[i++];
    } else {
      a[k] = right[j++];
    }
    yield { type: "overwrite", i: k, value: a[k] };
    k++;
  }
  while (i < left.length) {
    a[k] = left[i++];
    yield { type: "overwrite", i: k, value: a[k] };
    k++;
  }
  while (j < right.length) {
    a[k] = right[j++];
    yield { type: "overwrite", i: k, value: a[k] };
    k++;
  }
}

function* mergeRange(a: number[], lo: number, hi: number): Generator<Step> {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  yield* mergeRange(a, lo, mid);
  yield* mergeRange(a, mid + 1, hi);
  yield* merge(a, lo, mid, hi);
}

export function* mergeSort(a: number[]): Generator<Step> {
  yield* mergeRange(a, 0, a.length - 1);
  for (let i = 0; i < a.length; i++) yield { type: "sorted", i };
}

// ── Quick sort (Lomuto partition) ─────────────────────────────────────────────
function* partition(a: number[], lo: number, hi: number): Generator<Step, number> {
  const pivot = a[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    yield { type: "compare", i: j, j: hi };
    if (a[j] <= pivot) {
      i++;
      if (i !== j) {
        [a[i], a[j]] = [a[j], a[i]];
        yield { type: "swap", i, j };
      }
    }
  }
  if (i + 1 !== hi) {
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
    yield { type: "swap", i: i + 1, j: hi };
  }
  return i + 1;
}

function* quickRange(a: number[], lo: number, hi: number): Generator<Step> {
  if (lo >= hi) {
    if (lo === hi) yield { type: "sorted", i: lo };
    return;
  }
  const p = yield* partition(a, lo, hi);
  yield { type: "sorted", i: p };
  yield* quickRange(a, lo, p - 1);
  yield* quickRange(a, p + 1, hi);
}

export function* quickSort(a: number[]): Generator<Step> {
  yield* quickRange(a, 0, a.length - 1);
}

// ── Catalogue ─────────────────────────────────────────────────────────────────
export const ALGORITHMS: Algorithm[] = [
  {
    id: "bubble",
    name: "Bubble sort",
    sorter: bubbleSort,
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: true,
    note: "Sale antes si el arreglo ya está ordenado: por eso su mejor caso es lineal.",
  },
  {
    id: "insertion",
    name: "Insertion sort",
    sorter: insertionSort,
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: true,
    note: "Excelente en arreglos casi ordenados; es el que usan por dentro los híbridos para tramos pequeños.",
  },
  {
    id: "selection",
    name: "Selection sort",
    sorter: selectionSort,
    best: "O(n²)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: false,
    note: "Siempre hace las mismas comparaciones, ordenado o no. A cambio, hace como mucho n intercambios.",
  },
  {
    id: "merge",
    name: "Merge sort",
    sorter: mergeSort,
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    stable: true,
    note: "Garantiza n log n incluso en el peor caso, pero necesita memoria extra.",
  },
  {
    id: "quick",
    name: "Quick sort",
    sorter: quickSort,
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n²)",
    space: "O(log n)",
    stable: false,
    note: "El más rápido en la práctica, pero con un pivote malo degenera a O(n²).",
  },
];

export const getAlgorithm = (id: string) =>
  ALGORITHMS.find((a) => a.id === id) ?? ALGORITHMS[0];
