import { makeLesson, type ConcurrencyBundle } from "./concurrencyShared";

export const concurrencyPart2: ConcurrencyBundle = {
  lessons: [
    makeLesson(
      "deadlock",
      "concurrency-hazards",
      "Deadlock",
      "Circular waiting where no task can make progress.",
      5,
      "Intermediate",
      "High",
      `A deadlock exists when tasks wait for each other and none can proceed. Four conditions must hold together: mutual exclusion, holding a resource while waiting, no preemption, and circular wait.

Break one condition. The most practical is circular wait: define a global lock order and acquire every lock in that order. Timeouts and try-lock can recover, but ordering prevents the cycle.

~~~js
async function transfer(from, to, amount, lockA, lockB) {
  const [first, second] = from.id < to.id ? [lockA, lockB] : [lockB, lockA];
  await first.acquire();
  try {
    await second.acquire();
    try { moveMoney(from, to, amount); }
    finally { second.release(); }
  } finally { first.release(); }
}
~~~`,
      [
        "A global lock order removes circular wait.",
        "Prefer try-lock with timeout when ordering cannot be enforced across systems.",
      ]
    ),
    makeLesson(
      "livelock",
      "concurrency-hazards",
      "Livelock",
      "Tasks keep reacting to each other but make no progress.",
      4,
      "Intermediate",
      "Medium",
      `In livelock every involved task keeps running and changing state, yet none completes useful work. Two tasks may repeatedly back off and retry in lockstep, colliding forever.

Add randomized exponential backoff and a bounded retry count. If the system cannot guarantee progress, report failure instead of looping indefinitely.

~~~js
async function retryWithBackoff(attempt) {
  for (let i = 0; i < 5; i++) {
    if (await tryWork()) return true;
    const delay = 10 * 2 ** i + Math.random() * 10;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return false;
}
~~~`,
      [
        "Livelock is a failure of progress, not a stuck state you can see in a stack trace.",
        "Random backoff plus bounded retries prevents lockstep collisions.",
      ]
    ),
    makeLesson(
      "starvation",
      "concurrency-hazards",
      "Starvation",
      "A ready task never gets the resource it needs.",
      4,
      "Intermediate",
      "Medium",
      `Starvation means a task is runnable but never scheduled or granted the lock it needs, because other tasks keep winning. Unfair locks, priority scheduling, or continuous high-priority traffic can starve low-priority work.

Use fair, FIFO lock queues, rate limits, or aging that raises the priority of waiting tasks. Fairness has a throughput cost, so apply it where bounded waiting matters.

~~~js
class FairLock {
  #queue = [];
  #busy = false;
  async acquire() {
    if (!this.#busy) { this.#busy = true; return; }
    await new Promise((resolve) => this.#queue.push(resolve));
  }
  release() {
    const next = this.#queue.shift();
    if (next) next(); else this.#busy = false;
  }
}
~~~`,
      [
        "Starvation is an unfairness problem, not a deadlock.",
        "Fair queues and aging bound waiting time at the cost of throughput.",
      ]
    ),
    makeLesson(
      "lost-signal-wakeup",
      "concurrency-hazards",
      "Lost signal or wakeup",
      "A notification arrives before the waiter starts waiting.",
      4,
      "Intermediate",
      "High",
      `A lost wakeup occurs when a signal is sent before the waiter reaches its wait call. The waiter then sleeps forever because the event already happened.

Protect both the predicate check and the wait with the same lock. The signaller must update the predicate under the lock before signalling. Always use a while loop or a recorded flag so the waiter checks state before sleeping.

~~~js
class Gate {
  #open = false;
  #waiters = [];
  async wait() {
    if (this.#open) return;
    await new Promise((resolve) => this.#waiters.push(resolve));
  }
  open() {
    this.#open = true;
    for (const resolve of this.#waiters.splice(0)) resolve();
  }
}
~~~`,
      [
        "Update the predicate under the lock before signalling.",
        "A recorded flag prevents a signal from disappearing before wait begins.",
      ]
    ),
    makeLesson(
      "spurious-wakeup",
      "concurrency-hazards",
      "Spurious wakeup",
      "A wait can return without a matching signal.",
      4,
      "Intermediate",
      "High",
      `Some wait primitives may wake spuriously, meaning wait returns even though no signal arrived. Code that assumes a signal already happened can read an empty queue or stale state.

Re-check the predicate in a while loop after every wakeup. The loop both absorbs spurious wakeups and handles wakeups caused by other waiters taking the resource first.

~~~js
async function take(queue, gate) {
  while (queue.length === 0) {
    await gate.wait();
  }
  return queue.shift();
}
~~~`,
      [
        "Always wait in a loop that re-checks the condition.",
        "A wakeup is a hint to retry, not proof that the predicate is true.",
      ]
    ),
    makeLesson(
      "thread-leakage",
      "concurrency-hazards",
      "Thread leakage",
      "Unstopped threads and tasks consume resources forever.",
      4,
      "Intermediate",
      "Medium",
      `Thread leakage happens when threads, tasks, timers, or executors are created and never stopped. Each leaked worker holds stack memory, file handles, or references to domain objects.

Give every worker an owner and a shutdown path. Close executors, cancel tasks with a token, clear timers, and terminate workers in finally blocks or application shutdown hooks.

~~~js
const controller = new AbortController();
const timer = setInterval(() => poll(controller.signal), 1000);

function stop() {
  clearInterval(timer);
  controller.abort();
}
~~~`,
      [
        "Every spawned worker needs a clear owner and a stop path.",
        "Use cancellation tokens or AbortController instead of killing threads abruptly.",
      ]
    ),
    makeLesson(
      "priority-inversion",
      "concurrency-hazards",
      "Priority inversion",
      "A low-priority task blocks high-priority progress.",
      4,
      "Intermediate",
      "Low",
      `Priority inversion occurs when a low-priority task holds a lock needed by a high-priority task, while medium-priority work keeps running. The high-priority task waits behind lower-priority work.

Real-time systems use priority inheritance or a priority ceiling. General applications reduce the risk by making critical sections short, avoiding priority-based scheduling, and using bounded queues.

~~~js
// Keep critical sections tiny; scheduling priority alone does not fix inversion.
lock.acquire();
try {
  updateSharedState();
} finally {
  lock.release();
}
~~~`,
      [
        "Long critical sections turn priority differences into blocking delays.",
        "Priority inheritance or ceilings are needed when guaranteed latency matters.",
      ]
    ),
    makeLesson(
      "coarse-vs-fine-grained-locking",
      "locking-strategies",
      "Coarse-grained vs fine-grained locking",
      "One global lock versus many smaller locks.",
      5,
      "Intermediate",
      "High",
      `A coarse lock protects a large structure with one mutex. It is simple and easy to reason about, but serializes unrelated operations. A fine-grained design uses many locks, such as one per account or bucket, so unrelated work proceeds in parallel.

Finer locks improve concurrency but add deadlock risk, memory overhead, and harder invariants. Start coarse, measure contention, and split only the hot path.

~~~js
const locks = new Map();
function lockFor(id) {
  if (!locks.has(id)) locks.set(id, new Mutex());
  return locks.get(id);
}
async function debit(account, amount) {
  await lockFor(account.id).run(() => account.balance -= amount);
}
~~~`,
      [
        "Coarse locks are simpler; fine-grained locks scale with independent keys.",
        "Split locks only where measurements show contention on a hot path.",
      ]
    ),
    makeLesson(
      "reentrant-locks",
      "locking-strategies",
      "Reentrant locks",
      "The same owner can acquire the lock again safely.",
      4,
      "Intermediate",
      "Medium",
      `A reentrant lock recognizes an owner that already holds it and increments a hold count instead of blocking. Java synchronized and ReentrantLock are reentrant. C# lock and Monitor are reentrant for the owning thread. Python threading.RLock is reentrant for the owning thread.

If an object calls another method that acquires the same lock, a non-reentrant lock would deadlock against itself. Keep reentrancy scope clear so release counts stay balanced.

~~~js
// Async locks need an explicit owner token to be reentrant.
class ReentrantLock {
  #owner = null;
  #depth = 0;
  async acquire(owner) {
    if (this.#owner === owner) { this.#depth++; return; }
    // acquire and set owner, depth = 1
  }
  release(owner) {
    if (this.#owner !== owner) throw new Error("Not owner");
    if (--this.#depth === 0) this.#owner = null;
  }
}
~~~`,
      [
        "Reentrancy lets one owner re-enter a lock without self-deadlock.",
        "Track hold count or owner tokens so each acquire has one release.",
      ]
    ),
    makeLesson(
      "try-lock-and-timed-locking",
      "locking-strategies",
      "Try-lock and timed locking",
      "Avoid waiting forever by bounding lock acquisition.",
      4,
      "Intermediate",
      "Medium",
      `tryLock attempts to acquire a lock without waiting indefinitely. A timed version waits up to a deadline, then gives up so the caller can retry, fall back, or report failure.

This improves availability and enables deadlock recovery, but callers must handle the failure path correctly. A timeout is not a correctness proof; invariants still need a safe state when the lock is not acquired.

~~~js
async function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("lock timeout")), ms)),
  ]);
}

// await withTimeout(lock.acquire(), 200);
~~~`,
      [
        "Timed acquisition turns an indefinite hang into an explicit failure path.",
        "Do not rely on timeouts to hide broken lock ordering.",
      ]
    ),
    makeLesson(
      "optimistic-vs-pessimistic-locking",
      "locking-strategies",
      "Optimistic vs pessimistic locking",
      "Retry on conflict versus block before access.",
      5,
      "Intermediate",
      "High",
      `Pessimistic locking acquires exclusive access before reading or writing. It is predictable when conflicts are frequent. Optimistic locking reads without a lock, records a version, and commits only if the version is unchanged; otherwise it retries.

Optimistic designs shine when conflicts are rare and reads dominate. Under heavy write contention they waste work retrying. Pessimistic locks reduce retries but serialize access.

~~~js
function increment(state) {
  const version = state.version;
  const next = { value: state.value + 1, version: version + 1 };
  return state.version === version ? next : increment(state);
}
~~~`,
      [
        "Optimistic concurrency trades retries for fewer locks.",
        "Pessimistic concurrency trades waiting for predictable exclusive access.",
      ]
    ),
    makeLesson(
      "two-phase-locking",
      "locking-strategies",
      "Two-phase locking",
      "Grow the lock set, then shrink it; never both at once.",
      5,
      "Intermediate",
      "Medium",
      `Two-phase locking (2PL) has a growing phase that acquires locks and a shrinking phase that releases them. A transaction must not acquire a new lock after releasing any lock.

Strict 2PL holds every lock until commit, which simplifies rollback and serializability. In application code, ordering locks in one phase and releasing them together is the same discipline that prevents cycles.

~~~js
const held = [];
acquire(held, accountA);
acquire(held, accountB); // growing phase
try { transfer(accountA, accountB); }
finally { releaseAll(held); } // shrinking phase
~~~`,
      [
        "2PL guarantees serializability by separating lock growth from lock release.",
        "Strict 2PL holds locks to commit and avoids cascading rollback complexity.",
      ]
    ),
    makeLesson(
      "compare-and-swap",
      "lock-free",
      "Compare-and-swap (CAS)",
      "Atomically replace a value only if it still matches the expected value.",
      5,
      "Intermediate",
      "High",
      `Compare-and-swap reads a memory location, compares it with an expected value, and writes a new value only when they match, all as one atomic operation. On failure the caller reads again and retries.

CAS enables lock-free counters and stacks because a failing task never blocks others. The cost is contention and retry loops; an ABA problem can occur when a value changes from A to B and back to A between the read and the swap.

~~~js
const shared = new Int32Array(new SharedArrayBuffer(4));
function increment() {
  let current = Atomics.load(shared, 0);
  while (Atomics.compareExchange(shared, 0, current, current + 1) !== current) {
    current = Atomics.load(shared, 0);
  }
}
~~~`,
      [
        "CAS retries instead of blocking when another task wins the race.",
        "Watch for ABA and high contention on single hot locations.",
      ]
    ),
    makeLesson(
      "atomic-operations",
      "lock-free",
      "Atomic operations",
      "Indivisible reads and read-modify-write operations.",
      4,
      "Beginner",
      "High",
      `An atomic operation completes as one indivisible step, so no other task observes it halfway through. Atomics cover loads, stores, increments, exchange, compare-and-swap, and fetch-and-add depending on the language.

Use atomic primitives for counters, flags, and simple state transitions. They do not make a multi-field invariant atomic; if two fields must change together, a lock or an immutable snapshot is usually clearer.

~~~js
const shared = new Int32Array(new SharedArrayBuffer(4));
Atomics.add(shared, 0, 1);
const value = Atomics.load(shared, 0);
~~~`,
      [
        "Atomic operations make one memory transition indivisible.",
        "Multiple fields still need a lock or immutable snapshot to stay consistent.",
      ]
    ),
  ],
  code: {
    deadlock: {
      java: [
        `Object first = accountA.id < accountB.id ? lockA : lockB;
Object second = first == lockA ? lockB : lockA;

synchronized (first) {
  synchronized (second) {
    transfer(accountA, accountB);
  }
}`,
      ],
      csharp: [
        `object first = accountA.Id < accountB.Id ? lockA : lockB;
object second = first == lockA ? lockB : lockA;

lock (first)
{
    lock (second)
    {
        Transfer(accountA, accountB);
    }
}`,
      ],
    },
    livelock: {
      java: [
        `for (int i = 0; i < 5; i++) {
  if (tryWork()) return true;
  Thread.sleep(10L * (1L << i) + ThreadLocalRandom.current().nextInt(10));
}
return false;`,
      ],
      csharp: [
        `for (int i = 0; i < 5; i++)
{
    if (TryWork()) return true;
    await Task.Delay(10 * (1 << i) + Random.Shared.Next(10));
}
return false;`,
      ],
    },
    starvation: {
      java: [
        `ReentrantLock fair = new ReentrantLock(true);

fair.lock();
try { updateSharedState(); } finally { fair.unlock(); }`,
      ],
      csharp: [
        `// C# locks are not fair. Use a FIFO queue or Channel for fair handoff.
var work = Channel.CreateUnbounded<Job>();
await work.Writer.WriteAsync(new Job("low-priority"));
var next = await work.Reader.ReadAsync();`,
      ],
    },
    "lost-signal-wakeup": {
      java: [
        `class Gate {
  private final ReentrantLock lock = new ReentrantLock();
  private final Condition opened = lock.newCondition();
  private boolean open = false;

  void await() throws InterruptedException {
    lock.lock();
    try {
      while (!open) opened.await();
    } finally { lock.unlock(); }
  }

  void open() {
    lock.lock();
    try { open = true; opened.signalAll(); } finally { lock.unlock(); }
  }
}`,
      ],
      csharp: [
        `class Gate
{
    private readonly object gate = new object();
    private bool open = false;

    public void Wait()
    {
        lock (gate) { while (!open) Monitor.Wait(gate); }
    }

    public void Open()
    {
        lock (gate) { open = true; Monitor.PulseAll(gate); }
    }
}`,
      ],
    },
    "spurious-wakeup": {
      java: [
        `synchronized (queue) {
  while (queue.isEmpty()) {
    queue.wait(); // re-check after every wakeup
  }
  return queue.remove(0);
}`,
      ],
      csharp: [
        `lock (queue)
{
    while (queue.Count == 0)
    {
        Monitor.Wait(queue); // re-check after every wakeup
    }
    return queue.Dequeue();
}`,
      ],
    },
    "thread-leakage": {
      java: [
        `ExecutorService pool = Executors.newFixedThreadPool(4);
try {
  pool.submit(() -> handleJob());
} finally {
  pool.shutdown();
  pool.awaitTermination(5, TimeUnit.SECONDS);
}`,
      ],
      csharp: [
        `var cts = new CancellationTokenSource();
var worker = Task.Run(() => PollAsync(cts.Token));
try { await DoWorkAsync(); }
finally { cts.Cancel(); await worker; cts.Dispose(); }`,
      ],
    },
    "priority-inversion": {
      java: [
        `synchronized (shared) {
  // Keep the critical section short; Java has no priority inheritance.
  updateSharedState();
}`,
      ],
      csharp: [
        `lock (shared)
{
    // Keep the critical section short; C# has no priority inheritance.
    UpdateSharedState();
}`,
      ],
    },
    "coarse-vs-fine-grained-locking": {
      java: [
        `ConcurrentHashMap<String, ReentrantLock> locks = new ConcurrentHashMap<>();
ReentrantLock lock = locks.computeIfAbsent(account.id, id -> new ReentrantLock());

lock.lock();
try { account.balance -= amount; } finally { lock.unlock(); }`,
      ],
      csharp: [
        `var locks = new ConcurrentDictionary<string, object>();
object gate = locks.GetOrAdd(account.Id, _ => new object());

lock (gate) { account.Balance -= amount; }`,
      ],
    },
    "reentrant-locks": {
      java: [
        `synchronized void transfer(Account to, int amount) {
  debit(amount);
  to.credit(amount); // same thread can re-enter synchronized methods
}

synchronized void debit(int amount) { balance -= amount; }`,
      ],
      csharp: [
        `lock (gate)
{
    TransferLocked(to, amount); // same thread can re-enter lock(gate)
}

void TransferLocked(Account to, int amount)
{
    lock (gate)
    {
        balance -= amount;
        to.balance += amount;
    }
}`,
      ],
    },
    "try-lock-and-timed-locking": {
      java: [
        `if (!lock.tryLock(200, TimeUnit.MILLISECONDS)) {
  throw new IllegalStateException("Could not acquire lock in time");
}
try { updateSharedState(); } finally { lock.unlock(); }`,
      ],
      csharp: [
        `if (!Monitor.TryEnter(gate, 200))
{
    throw new TimeoutException("Could not acquire lock in time");
}
try { UpdateSharedState(); } finally { Monitor.Exit(gate); }`,
      ],
    },
    "optimistic-vs-pessimistic-locking": {
      java: [
        `class Versioned {
  private final AtomicReference<Snapshot> ref =
      new AtomicReference<>(new Snapshot(0, 0));

  boolean increment() {
    Snapshot cur = ref.get();
    return ref.compareAndSet(cur, new Snapshot(cur.value() + 1, cur.version() + 1));
  }
}`,
      ],
      csharp: [
        `class Versioned
{
    private Snapshot current = new Snapshot(0, 0);
    private readonly object gate = new object();

    public bool Increment()
    {
        lock (gate)
        {
            current = new Snapshot(current.Value + 1, current.Version + 1);
            return true;
        }
    }
}`,
      ],
    },
    "two-phase-locking": {
      java: [
        `List<Lock> held = new ArrayList<>();
lock(held, accountA.lock);
lock(held, accountB.lock); // growing phase
try { transfer(accountA, accountB); }
finally {
  for (Lock lock : held) lock.unlock(); // shrinking phase
}`,
      ],
      csharp: [
        `var held = new List<object>();
lock (held) { held.Add(accountA.Gate); Monitor.Enter(accountA.Gate); }
lock (held) { held.Add(accountB.Gate); Monitor.Enter(accountB.Gate); }
try { Transfer(accountA, accountB); }
finally { foreach (object gate in held) Monitor.Exit(gate); }`,
      ],
    },
    "compare-and-swap": {
      java: [
        `AtomicInteger counter = new AtomicInteger();

void increment() {
  int current;
  do {
    current = counter.get();
  } while (!counter.compareAndSet(current, current + 1));
}`,
      ],
      csharp: [
        `int counter = 0;

void Increment()
{
    int current;
    do
    {
        current = Volatile.Read(ref counter);
    }
    while (Interlocked.CompareExchange(ref counter, current + 1, current) != current);
}`,
      ],
    },
    "atomic-operations": {
      java: [
        `AtomicInteger counter = new AtomicInteger();
counter.incrementAndGet();
int value = counter.get();

LongAdder writes = new LongAdder();
writes.increment();`,
      ],
      csharp: [
        `int counter = 0;
Interlocked.Increment(ref counter);
int value = Volatile.Read(ref counter);

long writes = 0;
Interlocked.Increment(ref writes);`,
      ],
    },
  },
};
