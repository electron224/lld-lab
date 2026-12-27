import { makeLesson, type ConcurrencyBundle } from "./concurrencyShared";

export const concurrencyPart5: ConcurrencyBundle = {
  lessons: [
    makeLesson(
      "design-thread-safe-cache-ttl",
      "concurrency-design",
      "Design thread-safe cache with TTL",
      "Concurrent get, put, and expiry without returning stale data.",
      6,
      "Intermediate",
      "High",
      `A thread-safe TTL cache stores a value with an expiry timestamp. Get returns the value only when the entry is present and unexpired; expired entries are removed or treated as misses.

Protect each key's check-and-remove operation. A global lock is simple; per-key locks or concurrent map compute operations improve concurrency. Decide whether expired entries are removed lazily on access or by a background sweeper.

~~~js
class TtlCache {
  #items = new Map();
  put(key, value, ttlMs) {
    this.#items.set(key, { value, expiresAt: Date.now() + ttlMs });
  }
  get(key) {
    const entry = this.#items.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.#items.delete(key);
      return undefined;
    }
    return entry.value;
  }
}
~~~`,
      [
        "Check presence and expiry as one atomic operation.",
        "State the eviction policy: lazy expiry, sweeper, or both.",
      ]
    ),
    makeLesson(
      "design-thread-safe-rate-limiter",
      "concurrency-design",
      "Design thread-safe rate limiter",
      "Concurrent callers share a token bucket safely.",
      6,
      "Intermediate",
      "High",
      `A token bucket stores available tokens and refills based on elapsed time. Each request atomically refills, checks for a token, and consumes one.

Use one lock per bucket or atomic operations on the bucket state. Explain the trade-off: a global lock is simple; sharding buckets by client reduces contention. Rejected requests can return 429 or wait for the next refill.

~~~js
class TokenBucket {
  constructor(capacity, ratePerSecond) {
    this.capacity = capacity;
    this.rate = ratePerSecond;
    this.tokens = capacity;
    this.updatedAt = Date.now();
  }
  allow() {
    const now = Date.now();
    const elapsed = (now - this.updatedAt) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.rate);
    this.updatedAt = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}
~~~`,
      [
        "Refill and consume must be one atomic state transition.",
        "Shard buckets by client when one lock becomes hot.",
      ]
    ),
    makeLesson(
      "design-deferred-callback-executor",
      "concurrency-design",
      "Design deferred callback executor",
      "Queue callbacks for later execution with ordering and cancellation.",
      5,
      "Intermediate",
      "Medium",
      `A deferred executor accepts tasks with a due time and runs them when due. It needs a queue ordered by due time, a worker loop, and a cancellation path.

A priority queue protected by a lock or a delay queue works. Wake the worker when a new earlier task arrives. Cancellation marks the task cancelled; the worker skips it at execution time.

~~~js
class DeferredExecutor {
  constructor() { this.tasks = []; this.timer = null; }
  schedule(delayMs, fn) {
    this.tasks.push({ at: Date.now() + delayMs, fn });
    this.tasks.sort((a, b) => a.at - b.at);
    this.#arm();
  }
  #arm() {
    if (this.timer || !this.tasks.length) return;
    const wait = Math.max(0, this.tasks[0].at - Date.now());
    this.timer = setTimeout(() => {
      this.timer = null;
      this.tasks.shift().fn();
      this.#arm();
    }, wait);
  }
}
~~~`,
      [
        "Order tasks by due time and wake the worker for earlier arrivals.",
        "Cancellation must be checked at execution, not only at enqueue.",
      ]
    ),
    makeLesson(
      "design-ticket-booking-system",
      "concurrency-design",
      "Design ticket booking system",
      "Prevent two concurrent bookings from taking the same seat.",
      6,
      "Intermediate",
      "High",
      `A booking system reserves seats for one user at a time. The critical invariant is that a seat cannot be confirmed twice, even when many users click at once.

Use an atomic compare-and-set or a per-seat lock from available to held to booked. Release held seats on payment timeout. Keep payment outside the lock; do not hold a database transaction across a slow external call.

~~~js
const seats = new Map();
function hold(seatId, userId) {
  if (seats.has(seatId)) return false;
  seats.set(seatId, { userId, status: "HELD" });
  return true;
}
function confirm(seatId, userId) {
  const seat = seats.get(seatId);
  if (!seat || seat.userId !== userId || seat.status !== "HELD") return false;
  seat.status = "BOOKED";
  return true;
}
~~~`,
      [
        "The seat state transition must be atomic.",
        "Use a hold with expiry and keep slow payment outside the lock.",
      ]
    ),
    makeLesson(
      "design-multithreaded-web-crawler",
      "concurrency-design",
      "Design multithreaded web crawler",
      "Workers fetch URLs while deduplicating the frontier.",
      6,
      "Intermediate",
      "High",
      `A crawler keeps a frontier of pending URLs, a visited set, and a bounded pool of workers. Workers claim a URL, fetch it, discover links, and enqueue unseen links.

The visited check and insert must be atomic, or two workers will fetch the same page. Use a concurrent set or add-if-absent. Bound the queue and per-host concurrency to avoid overloading sites.

~~~js
const visited = new Set();
const frontier = [];
function enqueue(url) {
  if (!url || visited.has(url)) return;
  visited.add(url);
  frontier.push(url);
}
async function crawl(limit) {
  const workers = Array.from({ length: limit }, async () => {
    while (frontier.length) {
      const url = frontier.shift();
      const links = await fetchLinks(url);
      links.forEach(enqueue);
    }
  });
  await Promise.all(workers);
}
~~~`,
      [
        "Claim each URL once with an atomic seen check and insert.",
        "Bound workers and per-host requests to protect downstream sites.",
      ]
    ),
    makeLesson(
      "design-multithreaded-pub-sub-system",
      "concurrency-design",
      "Design multithreaded pub-sub system",
      "Publishers fan out events to concurrent subscribers.",
      6,
      "Intermediate",
      "High",
      `A pub-sub system maps topics to subscribers. Publish takes a stable snapshot of subscribers, then delivers events without holding the registry lock during callbacks.

Each subscriber can have a bounded queue and its own consumer so slow subscribers do not block publishers. Define delivery semantics: at-most-once, at-least-once, or exactly-once, plus ordering per topic.

~~~js
class PubSub {
  #topics = new Map();
  subscribe(topic, handler) {
    if (!this.#topics.has(topic)) this.#topics.set(topic, new Set());
    this.#topics.get(topic).add(handler);
  }
  publish(topic, event) {
    for (const handler of [...(this.#topics.get(topic) ?? [])]) {
      handler(event);
    }
  }
}
~~~`,
      [
        "Snapshot subscribers before invoking callbacks outside the registry lock.",
        "Give slow subscribers bounded queues to isolate backpressure.",
      ]
    ),
    makeLesson(
      "design-task-scheduler-dependencies",
      "concurrency-design",
      "Design task scheduler with dependencies",
      "Run tasks only after every prerequisite completes.",
      6,
      "Intermediate",
      "High",
      `A dependency scheduler is a DAG. Each task has a remaining-prerequisite count. When a task finishes, decrement the count of its dependents; when a count reaches zero, the task becomes ready.

A ready queue feeds a worker pool. A cycle means no tasks reach zero, so detect cycles during validation. Failures must mark dependents blocked or failed according to policy.

~~~js
function readyTasks(tasks) {
  const indegree = new Map(tasks.map((t) => [t.id, 0]));
  for (const task of tasks) {
    for (const dep of task.dependsOn) {
      indegree.set(dep, (indegree.get(dep) ?? 0) + 1);
    }
  }
  return tasks.filter((task) => task.dependsOn.length === 0).map((task) => task.id);
}
~~~`,
      [
        "A DAG plus remaining-dependency counts determines readiness.",
        "Reject cycles before scheduling and define failure propagation.",
      ]
    ),
    makeLesson(
      "design-concurrent-hashmap",
      "concurrent-data",
      "Design concurrent HashMap",
      "Scale reads and writes with buckets or striped locks.",
      5,
      "Intermediate",
      "High",
      `A concurrent hash map splits keys into buckets, each protected independently, so operations on different buckets proceed in parallel. Reads still need a consistent view of the bucket or the node being updated.

Java provides ConcurrentHashMap, C# provides ConcurrentDictionary, and Python provides threading.Lock around a dict or sharded dictionaries. A simple custom design uses sharded locks or copy-on-write per bucket. Resizing must be coordinated so writers do not lose entries during rehash.

~~~js
class ShardedMap {
  #shards = Array.from({ length: 16 }, () => new Map());
  #index(key) {
    let hash = 0;
    for (const ch of String(key)) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
    return Math.abs(hash) % this.#shards.length;
  }
  get(key) { return this.#shards[this.#index(key)].get(key); }
  set(key, value) { this.#shards[this.#index(key)].set(key, value); }
}
~~~`,
      [
        "Sharding reduces contention by narrowing each lock's scope.",
        "Resizing and rehash need coordination across affected buckets.",
      ]
    ),
    makeLesson(
      "design-thread-safe-blocking-queue",
      "concurrent-data",
      "Design thread-safe blocking queue",
      "Put waits when full; take waits when empty.",
      5,
      "Intermediate",
      "High",
      `A blocking queue stores items in a ring buffer with head, tail, and count. Put waits when count equals capacity; take waits when count is zero. Both operations update indices and count atomically.

Use one lock with two conditions, or separate locks for head and tail plus a semaphore for capacity. Java has BlockingQueue, C# has Channel, and Python has queue.Queue and asyncio.Queue. Shutdown must wake waiting producers and consumers.

~~~js
class BlockingQueue {
  #items = [];
  #capacity;
  #waiters = [];
  constructor(capacity) { this.#capacity = capacity; }
  async put(item) {
    while (this.#items.length === this.#capacity) {
      await new Promise((resolve) => this.#waiters.push(resolve));
    }
    this.#items.push(item);
  }
  take() {
    const item = this.#items.shift();
    this.#waiters.shift()?.();
    return item;
  }
}
~~~`,
      [
        "Capacity and count invariants guard both put and take.",
        "Wake the opposite waiter after changing queue state.",
      ]
    ),
    makeLesson(
      "design-concurrent-bloom-filter",
      "concurrent-data",
      "Design concurrent Bloom filter",
      "Concurrent inserts and membership checks on a bit array.",
      5,
      "Intermediate",
      "Medium",
      `A Bloom filter hashes each key to several bit positions. Insert sets those bits; contains checks whether all are set. False positives are possible; false negatives are not.

Concurrent inserts must set bits atomically. Bit-set operations are naturally idempotent, so atomic OR at word granularity works. Bit array sizing and hash count control the false-positive rate. Do not support deletion without counting variants.

~~~js
const bits = new Uint8Array(1024);
const hashes = [
  (key) => hash(key, 7),
  (key) => hash(key, 31),
  (key) => hash(key, 101),
];
function add(key) {
  for (const h of hashes) bits[h(key) % bits.length] = 1;
}
function has(key) {
  return hashes.every((h) => bits[h(key) % bits.length] === 1);
}
~~~`,
      [
        "Bloom filters allow false positives but never false negatives.",
        "Atomic bit-set makes concurrent inserts safe and idempotent.",
      ]
    ),
    makeLesson(
      "design-lock-free-queue",
      "concurrent-data",
      "Design lock-free queue",
      "A linked queue advanced by compare-and-swap.",
      5,
      "Intermediate",
      "Medium",
      `A lock-free queue uses atomic tail exchange for enqueue and atomic head advance for dequeue. A Michael-Scott queue adds a dummy node and watches for an intermediate state so multiple threads can help complete an in-progress operation.

CAS retries instead of blocking. The design avoids locks but is subtle: memory reclamation, ABA, and helping require careful proofs. In production Java and C# use ConcurrentLinkedQueue or ConcurrentQueue rather than a hand-rolled queue. Python’s queue module uses locks, while multiprocessing.Queue handles cross-process sharing.

~~~js
const shared = new Int32Array(new SharedArrayBuffer(8));
function enqueue(value) {
  let tail = Atomics.load(shared, 1);
  while (Atomics.compareExchange(shared, 1, tail, tail + 1) !== tail) {
    tail = Atomics.load(shared, 1);
  }
  Atomics.store(shared, 0, value);
}
~~~`,
      [
        "CAS advances queue pointers without blocking other tasks.",
        "ABA and memory reclamation make lock-free queues hard to prove.",
      ]
    ),
    makeLesson(
      "design-concurrent-priority-queue",
      "concurrent-data",
      "Design concurrent priority queue",
      "Concurrent insert and remove-min with heap invariants.",
      5,
      "Intermediate",
      "Medium",
      `A priority queue stores elements in a heap and returns the smallest or highest-priority element first. Concurrent inserts and removals change the heap, so a lock around sift-up and sift-down is the straightforward design.

Java provides PriorityBlockingQueue. C# PriorityQueue needs external synchronization. Python provides queue.PriorityQueue and heapq with an external lock. Striped locks or a concurrent skip list improve concurrency at higher complexity. Explain whether equal priorities have FIFO order.

~~~js
class MinHeap {
  #heap = [];
  push(value) {
    this.#heap.push(value);
    let i = this.#heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.#heap[p] <= this.#heap[i]) break;
      [this.#heap[p], this.#heap[i]] = [this.#heap[i], this.#heap[p]];
      i = p;
    }
  }
  pop() {
    const top = this.#heap[0];
    const last = this.#heap.pop();
    if (this.#heap.length) { this.#heap[0] = last; }
    return top;
  }
}
~~~`,
      [
        "The heap invariant needs protection across sift-up and sift-down.",
        "Define ordering for equal-priority items.",
      ]
    ),
    makeLesson(
      "design-thread-safe-trie",
      "concurrent-data",
      "Design thread-safe trie",
      "Concurrent prefix lookups and inserts in a tree.",
      5,
      "Intermediate",
      "Medium",
      `A trie stores children maps and terminal flags per node. Concurrent inserts create missing nodes atomically; reads traverse without mutating. Prefix queries read only live nodes.

A global lock is simple. For concurrency, use per-node locks or concurrent child maps and atomic creation of missing children. Ensure readers do not see a node before it is fully initialized.

~~~js
class TrieNode {
  children = new Map();
  terminal = false;
}
class Trie {
  root = new TrieNode();
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
      node = node.children.get(ch);
    }
    node.terminal = true;
  }
}
~~~`,
      [
        "Create child nodes atomically so readers never observe partial nodes.",
        "Per-node locking improves concurrency for independent branches.",
      ]
    ),
    makeLesson(
      "multithreaded-merge-sort",
      "threaded-algorithms",
      "Multi-threaded merge sort",
      "Split halves in parallel, sort, then merge.",
      5,
      "Intermediate",
      "High",
      `Parallel merge sort forks the two halves, sorts each independently, then joins and merges. Concurrency helps when the array is large and the machine has idle cores; below a threshold, sequential sorting is faster.

The merge phase is inherently sequential for a single pair but can be parallelized with parallel merge. Bound the fork depth to avoid creating thousands of tiny tasks.

~~~js
async function mergeSort(values) {
  if (values.length <= 1) return values;
  const mid = values.length >> 1;
  const [left, right] = await Promise.all([
    mergeSort(values.slice(0, mid)),
    mergeSort(values.slice(mid)),
  ]);
  return merge(left, right);
}
~~~`,
      [
        "Fork only large subarrays; sequential base cases avoid task overhead.",
        "Compute merges after both children complete.",
      ]
    ),
    makeLesson(
      "multithreaded-word-frequency",
      "threaded-algorithms",
      "Multi-threaded word frequency counter",
      "Chunk input, count locally, merge under a lock.",
      5,
      "Intermediate",
      "High",
      `Split input into chunks, let each worker count words into a local map, then merge local maps into a shared result. Local maps reduce contention; the final merge protects the aggregate.

Avoid updating one shared map for every word unless using a concurrent map carefully. Deterministic chunk boundaries preserve accurate counts when words cross boundaries.

~~~js
async function countWords(chunks) {
  const partials = await Promise.all(chunks.map((chunk) => {
    const local = new Map();
    for (const word of chunk.trim().split(/\\s+/)) {
      if (word) local.set(word, (local.get(word) ?? 0) + 1);
    }
    return local;
  }));
  const total = new Map();
  for (const partial of partials) {
    for (const [word, count] of partial) {
      total.set(word, (total.get(word) ?? 0) + count);
    }
  }
  return total;
}
~~~`,
      [
        "Count locally first, then merge to reduce shared-map contention.",
        "Handle chunk boundaries so no word is lost or double-counted.",
      ]
    ),
    makeLesson(
      "concurrent-bfs-dfs-graph-traversal",
      "threaded-algorithms",
      "Concurrent BFS/DFS graph traversal",
      "Parallelize frontier expansion while visiting each node once.",
      5,
      "Intermediate",
      "Medium",
      `BFS expands one frontier level at a time, so all nodes in a level can be processed in parallel. Aggregate next-level neighbors, then deduplicate before the next round. DFS parallelizes independent branches, but shared visited state still needs synchronization.

Use a thread-safe visited set. Parallel BFS stops after each level barrier; unbounded parallelism can flood the queue, so bound workers per frontier.

~~~js
async function bfs(start, neighbors) {
  const visited = new Set([start]);
  let frontier = [start];
  while (frontier.length) {
    const results = await Promise.all(frontier.map((node) => neighbors(node)));
    const next = [];
    for (const list of results) {
      for (const node of list) {
        if (!visited.has(node)) {
          visited.add(node);
          next.push(node);
        }
      }
    }
    frontier = next;
  }
}
~~~`,
      [
        "BFS parallelizes within a level and synchronizes between levels.",
        "The visited check and insert must be atomic under concurrency.",
      ]
    ),
  ],
  code: {
    "design-thread-safe-cache-ttl": {
      java: [
        `class TtlCache {
  private final Map<String, Entry> items = new HashMap<>();

  synchronized void put(String key, String value, long ttlMs) {
    items.put(key, new Entry(value, System.currentTimeMillis() + ttlMs));
  }

  synchronized String get(String key) {
    Entry entry = items.get(key);
    if (entry == null) return null;
    if (entry.expiresAt <= System.currentTimeMillis()) {
      items.remove(key);
      return null;
    }
    return entry.value;
  }

  record Entry(String value, long expiresAt) {}
}`,
      ],
      csharp: [
        `class TtlCache
{
    private readonly Dictionary<string, Entry> items = new Dictionary<string, Entry>();
    private readonly object gate = new object();

    public void Put(string key, string value, long ttlMs)
    {
        lock (gate) items[key] = new Entry(value, DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() + ttlMs);
    }

    public string Get(string key)
    {
        lock (gate)
        {
            if (!items.TryGetValue(key, out Entry entry)) return null;
            if (entry.ExpiresAt <= DateTimeOffset.UtcNow.ToUnixTimeMilliseconds())
            {
                items.Remove(key);
                return null;
            }
            return entry.Value;
        }
    }

    record Entry(string Value, long ExpiresAt);
}`,
      ],
    },
    "design-thread-safe-rate-limiter": {
      java: [
        `class TokenBucket {
  private final int capacity;
  private final double rate;
  private double tokens;
  private long updatedAt = System.nanoTime();

  synchronized boolean allow() {
    refill();
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  }

  private void refill() {
    long now = System.nanoTime();
    double seconds = (now - updatedAt) / 1_000_000_000.0;
    tokens = Math.min(capacity, tokens + seconds * rate);
    updatedAt = now;
  }
}`,
      ],
      csharp: [
        `class TokenBucket
{
    private readonly object gate = new object();
    private readonly int capacity;
    private readonly double rate;
    private double tokens;
    private long updatedAt = Environment.TickCount64;

    public bool Allow()
    {
        lock (gate)
        {
            long now = Environment.TickCount64;
            double seconds = (now - updatedAt) / 1000.0;
            tokens = Math.Min(capacity, tokens + seconds * rate);
            updatedAt = now;
            if (tokens < 1) return false;
            tokens -= 1;
            return true;
        }
    }
}`,
      ],
    },
    "design-deferred-callback-executor": {
      java: [
        `ScheduledExecutorService executor = Executors.newScheduledThreadPool(1);

ScheduledFuture<?> handle =
    executor.schedule(() -> runCallback(), 2, TimeUnit.SECONDS);

handle.cancel(false); // cancellation path
executor.shutdown();`,
      ],
      csharp: [
        `var cts = new CancellationTokenSource();
var task = Task.Run(async () =>
{
    await Task.Delay(2000, cts.Token);
    RunCallback();
}, cts.Token);

cts.Cancel(); // cancellation path`,
      ],
    },
    "design-ticket-booking-system": {
      java: [
        `ConcurrentHashMap<String, SeatState> seats = new ConcurrentHashMap<>();

boolean hold(String seatId) {
  return seats.putIfAbsent(seatId, SeatState.HELD) == null;
}

boolean confirm(String seatId) {
  return seats.replace(seatId, SeatState.HELD, SeatState.BOOKED);
}`,
      ],
      csharp: [
        `var seats = new ConcurrentDictionary<string, SeatState>();

bool Hold(string seatId) =>
    seats.TryAdd(seatId, SeatState.Held);

bool Confirm(string seatId) =>
    seats.TryUpdate(seatId, SeatState.Booked, SeatState.Held);`,
      ],
    },
    "design-multithreaded-web-crawler": {
      java: [
        `Set<String> visited = ConcurrentHashMap.newKeySet();
ExecutorService pool = Executors.newFixedThreadPool(4);

void crawl(String start) {
  if (!visited.add(start)) return;
  pool.submit(() -> {
    for (String link : fetchLinks(start)) crawl(link);
  });
}`,
      ],
      csharp: [
        `var visited = new ConcurrentDictionary<string, byte>();
var channel = Channel.CreateUnbounded<string>();

void Crawl(string url)
{
    if (!visited.TryAdd(url, 0)) return;
    channel.Writer.TryWrite(url);
}`,
      ],
    },
    "design-multithreaded-pub-sub-system": {
      java: [
        `class PubSub {
  private final ConcurrentHashMap<String, CopyOnWriteArrayList<Consumer<Event>>> topics =
      new ConcurrentHashMap<>();

  void subscribe(String topic, Consumer<Event> handler) {
    topics.computeIfAbsent(topic, k -> new CopyOnWriteArrayList<>()).add(handler);
  }

  void publish(String topic, Event event) {
    for (Consumer<Event> handler : topics.getOrDefault(topic, new CopyOnWriteArrayList<>())) {
      handler.accept(event);
    }
  }
}`,
      ],
      csharp: [
        `class PubSub
{
    private readonly ConcurrentDictionary<string, Channel<Event>> topics =
        new ConcurrentDictionary<string, Channel<Event>>();

    public void Publish(string topic, Event evt)
    {
        if (topics.TryGetValue(topic, out Channel<Event> channel))
        {
            channel.Writer.TryWrite(evt);
        }
    }
}`,
      ],
    },
    "design-task-scheduler-dependencies": {
      java: [
        `Map<String, Integer> indegree = new HashMap<>();
Queue<String> ready = new ArrayDeque<>();

for (Task task : tasks) {
  indegree.put(task.id, task.dependsOn.size());
  if (task.dependsOn.isEmpty()) ready.add(task.id);
}

// On completion: for each dependent, if (--indegree == 0) ready.add(dependent).`,
      ],
      csharp: [
        `var indegree = new Dictionary<string, int>();
var ready = new Queue<string>();

foreach (Task task in tasks)
{
    indegree[task.Id] = task.DependsOn.Count;
    if (task.DependsOn.Count == 0) ready.Enqueue(task.Id);
}

// On completion: for each dependent, if (--indegree == 0) ready.Enqueue(dependent).`,
      ],
    },
    "design-concurrent-hashmap": {
      java: [
        `ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
map.put("a", 1);
int value = map.computeIfAbsent("b", key -> 0);
map.merge("a", 1, Integer::sum);`,
      ],
      csharp: [
        `var map = new ConcurrentDictionary<string, int>();
map["a"] = 1;
int value = map.GetOrAdd("b", 0);
map.AddOrUpdate("a", 1, (key, oldValue) => oldValue + 1);`,
      ],
    },
    "design-thread-safe-blocking-queue": {
      java: [
        `BlockingQueue<String> queue = new LinkedBlockingQueue<>(10);
queue.put("job");
String job = queue.take();`,
      ],
      csharp: [
        `var queue = Channel.CreateBounded<string>(10);
await queue.Writer.WriteAsync("job");
string job = await queue.Reader.ReadAsync();`,
      ],
    },
    "design-concurrent-bloom-filter": {
      java: [
        `AtomicLongArray words = new AtomicLongArray(16);

void setBit(int bit) {
  int word = bit / 64;
  long mask = 1L << (bit % 64);
  words.updateAndGet(word, current -> current | mask);
}`,
      ],
      csharp: [
        `long[] words = new long[16];

void SetBit(int bit)
{
    int word = bit / 64;
    long mask = 1L << (bit % 64);
    Interlocked.Or(ref words[word], mask);
}`,
      ],
    },
    "design-lock-free-queue": {
      java: [
        `ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>();
queue.offer("job");
String job = queue.poll();`,
      ],
      csharp: [
        `var queue = new ConcurrentQueue<string>();
queue.Enqueue("job");
queue.TryDequeue(out string job);`,
      ],
    },
    "design-concurrent-priority-queue": {
      java: [
        `PriorityBlockingQueue<Task> queue =
    new PriorityBlockingQueue<>(11, Comparator.comparingInt(Task::priority));

queue.offer(new Task(2));
Task next = queue.take();`,
      ],
      csharp: [
        `var queue = new PriorityQueue<Task, int>();
var gate = new object();

lock (gate)
{
    queue.Enqueue(new Task(2), 2);
    queue.TryDequeue(out Task next, out int priority);
}`,
      ],
    },
    "design-thread-safe-trie": {
      java: [
        `class TrieNode {
  final ConcurrentHashMap<Character, TrieNode> children = new ConcurrentHashMap<>();
  volatile boolean terminal;
}

void insert(TrieNode root, String word) {
  TrieNode node = root;
  for (char ch : word.toCharArray()) {
    node = node.children.computeIfAbsent(ch, key -> new TrieNode());
  }
  node.terminal = true;
}`,
      ],
      csharp: [
        `class TrieNode
{
    public ConcurrentDictionary<char, TrieNode> Children =
        new ConcurrentDictionary<char, TrieNode>();
    public volatile bool Terminal;
}

void Insert(TrieNode root, string word)
{
    TrieNode node = root;
    foreach (char ch in word)
    {
        node = node.Children.GetOrAdd(ch, _ => new TrieNode());
    }
    node.Terminal = true;
}`,
      ],
    },
    "multithreaded-merge-sort": {
      java: [
        `void mergeSort(int[] values) {
  Arrays.parallelSort(values);
}`,
      ],
      csharp: [
        `int[] values = GetValues();
Parallel.Invoke(
    () => Array.Sort(values, 0, values.Length / 2),
    () => Array.Sort(values, values.Length / 2, values.Length - values.Length / 2));`,
      ],
    },
    "multithreaded-word-frequency": {
      java: [
        `ConcurrentHashMap<String, LongAdder> counts = new ConcurrentHashMap<>();

void count(String word) {
  counts.computeIfAbsent(word, key -> new LongAdder()).increment();
}`,
      ],
      csharp: [
        `var counts = new ConcurrentDictionary<string, int>();

void Count(string word)
{
    counts.AddOrUpdate(word, 1, (key, oldValue) => oldValue + 1);
}`,
      ],
    },
    "concurrent-bfs-dfs-graph-traversal": {
      java: [
        `Set<Integer> visited = ConcurrentHashMap.newKeySet();
ExecutorService pool = Executors.newFixedThreadPool(4);

void expand(List<Integer> frontier) {
  for (int node : frontier) {
    pool.submit(() -> {
      for (int next : neighbors(node)) {
        if (visited.add(next)) enqueue(next);
      }
    });
  }
}`,
      ],
      csharp: [
        `var visited = new ConcurrentDictionary<int, byte>();

await Parallel.ForEachAsync(frontier, async (node, token) =>
{
    foreach (int next in Neighbors(node))
    {
        if (visited.TryAdd(next, 0)) await EnqueueAsync(next);
    }
});`,
      ],
    },
  },
};
