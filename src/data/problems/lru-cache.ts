import type { ProblemSource } from "../../types";

export const lruCache: ProblemSource = {
  id: "lru-cache",
  title: "Design LRU Cache",
  kind: "LLD Problem",
  category: "Data Structures",
  difficulty: "Beginner",
  priority: "High",
  minutes: 20,
  summary: "Build a capacity-bounded cache that evicts the least recently used entry in O(1).",
  description:
    "Implement a Least Recently Used cache. `get(key)` returns the stored value and marks the key as recently used; `put(key, value)` inserts or updates a key and marks it most recently used. When capacity is exceeded, evict the least recently used key. Both operations should be O(1).",
  requirements: [
    "Constructor takes a positive integer `capacity`; invalid capacity throws.",
    "`get(key)` returns the value, or `-1` when the key is missing.",
    "`put(key, value)` updates existing keys, refreshes their recency, and evicts the least recently used key when full.",
    "A successful `get` also refreshes recency.",
    "Both `get` and `put` run in O(1) time.",
  ],
  examples: [
    { input: "capacity 2: put(1,1), put(2,2), get(1), put(3,3)", output: "get(2) = -1, get(1) = 1, get(3) = 3", note: "Key 2 was least recently used." },
    { input: "capacity 2: put(1,1), put(2,2), put(1,10), put(3,3)", output: "Key 2 evicted; key 1 has value 10" },
  ],
  hints: [
    "JavaScript Map preserves insertion order. Deleting and re-inserting a key moves it to the end.",
    "The first key in the Map is the least recently used.",
    "On a get hit, refresh order before returning the value.",
    "On a put of an existing key, refresh recency and update the value.",
  ],
  concepts: ["Data structures", "Map ordering", "Encapsulation", "O(1) design"],
  relatedLesson: "classes-objects",
  starterCode: `class LRUCache {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Capacity must be a positive integer");
    }
    this._capacity = capacity;
    // TODO: initialize storage
  }

  get(key) {
    // TODO: return value and refresh recency, or -1 if missing.
    return -1;
  }

  put(key, value) {
    // TODO: insert/update, refresh recency, evict LRU when needed.
  }
}`,
  testCode: `test("invalid capacity is rejected", () => {
  assertThrows(() => new LRUCache(0));
  assertThrows(() => new LRUCache(-2));
  assertThrows(() => new LRUCache(1.5));
});

test("missing keys return -1", () => {
  const cache = new LRUCache(2);
  assertEqual(cache.get("nope"), -1);
});

test("evicts the least recently used entry", () => {
  const cache = new LRUCache(2);
  cache.put(1, 1);
  cache.put(2, 2);
  assertEqual(cache.get(1), 1);
  cache.put(3, 3);
  assertEqual(cache.get(2), -1);
  assertEqual(cache.get(1), 1);
  assertEqual(cache.get(3), 3);
});

test("updating an existing key refreshes recency", () => {
  const cache = new LRUCache(2);
  cache.put(1, 1);
  cache.put(2, 2);
  cache.put(1, 10);
  cache.put(3, 3);
  assertEqual(cache.get(2), -1);
  assertEqual(cache.get(1), 10);
  assertEqual(cache.get(3), 3);
});

test("capacity one keeps only the latest key", () => {
  const cache = new LRUCache(1);
  cache.put("a", 1);
  assertEqual(cache.get("a"), 1);
  cache.put("b", 2);
  assertEqual(cache.get("a"), -1);
  assertEqual(cache.get("b"), 2);
});

test("stays within capacity across many operations", () => {
  const cache = new LRUCache(3);
  cache.put(1, 1);
  cache.put(2, 2);
  cache.put(3, 3);
  cache.get(2);
  cache.put(4, 4);
  assertEqual(cache.get(1), -1);
  assertEqual(cache.get(2), 2);
  assertEqual(cache.get(3), 3);
  assertEqual(cache.get(4), 4);
});`,
  solutionCode: `class LRUCache {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Capacity must be a positive integer");
    }
    this._capacity = capacity;
    this._store = new Map();
  }

  get(key) {
    if (!this._store.has(key)) return -1;
    const value = this._store.get(key);
    this._store.delete(key);
    this._store.set(key, value);
    return value;
  }

  put(key, value) {
    if (this._store.has(key)) {
      this._store.delete(key);
    } else if (this._store.size >= this._capacity) {
      const oldest = this._store.keys().next().value;
      this._store.delete(oldest);
    }
    this._store.set(key, value);
  }
}`,
};
