import { makeLesson, type ConcurrencyBundle } from "./concurrencyShared";

export const concurrencyPart1: ConcurrencyBundle = {
  lessons: [
    makeLesson(
      "concurrency-vs-parallelism",
      "concurrency",
      "Concurrency vs parallelism",
      "Interleaving progress versus executing at the same instant.",
      4,
      "Beginner",
      "High",
      `Concurrency structures a program so several tasks can make progress during overlapping periods. The scheduler interleaves them, and one CPU core can run a concurrent program without any two tasks executing at the same instant.

Parallelism executes tasks simultaneously on separate cores. A web server can be concurrent while awaiting database replies, and that same design can run in parallel across worker threads or machines. Use concurrency to hide waiting; use parallelism to shorten CPU-bound work.

~~~js
const loadUser = () => Promise.resolve("user");
const loadOrders = () => Promise.resolve(["order"]);

// Both requests are in flight together, but JavaScript runs callbacks on one event loop.
const [user, orders] = await Promise.all([loadUser(), loadOrders()]);
~~~`,
      [
        "Concurrency is about interleaved progress; parallelism is about simultaneous execution.",
        "Concurrency helps waiting tasks; parallelism helps CPU-bound work.",
      ]
    ),
    makeLesson(
      "processes-vs-threads",
      "concurrency",
      "Processes vs threads",
      "Isolation boundaries versus shared-memory execution units.",
      4,
      "Beginner",
      "High",
      `A process owns an isolated address space, file descriptors, and OS resources. A thread is an execution path inside one process. Threads share the process heap, so communication is fast but shared mutation needs synchronization.

Processes are heavier and communicate through pipes, sockets, or shared memory. Threads are lighter and can share objects directly. A crash in one process usually stays isolated; one bad thread can corrupt the whole process.

~~~js
// A Web Worker is closer to an isolated process: messages cross a boundary.
const worker = new Worker("worker.js");
worker.postMessage({ job: "sort", values: [3, 1, 2] });
worker.onmessage = (event) => console.log(event.data);
~~~`,
      [
        "Processes isolate memory; threads share memory inside one process.",
        "Shared memory makes thread communication cheap but creates race risks.",
      ]
    ),
    makeLesson(
      "thread-lifecycle-and-states",
      "concurrency",
      "Thread lifecycle and states",
      "New, runnable, blocked or waiting, and terminated.",
      4,
      "Beginner",
      "High",
      `A thread starts in a new state, becomes runnable when scheduled, and may enter blocked or waiting states while it needs a lock, a signal, or I/O. It finishes in a terminated state.

Calling start or scheduling a task does not run it immediately. A waiting thread cannot make progress until its condition is satisfied. Cancellation should be cooperative so a thread never stops in the middle of a critical section.

~~~js
// JavaScript hides OS thread states behind the event loop.
const task = Promise.resolve().then(() => "ran");
console.log("scheduled");
await task; // runnable when the current turn yields
~~~`,
      [
        "Scheduling controls when runnable work actually runs.",
        "Blocked or waiting threads need a lock, signal, timeout, or event to resume.",
      ]
    ),
    makeLesson(
      "race-conditions-and-critical-sections",
      "concurrency",
      "Race conditions and critical sections",
      "Check-then-act and read-modify-write must be atomic.",
      5,
      "Intermediate",
      "High",
      `A race condition exists when correctness depends on timing. A critical section is the region that touches shared invariants and must run as one atomic unit.

The classic bug is a lost update: two tasks read the same counter value, both add one, and the second write overwrites the first. Keep the section as small as possible and never yield or call unknown code inside it.

~~~js
let counter = 0;

async function increment() {
  const current = counter;
  await Promise.resolve(); // another task can interleave here
  counter = current + 1;
}

await Promise.all([increment(), increment()]); // counter may be 1, not 2
~~~`,
      [
        "Protect the whole check-then-act or read-modify-write operation.",
        "Smaller critical sections reduce contention but must still cover the invariant.",
      ]
    ),
    makeLesson(
      "concurrency-models",
      "concurrency",
      "Concurrency models",
      "Thread-per-task, event loops, pools, and message passing.",
      5,
      "Intermediate",
      "High",
      `Common models include thread-per-task, event loops, thread pools, and actor or message-passing systems. Thread-per-task is simple but scales poorly when every task blocks. Event loops overlap I/O with callbacks or promises on one thread. Pools bound the number of workers, and actors isolate state behind mailboxes.

Choose by workload and failure mode: blocking I/O fits pools or virtual threads, many short events fit an event loop, and shared-nothing services fit message passing.

~~~js
// Event loop: one thread alternates between independent tasks.
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("microtask"));
console.log("sync");
~~~`,
      [
        "Pick a model based on blocking, CPU use, and state-sharing needs.",
        "Message passing removes shared-memory races by giving each actor one owner.",
      ]
    ),
    makeLesson(
      "creating-threads-and-tasks",
      "concurrency-lang",
      "Creating threads and tasks",
      "Workers, threads, executors, and tasks in JavaScript, Java, C#, and Python.",
      4,
      "Beginner",
      "High",
      `Each language has its own unit of concurrency. JavaScript uses the event loop for tasks and Web Workers for parallel CPU work. Java maps tasks to Thread or ExecutorService. C# uses Thread for raw OS threads and Task or ThreadPool for higher-level work. Python uses threading.Thread for OS threads and concurrent.futures or multiprocessing for higher-level work.

Prefer higher-level executors or task APIs over raw threads: they manage pooling, exceptions, and lifetimes. Keep task submission separate from task execution.

~~~js
// JavaScript: a promise schedules work on the event loop.
const task = Promise.resolve("done");
task.then((value) => console.log(value));

// CPU work: const worker = new Worker("worker.js");
~~~`,
      [
        "JavaScript schedules tasks on the event loop and uses workers for CPU parallelism.",
        "Java executors, C# tasks, and Python concurrent.futures manage pools better than raw threads.",
      ]
    ),
    makeLesson(
      "memory-model-and-visibility",
      "concurrency-lang",
      "Memory model and visibility",
      "Happens-before, volatile access, and atomic shared memory.",
      5,
      "Intermediate",
      "High",
      `The memory model defines when one thread's write becomes visible to another. Without synchronization, the compiler and CPU may reorder operations or keep values in registers, so a reader can see stale data.

Java uses happens-before edges from synchronized, volatile, and concurrent collections. C# uses lock, volatile, Interlocked, and task synchronization. Python uses threading.Lock, queue.Queue, and the GIL, but the GIL does not make compound operations atomic. JavaScript isolates workers by default; true shared memory uses SharedArrayBuffer with Atomics.

~~~js
// Shared memory across workers requires Atomics; ordinary JS objects are not shared.
const shared = new SharedArrayBuffer(4);
const view = new Int32Array(shared);
Atomics.add(view, 0, 1);
const value = Atomics.load(view, 0);
~~~`,
      [
        "Synchronization creates visibility guarantees, not just mutual exclusion.",
        "JavaScript workers share memory only through SharedArrayBuffer and Atomics.",
      ]
    ),
    makeLesson(
      "locks-and-synchronization",
      "concurrency-lang",
      "Locks and synchronization",
      "Mutual exclusion primitives and their trade-offs.",
      4,
      "Beginner",
      "High",
      `Locks serialize access to a shared invariant. Java provides synchronized blocks, ReentrantLock, and java.util.concurrent utilities. C# provides lock, Monitor, and ReaderWriterLockSlim. Python provides threading.Lock and threading.RLock. JavaScript avoids shared mutable state across its event loop, but still needs atomic steps around await boundaries.

Hold a lock only while touching the protected state. Long critical sections reduce concurrency, and nested locks risk deadlock.

~~~js
class Counter {
  value = 0;
  increment() {
    // Synchronous critical section: no await between read and write.
    const current = this.value;
    this.value = current + 1;
  }
}
~~~`,
      [
        "A lock must protect every access that participates in the invariant.",
        "Keep critical sections short and avoid calling unknown code while locked.",
      ]
    ),
    makeLesson(
      "executors-and-async",
      "concurrency-lang",
      "Executors and async programming",
      "Promises, CompletableFuture, Task-based, and asyncio composition.",
      5,
      "Intermediate",
      "High",
      `Executors and async APIs separate task submission from completion. JavaScript uses Promise and async/await, Java uses CompletableFuture or virtual-thread executors, C# uses Task with async/await, and Python uses concurrent.futures and asyncio.

Composition helpers such as all, any, and then let callers express dependencies without blocking a thread. Always handle failures; a rejected promise, failed future, or faulted task must not disappear silently.

~~~js
async function loadDashboard(id) {
  const [user, orders] = await Promise.all([
    fetch("/users/" + id).then((r) => r.json()),
    fetch("/orders?user=" + id).then((r) => r.json()),
  ]);
  return { user, orders };
}
~~~`,
      [
        "Compose asynchronous work with non-blocking combinators.",
        "Propagate failures explicitly; fire-and-forget tasks hide errors.",
      ]
    ),
    makeLesson(
      "channels-and-queues",
      "concurrency-lang",
      "Channels and queues",
      "Bounded buffers transfer work and apply backpressure.",
      4,
      "Intermediate",
      "Medium",
      `A channel or queue passes values from producers to consumers and decouples their speeds. Bounded queues are safer than unbounded ones because they apply backpressure instead of growing without limit.

Java provides BlockingQueue, C# provides System.Threading.Channels, Python provides queue.Queue and asyncio.Queue, and JavaScript uses MessageChannel or an explicit async queue for worker communication. Define ownership: one side owns writes, the other owns reads.

~~~js
const channel = new MessageChannel();
channel.port2.onmessage = (event) => console.log("received", event.data);
channel.port1.postMessage("job-1");
~~~`,
      [
        "Bounded channels provide backpressure and prevent unbounded memory growth.",
        "Keep a clear producer and consumer ownership model.",
      ]
    ),
    makeLesson(
      "virtual-threads-lightweight-tasks",
      "concurrency-lang",
      "Virtual threads and lightweight tasks",
      "Cheap concurrency versus threads tied to OS workers.",
      4,
      "Intermediate",
      "Medium",
      `Platform threads map one-to-one to OS threads and are expensive to create. Lightweight tasks let a runtime multiplex many blocked tasks over a small pool of carrier threads.

Java virtual threads make blocking code scale. C# async/await and Task represent lightweight continuations rather than OS threads. Python asyncio coroutines multiplex waiting work on one event loop, while OS threads still handle blocking calls. JavaScript promises use the same idea on a single event loop. Blocking a carrier thread still hurts scalability.

~~~js
// Lightweight tasks can wait without holding an OS thread.
const tasks = Array.from({ length: 1000 }, (_, i) =>
  Promise.resolve().then(() => i * 2)
);
await Promise.all(tasks);
~~~`,
      [
        "Lightweight tasks reduce the cost of waiting, not the cost of shared-state coordination.",
        "Do not block the carrier thread or event loop with long CPU work.",
      ]
    ),
    makeLesson(
      "mutex",
      "sync-primitives",
      "Mutex (mutual exclusion)",
      "One owner enters a critical section at a time.",
      4,
      "Beginner",
      "High",
      `A mutex gives at most one task ownership of a critical section. The owner acquires the mutex, mutates the protected invariant, and releases it in a finally block or with a language construct.

Mutexes prevent interference but serialize work. Never hold one across a slow network call unless the invariant requires it, and never acquire locks in inconsistent orders.

~~~js
// JavaScript's event loop serializes synchronous code; async state needs a queue or lock.
class Mutex {
  #tail = Promise.resolve();
  run(task) {
    const next = this.#tail.then(task, task);
    this.#tail = next.catch(() => {});
    return next;
  }
}
~~~`,
      [
        "A mutex protects an invariant by admitting one owner at a time.",
        "Release locks reliably, even when the task throws.",
      ]
    ),
    makeLesson(
      "semaphores",
      "sync-primitives",
      "Semaphores",
      "Limit concurrent access with permits.",
      4,
      "Intermediate",
      "High",
      `A semaphore holds a number of permits. Each acquire takes a permit and each release returns one. With one permit it behaves like a mutex; with many permits it limits concurrency, such as allowing five simultaneous database calls.

Semaphores do not identify an owner, so any task may release a permit. That flexibility makes them useful for resource pools but easy to misuse. Always release in a finally block.

~~~js
class Semaphore {
  #available;
  #waiting = [];
  constructor(limit) { this.#available = limit; }
  async acquire() {
    if (this.#available > 0) { this.#available--; return; }
    await new Promise((resolve) => this.#waiting.push(resolve));
  }
  release() {
    if (this.#waiting.length) this.#waiting.shift()();
    else this.#available++;
  }
}
~~~`,
      [
        "Semaphores bound concurrency with permits, not ownership.",
        "Always release acquired permits in a finally block.",
      ]
    ),
    makeLesson(
      "condition-variables",
      "sync-primitives",
      "Condition variables",
      "Wait until a predicate holds instead of busy-spinning.",
      5,
      "Intermediate",
      "High",
      `A condition variable lets a thread release a lock while it waits for a predicate such as queue-not-empty. A signal wakes a waiter; the waiter must re-check the predicate after waking because conditions can change.

Use a loop around wait, never a single if. Java uses Condition.await/signal with a ReentrantLock or Object.wait/notify. C# uses Monitor.Wait/Pulse. Python uses threading.Condition.wait/notify with a lock. JavaScript models the same idea with promises that resolve when the state changes.

~~~js
class Signal {
  #resolvers = [];
  wait() { return new Promise((resolve) => this.#resolvers.push(resolve)); }
  notify() { const resolve = this.#resolvers.shift(); if (resolve) resolve(); }
}

const signal = new Signal();
const waiting = signal.wait();
signal.notify();
await waiting;
~~~`,
      [
        "Waiters always re-check the predicate after waking.",
        "Signal under the lock, but avoid holding locks while doing long work.",
      ]
    ),
    makeLesson(
      "read-write-locks",
      "sync-primitives",
      "Read-write locks",
      "Many readers or one writer.",
      4,
      "Intermediate",
      "Medium",
      `A read-write lock allows multiple readers at the same time while a writer requires exclusive access. It helps read-heavy workloads where reads do not mutate shared state.

Writers may starve if new readers keep arriving, and the extra bookkeeping can cost more than a plain mutex for short sections. Use it only when reads dominate and the critical section is large enough to matter.

~~~js
// JavaScript: replace an immutable snapshot on write; readers see a consistent copy.
let state = Object.freeze({ count: 0 });
const read = () => state;
const write = (next) => { state = Object.freeze(next); };
~~~`,
      [
        "Read-write locks increase parallelism only for truly read-heavy shared state.",
        "Prefer immutable snapshots when reads and writes are simple.",
      ]
    ),
    makeLesson(
      "barriers-and-latches",
      "sync-primitives",
      "Barriers and latches",
      "Coordinate tasks at a point or wait for several tasks to finish.",
      4,
      "Intermediate",
      "Medium",
      `A latch is a one-shot countdown: tasks wait until a set of events has happened. A barrier is reusable: a fixed group of tasks waits until every member arrives, then all proceed.

Java provides CountDownLatch and CyclicBarrier. C# provides CountdownEvent and Barrier. Python provides threading.Event, threading.Barrier, and Thread.join. JavaScript approximates a latch with Promise.all or a small promise counter when the work already runs as promises.

~~~js
const ready = Promise.all([Promise.resolve(), Promise.resolve(), Promise.resolve()]);
await ready; // all tasks reached the required point
~~~`,
      [
        "Latches fire once; barriers can be reused across phases.",
        "Make sure every expected task reaches the latch so nobody waits forever.",
      ]
    ),
  ],
  code: {
    "concurrency-vs-parallelism": {
      java: [
        `ExecutorService pool = Executors.newFixedThreadPool(4);
Future<String> user = pool.submit(() -> loadUser());
Future<List<String>> orders = pool.submit(() -> loadOrders());
String u = user.get();
List<String> o = orders.get();`,
      ],
      csharp: [
        `var userTask = Task.Run(() => LoadUser());
var ordersTask = Task.Run(() => LoadOrders());
await Task.WhenAll(userTask, ordersTask);
var user = userTask.Result;
var orders = ordersTask.Result;`,
      ],
    },
    "processes-vs-threads": {
      java: [
        `Thread worker = new Thread(() -> handleJob("sort"));
worker.start();
worker.join(); // wait for the separate execution path to finish`,
      ],
      csharp: [
        `var worker = new Thread(() => HandleJob("sort"));
worker.Start();
worker.Join(); // wait for the separate execution path to finish`,
      ],
    },
    "thread-lifecycle-and-states": {
      java: [
        `Thread t = new Thread(() -> System.out.println("running"));
System.out.println(t.getState()); // NEW
t.start();                        // scheduling, not immediate execution
t.join();                         // wait until TERMINATED`,
      ],
      csharp: [
        `var t = new Task(() => Console.WriteLine("running"));
Console.WriteLine(t.Status); // WaitingToRun
t.Start();
t.Wait();                    // wait until RanToCompletion`,
      ],
    },
    "race-conditions-and-critical-sections": {
      java: [
        `class Counter {
  private int value = 0;

  void increment() {
    int current = value;      // both threads can read 0
    // Another thread may run here
    value = current + 1;      // second write overwrites the first
  }
}`,
      ],
      csharp: [
        `class Counter
{
    private int value = 0;

    public void Increment()
    {
        int current = value;      // both threads can read 0
        // Another thread may run here
        value = current + 1;      // second write overwrites the first
    }
}`,
      ],
    },
    "concurrency-models": {
      java: [
        `ExecutorService pool = Executors.newFixedThreadPool(4);
for (int i = 0; i < 10; i++) {
  int job = i;
  pool.submit(() -> handle(job));
}
pool.shutdown();`,
      ],
      csharp: [
        `var channel = Channel.CreateBounded<int>(10);
var producer = Task.Run(async () => {
    for (int i = 0; i < 10; i++) await channel.Writer.WriteAsync(i);
    channel.Writer.Complete();
});
await foreach (int job in channel.Reader.ReadAllAsync()) Handle(job);
await producer;`,
      ],
    },
    "creating-threads-and-tasks": {
      java: [
        `Thread thread = new Thread(() -> System.out.println("worker"));
thread.start();

ExecutorService pool = Executors.newFixedThreadPool(4);
Future<String> task = pool.submit(() -> "done");
System.out.println(task.get());
pool.shutdown();`,
      ],
      csharp: [
        `var thread = new Thread(() => Console.WriteLine("worker"));
thread.Start();

Task<string> task = Task.Run(() => "done");
Console.WriteLine(task.Result);`,
      ],
    },
    "memory-model-and-visibility": {
      java: [
        `class Flag {
  private volatile boolean ready = false;

  void publish() { ready = true; }
  boolean isReady() { return ready; }
}`,
      ],
      csharp: [
        `class Flag
{
    private volatile bool ready = false;

    public void Publish() { ready = true; }
    public bool IsReady() => ready;
}`,
      ],
    },
    "locks-and-synchronization": {
      java: [
        `class Counter {
  private int value = 0;

  synchronized void increment() {
    int current = value;
    value = current + 1;
  }

  synchronized int getValue() { return value; }
}`,
      ],
      csharp: [
        `class Counter
{
    private readonly object gate = new object();
    private int value = 0;

    public void Increment()
    {
        lock (gate)
        {
            int current = value;
            value = current + 1;
        }
    }

    public int Value { get { lock (gate) return value; } }
}`,
      ],
    },
    "executors-and-async": {
      java: [
        `CompletableFuture<User> user = CompletableFuture.supplyAsync(() -> loadUser(id));
CompletableFuture<List<Order>> orders =
    CompletableFuture.supplyAsync(() -> loadOrders(id));
CompletableFuture<Dashboard> dashboard =
    user.thenCombine(orders, Dashboard::new);
return dashboard.get();`,
      ],
      csharp: [
        `async Task<Dashboard> LoadDashboardAsync(int id)
{
    var userTask = LoadUserAsync(id);
    var ordersTask = LoadOrdersAsync(id);
    await Task.WhenAll(userTask, ordersTask);
    return new Dashboard(userTask.Result, ordersTask.Result);
}`,
      ],
    },
    "channels-and-queues": {
      java: [
        `BlockingQueue<String> queue = new ArrayBlockingQueue<>(10);
queue.put("job-1");
String job = queue.take();`,
      ],
      csharp: [
        `var channel = Channel.CreateBounded<string>(10);
await channel.Writer.WriteAsync("job-1");
string job = await channel.Reader.ReadAsync();`,
      ],
    },
    "virtual-threads-lightweight-tasks": {
      java: [
        `List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 1000; i++) {
  threads.add(Thread.ofVirtual().start(() -> handleRequest()));
}
for (Thread thread : threads) thread.join();`,
      ],
      csharp: [
        `var tasks = Enumerable.Range(0, 1000)
    .Select(i => HandleRequestAsync(i));
await Task.WhenAll(tasks);`,
      ],
    },
    mutex: {
      java: [
        `class Counter {
  private final ReentrantLock lock = new ReentrantLock();
  private int value = 0;

  void increment() {
    lock.lock();
    try { value++; } finally { lock.unlock(); }
  }
}`,
      ],
      csharp: [
        `class Counter
{
    private readonly object gate = new object();
    private int value = 0;

    public void Increment()
    {
        lock (gate) { value++; }
    }
}`,
      ],
    },
    semaphores: {
      java: [
        `Semaphore limit = new Semaphore(5);

void callDatabase() throws InterruptedException {
  limit.acquire();
  try { query(); } finally { limit.release(); }
}`,
      ],
      csharp: [
        `var limit = new SemaphoreSlim(5, 5);

async Task CallDatabaseAsync()
{
    await limit.WaitAsync();
    try { await QueryAsync(); } finally { limit.Release(); }
}`,
      ],
    },
    "condition-variables": {
      java: [
        `class Buffer {
  private final ReentrantLock lock = new ReentrantLock();
  private final Condition notEmpty = lock.newCondition();
  private boolean ready = false;

  void await() throws InterruptedException {
    lock.lock();
    try {
      while (!ready) notEmpty.await();
    } finally { lock.unlock(); }
  }

  void signal() {
    lock.lock();
    try { ready = true; notEmpty.signal(); } finally { lock.unlock(); }
  }
}`,
      ],
      csharp: [
        `class Buffer
{
    private readonly object gate = new object();
    private bool ready = false;

    public void Wait()
    {
        lock (gate)
        {
            while (!ready) Monitor.Wait(gate);
        }
    }

    public void Signal()
    {
        lock (gate)
        {
            ready = true;
            Monitor.Pulse(gate);
        }
    }
}`,
      ],
    },
    "read-write-locks": {
      java: [
        `ReentrantReadWriteLock lock = new ReentrantReadWriteLock();

String read() {
  lock.readLock().lock();
  try { return state; } finally { lock.readLock().unlock(); }
}

void write(String next) {
  lock.writeLock().lock();
  try { state = next; } finally { lock.writeLock().unlock(); }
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
    "barriers-and-latches": {
      java: [
        `CountDownLatch ready = new CountDownLatch(3);
for (int i = 0; i < 3; i++) {
  new Thread(() -> {
    loadPart();
    ready.countDown();
  }).start();
}
ready.await(); // continue after all three parts finish`,
      ],
      csharp: [
        `var ready = new CountdownEvent(3);
for (int i = 0; i < 3; i++)
{
    Task.Run(() => { LoadPart(); ready.Signal(); });
}
ready.Wait(); // continue after all three parts finish`,
      ],
    },
  },
};
