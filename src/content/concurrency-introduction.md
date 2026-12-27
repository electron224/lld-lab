# Introduction to concurrency

## What concurrency means

Concurrency is the ability of a system to make progress on multiple tasks during overlapping time periods. The tasks do not have to run at the exact same instant; the system switches between them so each one advances.

Think of one cook preparing soup and salad. The cook chops vegetables, checks the pot, returns to the salad, and then stirs the soup. At any instant the cook does one thing, but both dishes move toward completion. That interleaving is concurrency.

**Parallelism** is related but different: multiple workers execute tasks at the same instant on separate CPU cores. Concurrency is about managing several tasks; parallelism is about executing several tasks simultaneously. A single-core system can be concurrent through interleaving, while a parallel system is also concurrent.

## Why concurrency helps

- **Responsiveness:** A user interface can keep accepting clicks and keystrokes while a slow network request or file download runs in the background.
- **Resource utilization:** While one request waits for a database, disk, or external API, the CPU can work on another request instead of sitting idle.
- **Throughput:** Overlapping waiting periods lets more operations finish per second for I/O-bound work. For CPU-bound work, parallelism spreads computation across multiple cores.

If requests spend most of their time waiting on I/O, a single-threaded server leaves the CPU idle for much of each request. Handling several requests concurrently keeps the CPU busier. The gain is not free: coordination adds overhead, so ten concurrent requests rarely produce an exact tenfold speedup.

## Why concurrency is difficult

### Non-determinism

A sequential program usually produces the same result for the same input. A concurrent program has several possible interleavings because the scheduler decides which task runs next. Different runs can produce different results from identical input.

An interleaving bug may appear once in a thousand runs, often only under production load. That makes reasoning, reproducing, and testing much harder than with sequential code.

### Race conditions and lost updates

A race condition exists when correctness depends on timing. Two tasks read the same value, compute an update, and write it back. If both read before either writes, the second write overwrites the first.

~~~js
let counter = 0;

async function increment() {
  const current = counter;      // both tasks can read 0
  await Promise.resolve();      // yield allows the other task to interleave
  counter = current + 1;        // second write overwrites the first
}

await Promise.all([increment(), increment()]);
// counter can be 1 instead of 2
~~~

This is a **lost update**. The check-then-act pattern has the same problem: checking that a spot is free and then occupying it must not allow another task to take the spot in between.

### Deadlocks

A deadlock occurs when tasks wait for each other and none can proceed. If task A holds lock 1 and waits for lock 2, while task B holds lock 2 and waits for lock 1, the program stops making progress. A common defense is to acquire multiple locks in one consistent global order.

### Debugging difficulty

Concurrent bugs are intermittent. They depend on timing, and observing them changes timing: prints, breakpoints, and debuggers can make the bug disappear. This is often called a **heisenbug**. Stress tests, logging with timestamps, and reasoning about invariants help more than hoping a single local run proves correctness.

### Complexity

Even when the code is correct, concurrent programs are harder to read. The reader must track which state is shared, which lock protects each invariant, what happens under every ordering, and whether the compiler or CPU can reorder operations.

## Where concurrency appears

- **Operating systems:** Processes and threads share CPU time, memory, devices, and file systems under a scheduler.
- **Web servers:** One server handles many requests and overlaps database queries, API calls, disk reads, and computation.
- **Databases:** Many queries and transactions run together. Locks, MVCC, and isolation levels keep concurrent reads and writes consistent.
- **User interfaces:** The main thread handles input and rendering while background work performs network calls and heavy computation.
- **Distributed systems:** Requests cross load balancers, services, caches, databases, and queues. Each hop is concurrent and can fail, time out, or arrive out of order.

## Guarding a critical section

1. **Name the shared mutable state.** State exactly what multiple tasks read or write.
2. **Name the invariant.** Example: "counter equals the number of completed increments."
3. **Make the check-then-act atomic.** Keep the smallest correct region protected and do not yield inside it.
4. **Choose the language mechanism:**
   - JavaScript runs user code on one event loop, but asynchronous yields interleave tasks. Keep read-modify-write synchronous with no `await` between steps; use Web Workers and `SharedArrayBuffer` with `Atomics` when memory is truly shared across workers.
   - Java uses `synchronized`, `ReentrantLock`, or `java.util.concurrent` atomics.
   - C# uses `lock`, `Monitor`, `Interlocked`, or the Task Parallel Library.
   - Python uses `threading.Lock`, `threading.RLock`, or multiprocessing primitives. The GIL does not make compound read-modify-write operations atomic.

~~~js
class Counter {
  #value = 0;

  increment() {
    // Synchronous critical section: no await between read and write.
    const current = this.#value;
    this.#value = current + 1;
  }

  get value() {
    return this.#value;
  }
}
~~~

For a Java, C#, or Python multithreaded version, the same critical section must be protected by a lock. Switch the language selector above to compare.

## Interview checklist

- Identify the tasks that make progress concurrently.
- Point to shared mutable state and the invariant it must preserve.
- Guard only the critical section needed for correctness.
- Explain the benefit: responsiveness, resource utilization, or throughput.
- Explain the cost: scheduling, lock contention, and reduced parallelism.
- Mention locking order to prevent deadlocks.
- Describe a test plan: repeated stress runs, interleaving tests, and race-detector tools where available.
