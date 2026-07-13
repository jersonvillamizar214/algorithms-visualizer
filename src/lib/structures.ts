// Data structures written from scratch — no built-ins standing in for them.
// Each one exists to make a specific trade-off visible.

// ── Stack (LIFO) ──────────────────────────────────────────────────────────────
export class Stack<T> {
  private items: T[] = [];

  push(value: T): void {
    this.items.push(value);
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }
  get size(): number {
    return this.items.length;
  }
  get isEmpty(): boolean {
    return this.items.length === 0;
  }
}

// ── Queue (FIFO) ──────────────────────────────────────────────────────────────
/**
 * Backed by a head pointer instead of `Array.shift()`. `shift()` re-indexes the
 * whole array — O(n) per dequeue, which quietly turns a BFS into O(n²).
 */
export class Queue<T> {
  private items: T[] = [];
  private head = 0;

  enqueue(value: T): void {
    this.items.push(value);
  }

  dequeue(): T | undefined {
    if (this.head >= this.items.length) return undefined;
    const value = this.items[this.head++];

    // Compact once the dead prefix dominates, so memory stays bounded.
    if (this.head > 32 && this.head * 2 >= this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return value;
  }

  get size(): number {
    return this.items.length - this.head;
  }
  get isEmpty(): boolean {
    return this.size === 0;
  }
}

// ── Singly linked list ────────────────────────────────────────────────────────
interface ListNode<T> {
  value: T;
  next: ListNode<T> | null;
}

export class LinkedList<T> {
  private head: ListNode<T> | null = null;
  private count = 0;

  /** O(1) — the reason a linked list exists at all. */
  prepend(value: T): void {
    this.head = { value, next: this.head };
    this.count++;
  }

  /** O(n) — no random access; the list must be walked. */
  append(value: T): void {
    const node: ListNode<T> = { value, next: null };
    if (!this.head) {
      this.head = node;
    } else {
      let current = this.head;
      while (current.next) current = current.next;
      current.next = node;
    }
    this.count++;
  }

  remove(value: T): boolean {
    if (!this.head) return false;
    if (this.head.value === value) {
      this.head = this.head.next;
      this.count--;
      return true;
    }
    let current = this.head;
    while (current.next) {
      if (current.next.value === value) {
        current.next = current.next.next;
        this.count--;
        return true;
      }
      current = current.next;
    }
    return false;
  }

  /** In-place reversal — the classic interview question. */
  reverse(): void {
    let previous: ListNode<T> | null = null;
    let current = this.head;
    while (current) {
      const next: ListNode<T> | null = current.next;
      current.next = previous;
      previous = current;
      current = next;
    }
    this.head = previous;
  }

  toArray(): T[] {
    const out: T[] = [];
    let current = this.head;
    while (current) {
      out.push(current.value);
      current = current.next;
    }
    return out;
  }

  get size(): number {
    return this.count;
  }
}

// ── Binary search tree ────────────────────────────────────────────────────────
interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

export class BinarySearchTree {
  private root: TreeNode | null = null;

  insert(value: number): void {
    const node: TreeNode = { value, left: null, right: null };
    if (!this.root) {
      this.root = node;
      return;
    }
    let current = this.root;
    for (;;) {
      if (value < current.value) {
        if (!current.left) {
          current.left = node;
          return;
        }
        current = current.left;
      } else if (value > current.value) {
        if (!current.right) {
          current.right = node;
          return;
        }
        current = current.right;
      } else {
        return; // no duplicates
      }
    }
  }

  /** O(log n) when balanced — and O(n) when it isn't. */
  has(value: number): boolean {
    let current = this.root;
    while (current) {
      if (value === current.value) return true;
      current = value < current.value ? current.left : current.right;
    }
    return false;
  }

  /** In-order traversal returns the values sorted. That IS the invariant. */
  inOrder(): number[] {
    const out: number[] = [];
    const walk = (node: TreeNode | null) => {
      if (!node) return;
      walk(node.left);
      out.push(node.value);
      walk(node.right);
    };
    walk(this.root);
    return out;
  }

  get height(): number {
    const measure = (node: TreeNode | null): number =>
      node ? 1 + Math.max(measure(node.left), measure(node.right)) : 0;
    return measure(this.root);
  }
}

// ── Min-heap (priority queue) ─────────────────────────────────────────────────
/**
 * Stored as a flat array: children of i live at 2i+1 and 2i+2. No pointers, and
 * the smallest element is always at index 0 — which is what makes Dijkstra's
 * "next closest node" an O(log n) question instead of an O(n) scan.
 */
export class MinHeap<T> {
  private items: { key: number; value: T }[] = [];

  push(key: number, value: T): void {
    this.items.push({ key, value });
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.items[parent].key <= this.items[i].key) break;
      [this.items[parent], this.items[i]] = [this.items[i], this.items[parent]];
      i = parent;
    }
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;

    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let smallest = i;
        if (left < this.items.length && this.items[left].key < this.items[smallest].key) {
          smallest = left;
        }
        if (right < this.items.length && this.items[right].key < this.items[smallest].key) {
          smallest = right;
        }
        if (smallest === i) break;
        [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
        i = smallest;
      }
    }
    return top.value;
  }

  get size(): number {
    return this.items.length;
  }
  get isEmpty(): boolean {
    return this.items.length === 0;
  }
}

// ── Hash map (separate chaining) ──────────────────────────────────────────────
/**
 * O(1) average lookup — but only while the load factor stays low and the hash
 * spreads keys evenly. Every key landing in one bucket degrades it to O(n),
 * which is the honest caveat behind "hash maps are constant time".
 */
export class HashMap<V> {
  private buckets: [string, V][][];
  private count = 0;

  constructor(private capacity = 16) {
    this.buckets = Array.from({ length: capacity }, () => []);
  }

  private hash(key: string): number {
    // FNV-1a: cheap and well-distributed.
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % this.capacity;
  }

  set(key: string, value: V): void {
    const bucket = this.buckets[this.hash(key)];
    const existing = bucket.find(([k]) => k === key);
    if (existing) {
      existing[1] = value;
      return;
    }
    bucket.push([key, value]);
    this.count++;

    // Resize past a 0.75 load factor, or the chains grow and lookups drift to O(n).
    if (this.count / this.capacity > 0.75) this.resize();
  }

  get(key: string): V | undefined {
    return this.buckets[this.hash(key)].find(([k]) => k === key)?.[1];
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    const bucket = this.buckets[this.hash(key)];
    const index = bucket.findIndex(([k]) => k === key);
    if (index === -1) return false;
    bucket.splice(index, 1);
    this.count--;
    return true;
  }

  private resize(): void {
    const entries = this.buckets.flat();
    this.capacity *= 2;
    this.buckets = Array.from({ length: this.capacity }, () => []);
    this.count = 0;
    for (const [key, value] of entries) this.set(key, value);
  }

  get size(): number {
    return this.count;
  }

  /** Longest chain — how far the map has drifted from its O(1) promise. */
  get worstBucket(): number {
    return Math.max(...this.buckets.map((b) => b.length));
  }
}
