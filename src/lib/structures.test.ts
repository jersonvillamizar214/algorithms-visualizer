import { describe, expect, it } from "vitest";
import {
  BinarySearchTree,
  HashMap,
  LinkedList,
  MinHeap,
  Queue,
  Stack,
} from "./structures";

describe("Stack (LIFO)", () => {
  it("returns items in reverse order of insertion", () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    stack.push(3);

    expect(stack.peek()).toBe(3);
    expect(stack.pop()).toBe(3);
    expect(stack.pop()).toBe(2);
    expect(stack.size).toBe(1);
  });

  it("pops undefined when empty", () => {
    expect(new Stack<number>().pop()).toBeUndefined();
    expect(new Stack<number>().isEmpty).toBe(true);
  });
});

describe("Queue (FIFO)", () => {
  it("returns items in insertion order", () => {
    const queue = new Queue<string>();
    queue.enqueue("a");
    queue.enqueue("b");
    queue.enqueue("c");

    expect(queue.dequeue()).toBe("a");
    expect(queue.dequeue()).toBe("b");
    expect(queue.size).toBe(1);
  });

  it("survives heavy interleaved use (the head pointer must compact)", () => {
    const queue = new Queue<number>();
    for (let i = 0; i < 10_000; i++) queue.enqueue(i);
    for (let i = 0; i < 10_000; i++) expect(queue.dequeue()).toBe(i);
    expect(queue.isEmpty).toBe(true);
  });
});

describe("LinkedList", () => {
  it("prepends, appends and removes", () => {
    const list = new LinkedList<number>();
    list.append(2);
    list.append(3);
    list.prepend(1);

    expect(list.toArray()).toEqual([1, 2, 3]);
    expect(list.remove(2)).toBe(true);
    expect(list.toArray()).toEqual([1, 3]);
    expect(list.remove(99)).toBe(false);
    expect(list.size).toBe(2);
  });

  it("reverses in place", () => {
    const list = new LinkedList<number>();
    [1, 2, 3, 4, 5].forEach((n) => list.append(n));

    list.reverse();
    expect(list.toArray()).toEqual([5, 4, 3, 2, 1]);
  });

  it("reverses an empty and a single-item list without breaking", () => {
    const empty = new LinkedList<number>();
    empty.reverse();
    expect(empty.toArray()).toEqual([]);

    const single = new LinkedList<number>();
    single.append(7);
    single.reverse();
    expect(single.toArray()).toEqual([7]);
  });
});

describe("BinarySearchTree", () => {
  it("keeps the in-order traversal sorted — that is the invariant", () => {
    const tree = new BinarySearchTree();
    [50, 30, 70, 20, 40, 60, 80].forEach((n) => tree.insert(n));

    expect(tree.inOrder()).toEqual([20, 30, 40, 50, 60, 70, 80]);
  });

  it("finds what it contains and rejects what it doesn't", () => {
    const tree = new BinarySearchTree();
    [5, 3, 8, 1].forEach((n) => tree.insert(n));

    expect(tree.has(3)).toBe(true);
    expect(tree.has(8)).toBe(true);
    expect(tree.has(4)).toBe(false);
  });

  it("ignores duplicates", () => {
    const tree = new BinarySearchTree();
    [5, 5, 5].forEach((n) => tree.insert(n));
    expect(tree.inOrder()).toEqual([5]);
  });

  it("degenerates to a linked list on sorted input — the O(n) worst case", () => {
    const balanced = new BinarySearchTree();
    [4, 2, 6, 1, 3, 5, 7].forEach((n) => balanced.insert(n));

    const degenerate = new BinarySearchTree();
    [1, 2, 3, 4, 5, 6, 7].forEach((n) => degenerate.insert(n));

    expect(balanced.height).toBe(3); // log2(7) ≈ 3
    expect(degenerate.height).toBe(7); // one node per level: a list in disguise
  });
});

describe("MinHeap (priority queue)", () => {
  it("always pops the smallest key", () => {
    const heap = new MinHeap<string>();
    heap.push(5, "cinco");
    heap.push(1, "uno");
    heap.push(3, "tres");
    heap.push(2, "dos");

    expect(heap.pop()).toBe("uno");
    expect(heap.pop()).toBe("dos");
    expect(heap.pop()).toBe("tres");
    expect(heap.pop()).toBe("cinco");
    expect(heap.pop()).toBeUndefined();
  });

  it("drains 1.000 random keys in ascending order", () => {
    const heap = new MinHeap<number>();
    const keys = Array.from({ length: 1000 }, (_, i) => (i * 7919) % 1000);
    keys.forEach((k) => heap.push(k, k));

    const out: number[] = [];
    while (!heap.isEmpty) out.push(heap.pop()!);

    expect(out).toEqual([...keys].sort((a, b) => a - b));
  });
});

describe("HashMap", () => {
  it("sets, gets, overwrites and deletes", () => {
    const map = new HashMap<number>();
    map.set("uno", 1);
    map.set("dos", 2);
    map.set("uno", 11); // overwrite, not a second entry

    expect(map.get("uno")).toBe(11);
    expect(map.size).toBe(2);
    expect(map.has("tres")).toBe(false);
    expect(map.delete("dos")).toBe(true);
    expect(map.delete("dos")).toBe(false);
    expect(map.size).toBe(1);
  });

  it("resizes so the chains stay short — this is what keeps lookups O(1)", () => {
    const map = new HashMap<number>(8);
    for (let i = 0; i < 1000; i++) map.set(`clave-${i}`, i);

    expect(map.size).toBe(1000);
    expect(map.get("clave-500")).toBe(500);
    // Without resizing, 1000 keys in 8 buckets would mean chains of ~125.
    expect(map.worstBucket).toBeLessThan(8);
  });
});
