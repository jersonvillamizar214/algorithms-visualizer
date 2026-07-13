import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "./sorting";
import { makeInput, measure } from "./benchmark";

// Drains the generator and returns the array it sorted in place.
// The steps themselves are for the UI; here only the end result matters.
function sortWith(sorter: (a: number[]) => Generator<unknown>, input: number[]) {
  const array = [...input];
  const steps = sorter(array);
  while (!steps.next().done) {
    /* run to completion */
  }
  return array;
}

describe.each(ALGORITHMS)("$name", ({ sorter }) => {
  it("sorts a random array", () => {
    const input = makeInput(200, "random");
    expect(sortWith(sorter, input)).toEqual([...input].sort((a, b) => a - b));
  });

  it("sorts an already sorted array", () => {
    const input = makeInput(50, "sorted");
    expect(sortWith(sorter, input)).toEqual(input);
  });

  it("sorts a reversed array", () => {
    const input = makeInput(50, "reversed");
    expect(sortWith(sorter, input)).toEqual([...input].sort((a, b) => a - b));
  });

  it("handles the edge cases", () => {
    expect(sortWith(sorter, [])).toEqual([]);
    expect(sortWith(sorter, [1])).toEqual([1]);
    expect(sortWith(sorter, [2, 1])).toEqual([1, 2]);
    expect(sortWith(sorter, [5, 5, 5])).toEqual([5, 5, 5]);
  });

  it("keeps duplicates and negatives", () => {
    const input = [3, -1, 4, -1, 5, 9, -2, 6, 5, 3];
    expect(sortWith(sorter, input)).toEqual([...input].sort((a, b) => a - b));
  });
});

// The complexity claims are asserted, not just documented: quadruple the input
// and the operation count must grow the way the class predicts.
describe("Big O, measured", () => {
  const quadratic = ["bubble", "insertion", "selection"];

  it.each(quadratic)("%s grows ~16× when n grows 4×  (n² ⇒ 4² = 16)", (id) => {
    const algorithm = ALGORITHMS.find((a) => a.id === id)!;
    const small = measure(algorithm.sorter, makeInput(100, "random")).operations;
    const large = measure(algorithm.sorter, makeInput(400, "random")).operations;

    const ratio = large / small;
    expect(ratio).toBeGreaterThan(10); // clearly worse than linear
    expect(ratio).toBeLessThan(22); // and not worse than quadratic
  });

  it.each(["merge", "quick"])("%s grows far slower than n² ", (id) => {
    const algorithm = ALGORITHMS.find((a) => a.id === id)!;
    const small = measure(algorithm.sorter, makeInput(100, "random")).operations;
    const large = measure(algorithm.sorter, makeInput(400, "random")).operations;

    // n log n over the same 4× jump grows ~5.3×, nowhere near 16×.
    const ratio = large / small;
    expect(ratio).toBeGreaterThan(3);
    expect(ratio).toBeLessThan(9);
  });

  it("bubble sort really is O(n) on already-sorted input", () => {
    const bubble = ALGORITHMS.find((a) => a.id === "bubble")!;
    const sorted = measure(bubble.sorter, makeInput(500, "sorted")).comparisons;
    const random = measure(bubble.sorter, makeInput(500, "random")).comparisons;

    // The early exit fires: one clean pass instead of ~n²/2 comparisons.
    expect(sorted).toBeLessThan(random / 50);
  });

  it("selection sort does the same work no matter the input", () => {
    const selection = ALGORITHMS.find((a) => a.id === "selection")!;
    const sorted = measure(selection.sorter, makeInput(200, "sorted")).comparisons;
    const random = measure(selection.sorter, makeInput(200, "random")).comparisons;

    expect(sorted).toBe(random); // no early exit — that's the point
  });
});
