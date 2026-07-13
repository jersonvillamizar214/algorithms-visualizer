# Algorithms — Estructuras de datos y Big O

[![CI](https://github.com/jersonvillamizar214/algorithms-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/jersonvillamizar214/algorithms-visualizer/actions/workflows/ci.yml)

Algorithms and data structures implemented from scratch, with **Big O measured rather than quoted** — the operations are counted while the algorithm runs, and the growth curve draws itself.

> Part of my developer portfolio. **54 tests**, no library standing in for any structure.

## The idea

Every sorting algorithm is written as a **generator** that yields its operations — *compare*, *swap*, *overwrite* — instead of returning a sorted array:

```ts
export function* bubbleSort(a: number[]): Generator<Step> {
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      yield { type: "compare", i: j, j: j + 1 };
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        yield { type: "swap", i: j, j: j + 1 };
      }
    }
  }
}
```

That one decision buys two things at once: the **visualizer** animates step by step, and the **benchmark** counts operations — both driving the exact same code. The algorithm you watch is literally the algorithm being measured; there is no second copy to drift.

## What's inside

| Page | What it shows |
| --- | --- |
| **Ordenamiento** | Animated bubble, insertion, selection, merge and quick sort, with live comparison/write counters |
| **Big O** | Measured growth curves plotted against the theoretical `n²` and `n log n` shapes |
| **Grafos** | BFS vs Dijkstra vs A* on a weighted grid — same graph, different exploration order |
| **Estructuras** | Stack, Queue, LinkedList, BST, MinHeap, HashMap — and the moment each one *stops* honouring its complexity |

## Complexity, measured

Quadruple the input; the operation count must grow the way the class predicts. This is a test, not a claim in a comment:

```ts
it("bubble grows ~16× when n grows 4×  (n² ⇒ 4² = 16)", () => {
  const small = measure(bubbleSort, makeInput(100, "random")).operations;
  const large = measure(bubbleSort, makeInput(400, "random")).operations;
  expect(large / small).toBeGreaterThan(10);   // clearly worse than linear
  expect(large / small).toBeLessThan(22);      // and no worse than quadratic
});
```

Other invariants the suite pins down:

- **Bubble sort really is O(n)** on already-sorted input — the early exit fires.
- **Selection sort does the same work regardless of input** — no early exit, by design.
- **A BST degenerates into a linked list** on sorted input: height 7 for 7 nodes instead of 3. That's the O(n) worst case, made visible.
- **A hash map resizes** past a 0.75 load factor, keeping the longest chain under 8 for 1,000 keys — which is what keeps lookups O(1).
- **A\* opens fewer cells than Dijkstra** and still reaches the same optimal cost.

## The gotchas the tests protect against

The interesting part of a data structure isn't the complexity it promises — it's **when it stops honouring it**:

| Structure | The trap |
| --- | --- |
| Queue | Implementing it with `Array.shift()` re-indexes the array: O(n) per dequeue, quietly turning a BFS into O(n²). This one uses a head pointer. |
| BST | O(log n) *only while balanced*. Insert 1,2,3,4,5 in order and it's a linked list. |
| Hash Map | O(1) *on average*. Let the load factor climb and the chains grow into O(n). |
| Min-Heap | Only partially ordered — the root is the minimum, but iterating it does **not** give you sorted output. |

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # 54 tests
```

## Tech Stack

Next.js 16 · TypeScript · Vitest · Tailwind CSS v4 · inline SVG (no chart library) · Docker · GitHub Actions

## License

MIT
