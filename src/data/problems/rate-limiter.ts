import type { ProblemSource } from "../../types";

export const rateLimiter: ProblemSource = {
  id: "rate-limiter",
  title: "Design Rate Limiter",
  kind: "LLD Problem",
  category: "Infrastructure",
  difficulty: "Intermediate",
  priority: "High",
  minutes: 25,
  summary: "Implement a per-key sliding window limiter with exact timestamps and O(1) amortized work.",
  description:
    "Build a sliding-window-log rate limiter. Each key may make at most `limit` allowed requests in any window of length `windowMs`. Rejected requests do not consume quota. Requests outside the window expire and free capacity.",
  requirements: [
    "Constructor validates a positive integer `limit` and positive finite `windowMs`.",
    "`allow(key, now = Date.now())` removes timestamps at or before `now - windowMs`.",
    "If fewer than `limit` requests remain in the window, record `now` and return `true`; otherwise return `false` without recording.",
    "Keys are independent; activity for one key never affects another.",
    "The window slides, not resets on fixed boundaries: capacity frees exactly when old timestamps expire.",
  ],
  examples: [
    { input: "limit 2, window 1000; allow('a', 0), allow('a', 100), allow('a', 200)", output: "true, true, false" },
    { input: "then allow('a', 1000), allow('a', 1100)", output: "true, true", note: "At 1000 the request from 0 expires; at 1100 the request from 100 expires." },
    { input: "limit 1: allow('a', 0), allow('a', 50), allow('a', 100)", output: "true, false, true", note: "The rejected request at 50 was not recorded." },
  ],
  hints: [
    "Store an array of accepted timestamps per key in a Map.",
    "Expire timestamps where `timestamp <= now - windowMs`.",
    "Only append `now` when the request is accepted.",
    "Use a head index or slice to avoid scanning old timestamps repeatedly; mention a deque for O(1) amortized pop-front.",
  ],
  concepts: ["Sliding window", "Rate limiting", "State per key", "Data structures"],
  starterCode: `class SlidingWindowRateLimiter {
  constructor(limit, windowMs) {
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new Error("limit must be a positive integer");
    }
    if (typeof windowMs !== "number" || !Number.isFinite(windowMs) || windowMs <= 0) {
      throw new Error("windowMs must be a positive number");
    }
    this._limit = limit;
    this._windowMs = windowMs;
    this._requestsByKey = new Map();
  }

  allow(key, now = Date.now()) {
    // TODO: expire old timestamps, accept if under limit, record accepted request.
    return false;
  }
}`,
  testCode: `test("constructor validates configuration", () => {
  assertThrows(() => new SlidingWindowRateLimiter(0, 1000));
  assertThrows(() => new SlidingWindowRateLimiter(-1, 1000));
  assertThrows(() => new SlidingWindowRateLimiter(1.5, 1000));
  assertThrows(() => new SlidingWindowRateLimiter(2, 0));
  assertThrows(() => new SlidingWindowRateLimiter(2, -5));
});

test("allows up to the limit then rejects", () => {
  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assertEqual(limiter.allow("a", 0), true);
  assertEqual(limiter.allow("a", 100), true);
  assertEqual(limiter.allow("a", 200), false);
});

test("window slides and frees expired capacity exactly", () => {
  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assertEqual(limiter.allow("a", 0), true);
  assertEqual(limiter.allow("a", 100), true);
  assertEqual(limiter.allow("a", 200), false);
  assertEqual(limiter.allow("a", 1000), true);
  assertEqual(limiter.allow("a", 1000), false);
  assertEqual(limiter.allow("a", 1099), false);
  assertEqual(limiter.allow("a", 1100), true);
});

test("rejected requests are not recorded", () => {
  const limiter = new SlidingWindowRateLimiter(1, 100);
  assertEqual(limiter.allow("a", 0), true);
  assertEqual(limiter.allow("a", 50), false);
  assertEqual(limiter.allow("a", 100), true);
});

test("keys have independent quotas", () => {
  const limiter = new SlidingWindowRateLimiter(1, 100);
  assertEqual(limiter.allow("a", 0), true);
  assertEqual(limiter.allow("b", 0), true);
  assertEqual(limiter.allow("a", 50), false);
  assertEqual(limiter.allow("b", 50), false);
  assertEqual(limiter.allow("a", 100), true);
  assertEqual(limiter.allow("b", 100), true);
});

test("default timestamp and repeated burst", () => {
  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assertEqual(limiter.allow("u"), true);
  assertEqual(limiter.allow("u"), true);
  assertEqual(limiter.allow("u"), false);
});`,
  solutionCode: `class SlidingWindowRateLimiter {
  constructor(limit, windowMs) {
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new Error("limit must be a positive integer");
    }
    if (typeof windowMs !== "number" || !Number.isFinite(windowMs) || windowMs <= 0) {
      throw new Error("windowMs must be a positive number");
    }
    this._limit = limit;
    this._windowMs = windowMs;
    this._requestsByKey = new Map();
  }

  allow(key, now = Date.now()) {
    const timestamps = this._requestsByKey.get(key) ?? [];
    const cutoff = now - this._windowMs;

    let firstValid = 0;
    while (firstValid < timestamps.length && timestamps[firstValid] <= cutoff) {
      firstValid++;
    }
    const active = firstValid > 0 ? timestamps.slice(firstValid) : timestamps;

    if (active.length >= this._limit) {
      this._requestsByKey.set(key, active);
      return false;
    }
    active.push(now);
    this._requestsByKey.set(key, active);
    return true;
  }
}`,
};
