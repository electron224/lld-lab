import { makeLesson, type ConcurrencyBundle } from "./concurrencyShared";

export const concurrencyPatterns: ConcurrencyBundle = {
  lessons: [
    makeLesson(
      "signaling-pattern",
      "concurrency-patterns",
      "Signaling pattern",
      "One task notifies another that a condition or event occurred.",
      4,
      "Intermediate",
      "High",
      `Signaling coordinates a producer and waiter through an event or predicate. The waiter sleeps until the event is signalled; the notifier records the state and wakes the waiter.

Keep the predicate and the signal consistent. The waiter must re-check the predicate in a loop, and the signal must happen after the state change under the same lock or serialized step.

~~~js
class Signal {
  #ready = false;
  #waiters = [];
  async wait() {
    while (!this.#ready) {
      await new Promise((resolve) => this.#waiters.push(resolve));
    }
  }
  fire() {
    this.#ready = true;
    for (const resolve of this.#waiters.splice(0)) resolve();
  }
}
~~~`,
      [
        "Signal after updating the predicate other tasks check.",
        "Waiters sleep until ready, then re-check the predicate.",
      ]
    ),
    makeLesson(
      "thread-pool-pattern",
      "concurrency-patterns",
      "Thread pool pattern",
      "Reuse a bounded set of workers for many tasks.",
      4,
      "Beginner",
      "High",
      `A thread pool keeps a fixed set of workers and a queue of tasks. Submitting work does not create a new OS thread each time, and the pool bounds concurrency so memory and downstream load stay predictable.

Size the pool by workload and downstream capacity. Too few workers leave resources idle; too many cause context-switch overhead and overwhelm databases. Return a rejection or backpressure when the queue is full.

~~~js
class Pool {
  #queue = [];
  #workers = 0;
  constructor(size) { this.size = size; }
  submit(task) {
    return new Promise((resolve, reject) => {
      this.#queue.push({ task, resolve, reject });
      this.#drain();
    });
  }
  async #drain() {
    while (this.#workers < this.size && this.#queue.length) {
      const { task, resolve, reject } = this.#queue.shift();
      this.#workers++;
      Promise.resolve().then(task).then(resolve, reject).finally(() => {
        this.#workers--;
        this.#drain();
      });
    }
  }
}
~~~`,
      [
        "A pool bounds concurrency and reuses workers.",
        "Queue limits and rejection paths apply backpressure.",
      ]
    ),
    makeLesson(
      "producer-consumer-pattern",
      "concurrency-patterns",
      "Producer-consumer pattern",
      "Decouple producers and consumers through a bounded buffer.",
      4,
      "Intermediate",
      "High",
      `Producers put work into a buffer and consumers take it. A bounded buffer applies backpressure: producers block or wait when full, and consumers wait when empty.

The buffer owns the invariants: count, head, tail, and capacity. Use a blocking queue or condition variables rather than busy-wait loops. Shutdown should wake all waiting consumers so they can exit.

~~~js
class AsyncQueue {
  #items = [];
  #waiters = [];
  async put(item) {
    this.#items.push(item);
    const waiter = this.#waiters.shift();
    if (waiter) waiter(this.#items.shift());
  }
  async take() {
    if (this.#items.length) return this.#items.shift();
    return new Promise((resolve) => this.#waiters.push(resolve));
  }
}
~~~`,
      [
        "The buffer mediates speed differences and applies backpressure.",
        "Wake waiters on both put and shutdown paths.",
      ]
    ),
    makeLesson(
      "reader-writer-pattern",
      "concurrency-patterns",
      "Reader-writer pattern",
      "Share reads concurrently while writers get exclusive access.",
      4,
      "Intermediate",
      "Medium",
      `The reader-writer pattern allows many readers at once but only one writer, and no reader while a writer runs. It fits read-heavy shared state such as configuration, caches, and indexes.

Naive implementations starve writers when readers keep arriving. Fair queues or writer preference bound writer waiting. For simple state, an immutable snapshot swapped by reference is often simpler and faster.

~~~js
class RWLock {
  #readers = 0;
  #writer = false;
  async read(task) {
    while (this.#writer) await this.#changed();
    this.#readers++;
    try { return await task(); } finally { this.#readers--; }
  }
  async write(task) {
    while (this.#writer || this.#readers) await this.#changed();
    this.#writer = true;
    try { return await task(); } finally { this.#writer = false; }
  }
  async #changed() { await Promise.resolve(); }
}
~~~`,
      [
        "Readers share access; writers are exclusive.",
        "Fairness policy decides whether readers or writers can starve.",
      ]
    ),
    makeLesson(
      "future-promise-pattern",
      "concurrency-patterns",
      "Future/promise pattern",
      "Represent a result that will arrive later.",
      4,
      "Beginner",
      "High",
      `A future or promise is a placeholder for an asynchronous result. The caller receives it immediately and attaches continuations or awaits it later. Completion can be success or failure, and exactly one outcome wins.

Use composition helpers to chain work and combine results. Always handle rejection or faulted futures; an ignored failure can leak resources and hide errors.

~~~js
function loadAsync(url) {
  return fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    });
}
~~~`,
      [
        "A promise represents one future success or failure.",
        "Compose results without blocking; always attach failure handling.",
      ]
    ),
    makeLesson(
      "fork-join-pattern",
      "concurrency-patterns",
      "Fork-join pattern",
      "Split work into subtasks, run them in parallel, then combine results.",
      4,
      "Intermediate",
      "Medium",
      `Fork-join splits a task into independent subtasks, runs them concurrently, and joins their results. It fits divide-and-conquer algorithms such as parallel merge sort and range aggregation.

Only split above a threshold; tiny tasks cost more than they save. The join point must collect failures, not just values, so one failed branch cancels or fails the whole operation.

~~~js
async function sumRange(values) {
  if (values.length <= 1000) {
    return values.reduce((sum, value) => sum + value, 0);
  }
  const mid = values.length >> 1;
  const [left, right] = await Promise.all([
    sumRange(values.slice(0, mid)),
    sumRange(values.slice(mid)),
  ]);
  return left + right;
}
~~~`,
      [
        "Fork only when subtasks are independent and large enough to matter.",
        "Join results and failures together at the barrier.",
      ]
    ),
    makeLesson(
      "double-checked-locking-pattern",
      "concurrency-patterns",
      "Double-checked locking pattern",
      "Lazy initialization with a fast check and a locked re-check.",
      4,
      "Intermediate",
      "Medium",
      `Double-checked locking avoids taking a lock on every read of a lazily initialized singleton. The fast path checks whether the value exists; if not, it acquires a lock and checks again before constructing it.

The shared reference must be safely published; Java needs volatile and C# needs a suitable memory barrier or Lazy<T>. Python needs a lock or module-level initialization for lazy shared state. In JavaScript single-threaded code, a cached promise avoids duplicate initialization during async races.

~~~js
let configPromise;
function getConfig() {
  if (!configPromise) {
    configPromise = fetchConfig();
  }
  return configPromise;
}
~~~`,
      [
        "Re-check inside the lock so only one task initializes.",
        "Publish the initialized reference safely to other threads.",
      ]
    ),
  ],
  code: {
    "signaling-pattern": {
      java: [
        `class Gate {
  private boolean ready = false;

  synchronized void await() throws InterruptedException {
    while (!ready) wait();
  }

  synchronized void fire() {
    ready = true;
    notifyAll();
  }
}`,
      ],
      csharp: [
        `class Gate
{
    private readonly object gate = new object();
    private bool ready = false;

    public void Wait()
    {
        lock (gate) { while (!ready) Monitor.Wait(gate); }
    }

    public void Fire()
    {
        lock (gate) { ready = true; Monitor.PulseAll(gate); }
    }
}`,
      ],
    },
    "thread-pool-pattern": {
      java: [
        `ExecutorService pool = Executors.newFixedThreadPool(4);
try {
  for (int i = 0; i < 100; i++) {
    int job = i;
    pool.submit(() -> handle(job));
  }
} finally {
  pool.shutdown();
}`,
      ],
      csharp: [
        `var options = new ParallelOptions { MaxDegreeOfParallelism = 4 };
await Parallel.ForEachAsync(Enumerable.Range(0, 100), options,
    async (job, token) => await HandleAsync(job, token));`,
      ],
    },
    "producer-consumer-pattern": {
      java: [
        `BlockingQueue<Job> queue = new ArrayBlockingQueue<>(100);

queue.put(job);   // producer waits when full
Job next = queue.take(); // consumer waits when empty`,
      ],
      csharp: [
        `var queue = Channel.CreateBounded<Job>(100);

await queue.Writer.WriteAsync(job); // waits when full
Job next = await queue.Reader.ReadAsync(); // waits when empty`,
      ],
    },
    "reader-writer-pattern": {
      java: [
        `ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);

String read() {
  rw.readLock().lock();
  try { return state; } finally { rw.readLock().unlock(); }
}

void write(String next) {
  rw.writeLock().lock();
  try { state = next; } finally { rw.writeLock().unlock(); }
}`,
      ],
      csharp: [
        `private readonly ReaderWriterLockSlim rw = new ReaderWriterLockSlim();

string Read()
{
    rw.EnterReadLock();
    try { return state; } finally { rw.ExitReadLock(); }
}

void Write(string next)
{
    rw.EnterWriteLock();
    try { state = next; } finally { rw.ExitWriteLock(); }
}`,
      ],
    },
    "future-promise-pattern": {
      java: [
        `CompletableFuture<Config> future =
    CompletableFuture.supplyAsync(() -> fetchConfig());

future.thenAccept(config -> start(config))
      .exceptionally(error -> { log(error); return null; });`,
      ],
      csharp: [
        `Task<Config> future = Task.Run(() => FetchConfig());

await future.ContinueWith(task =>
{
    if (task.IsFaulted) Log(task.Exception);
    else Start(task.Result);
});`,
      ],
    },
    "fork-join-pattern": {
      java: [
        `class SumTask extends RecursiveTask<Long> {
  long[] values; int lo, hi;

  protected Long compute() {
    if (hi - lo <= 1000) {
      long sum = 0;
      for (int i = lo; i < hi; i++) sum += values[i];
      return sum;
    }
    int mid = (lo + hi) >>> 1;
    SumTask left = new SumTask(values, lo, mid);
    SumTask right = new SumTask(values, mid, hi);
    left.fork();
    return right.compute() + left.join();
  }
}`,
      ],
      csharp: [
        `long SumRange(long[] values, int lo, int hi)
{
    if (hi - lo <= 1000)
    {
        long sum = 0;
        for (int i = lo; i < hi; i++) sum += values[i];
        return sum;
    }
    int mid = (lo + hi) / 2;
    Task<long> left = Task.Run(() => SumRange(values, lo, mid));
    long right = SumRange(values, mid, hi);
    return left.Result + right;
}`,
      ],
    },
    "double-checked-locking-pattern": {
      java: [
        `class ConfigStore {
  private static volatile ConfigStore instance;

  static ConfigStore getInstance() {
    ConfigStore local = instance;
    if (local == null) {
      synchronized (ConfigStore.class) {
        local = instance;
        if (local == null) instance = local = new ConfigStore();
      }
    }
    return local;
  }
}`,
      ],
      csharp: [
        `class ConfigStore
{
    private static readonly Lazy<ConfigStore> instance =
        new Lazy<ConfigStore>(() => new ConfigStore());

    public static ConfigStore Instance => instance.Value;
}`,
      ],
    },
  },
};
