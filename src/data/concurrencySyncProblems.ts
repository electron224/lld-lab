import { makeLesson, type ConcurrencyBundle } from "./concurrencyShared";

export const concurrencySyncProblems: ConcurrencyBundle = {
  lessons: [
    makeLesson(
      "print-foobar-alternately",
      "sync-problems",
      "Print Foo Bar alternately",
      "Two tasks print foo and bar in strict order n times.",
      4,
      "Intermediate",
      "High",
      `Coordinate two tasks so foo prints before bar, then bar before the next foo. The shared state is whose turn it is. A turn flag plus condition or semaphore keeps the ordering strict without busy-waiting.

Check the handoff invariant: both tasks print exactly n times, and no task prints twice in a row. Mutex alone is not enough because it does not enforce order.

~~~js
let turn = "foo";

async function foo(n) {
  for (let i = 0; i < n; i++) {
    while (turn !== "foo") await new Promise((r) => setTimeout(r, 0));
    print("foo");
    turn = "bar";
  }
}

async function bar(n) {
  for (let i = 0; i < n; i++) {
    while (turn !== "bar") await new Promise((r) => setTimeout(r, 0));
    print("bar");
    turn = "foo";
  }
}
~~~`,
      [
        "Ordering needs a state machine or handoff signals, not only mutual exclusion.",
        "Verify both tasks print exactly n times with no duplicate turn.",
      ]
    ),
    makeLesson(
      "print-zero-even-odd",
      "sync-problems",
      "Print Zero Even Odd",
      "Three roles cooperate to print 0, odd, 0, even in order.",
      4,
      "Intermediate",
      "High",
      `Zero prints on even positions while odd and even printers alternate on the following positions. Each role must know when it is allowed to print and must wake the next role.

Use separate handoff signals for zero, odd, and even, or wait on a turn variable. A missed wakeup stalls the sequence, so signal only after updating state.

~~~js
let turn = "zero";
async function zero(n) {
  for (let i = 1; i <= n; i++) {
    await waitTurn("zero");
    print(0);
    turn = i % 2 ? "odd" : "even";
  }
}
async function waitTurn(name) {
  while (turn !== name) await new Promise((r) => setTimeout(r, 0));
}
~~~`,
      [
        "Use one handoff signal per role or a guarded turn variable.",
        "The next role depends on whether the number is odd or even.",
      ]
    ),
    makeLesson(
      "fizz-buzz-multithreaded",
      "sync-problems",
      "Fizz Buzz multithreaded",
      "Different tasks handle divisibility rules for each number.",
      4,
      "Intermediate",
      "High",
      `Four tasks handle numbers divisible by 3, 5, 15, and neither. Only the matching task may print, and it must signal the next iteration after printing.

The order is naturally serialized by the number sequence, so the task that owns number i wakes the correct next owner. Keep the divisibility decision inside the guarded section.

~~~js
let n = 1;
let turn = "fizzbuzz";
async function fizzbuzz(limit) {
  while (n <= limit) {
    if (n % 15 === 0 && turn === "fizzbuzz") {
      print("fizzbuzz");
      n++;
      turn = n % 15 === 0 ? "fizzbuzz" : n % 3 === 0 ? "fizz" : "buzz";
    }
    await Promise.resolve();
  }
}
~~~`,
      [
        "Each number has exactly one authorized printer.",
        "Signal the next owner after updating the shared number.",
      ]
    ),
    makeLesson(
      "building-h2o",
      "sync-problems",
      "Building H2O molecule",
      "Group two hydrogen tasks with one oxygen task per water molecule.",
      5,
      "Intermediate",
      "High",
      `Hydrogen and oxygen tasks must form groups of exactly two H and one O, and output must stay atomic for a group. Use barriers or semaphores to assemble one molecule at a time.

A barrier of three satisfies the grouping requirement; additional gates ensure the mixture contains the right counts. Groups must not interleave their outputs.

~~~js
let group = [];
async function atom(type) {
  group.push(type);
  if (group.length < 3) return;
  if (group.filter((x) => x === "H").length === 2 &&
      group.filter((x) => x === "O").length === 1) {
    print("H2O");
  }
  group = [];
}
~~~`,
      [
        "Group formation is a barrier problem with type-count constraints.",
        "Release a whole group atomically, never interleaved with another group.",
      ]
    ),
    makeLesson(
      "readers-writers-problem",
      "sync-problems",
      "Readers-writers problem",
      "Many readers and exclusive writers share one resource.",
      5,
      "Intermediate",
      "High",
      `Readers may read concurrently, but a writer needs exclusive access. The classic problem adds fairness: continuous readers must not starve writers, and writers must not block readers forever.

Use a fair read-write lock or an immutable snapshot. In interviews, state the policy: reader preference, writer preference, or fair ordering. The policy changes which task can starve.

~~~js
// Snapshot approach: readers always see one consistent version.
let data = loadSnapshot();
const read = () => data;
function publish(next) {
  data = next; // swap the reference after validation
}
~~~`,
      [
        "State the fairness policy explicitly.",
        "An immutable snapshot often beats manual read-write bookkeeping.",
      ]
    ),
    makeLesson(
      "unisex-bathroom",
      "sync-problems",
      "Unisex bathroom",
      "Capacity-limited room that permits only one gender at a time.",
      4,
      "Intermediate",
      "Medium",
      `The room holds up to three people and only one gender at a time. Arriving people wait when the room is full or occupied by another gender, and leaving people wake waiters when the room empties.

Use one condition variable with a while loop for capacity and gender checks. A naive signal can wake the wrong gender, so notifyAll or separate queues plus fairness are needed.

~~~js
class Bathroom {
  gender = null;
  count = 0;
  async enter(g) {
    while ((this.gender && this.gender !== g) || this.count === 3) {
      await new Promise((r) => setTimeout(r, 0));
    }
    this.gender = g;
    this.count++;
  }
  leave() {
    if (--this.count === 0) this.gender = null;
  }
}
~~~`,
      [
        "Guard capacity and gender with one predicate loop.",
        "Wake all waiters or use per-gender queues to avoid wrong wakeups.",
      ]
    ),
    makeLesson(
      "bounded-buffer",
      "sync-problems",
      "Bounded buffer",
      "Producers wait when full; consumers wait when empty.",
      4,
      "Beginner",
      "High",
      `A bounded buffer of size capacity holds items between producers and consumers. Producers block when the buffer is full, consumers block when it is empty, and operations on the count and queue indices must be atomic.

A blocking queue or two conditions (notFull, notEmpty) implement the invariants. Signal notEmpty after put and notFull after take. Shutdown needs a way to wake all waiters.

~~~js
const items = [];
const waiters = [];
async function put(item) {
  while (items.length === 3) await new Promise((r) => waiters.push(r));
  items.push(item);
}
function take() {
  const item = items.shift();
  waiters.shift()?.();
  return item;
}
~~~`,
      [
        "Put waits for space; take waits for an item.",
        "Signal the opposite condition after every state change.",
      ]
    ),
    makeLesson(
      "sleeping-barber",
      "sync-problems",
      "Sleeping barber",
      "A barber sleeps until a customer waits in a limited chair queue.",
      4,
      "Intermediate",
      "High",
      `The barber cuts hair while customers wait in a fixed number of chairs. If no customer is waiting, the barber sleeps. A customer leaves when all chairs are full.

Use a lock and condition for waiting customers and barber state. The barber waits while the queue is empty; customers wait only when the barber is busy. Wake the barber on arrival and wake the next customer on completion.

~~~js
class BarberShop {
  waiting = [];
  busy = false;
  enter(customer) {
    if (this.waiting.length === 3) return false;
    this.waiting.push(customer);
    this.run();
    return true;
  }
  run() {
    if (this.busy || this.waiting.length === 0) return;
    this.busy = true;
    const customer = this.waiting.shift();
    setTimeout(() => { this.busy = false; this.run(); }, 100);
  }
}
~~~`,
      [
        "The barber waits on an empty queue; customers drop when chairs are full.",
        "Wake the barber on arrival and wake the next customer on finish.",
      ]
    ),
    makeLesson(
      "dining-philosophers",
      "sync-problems",
      "Dining philosophers",
      "Five philosophers share five forks and must avoid deadlock.",
      5,
      "Intermediate",
      "High",
      `Each philosopher needs the fork on the left and the fork on the right. If everyone grabs the left fork first, all wait forever for the right fork, creating a circular wait.

Break the cycle by assigning a global fork order, limiting diners to four, or using a central semaphore. The lock-order solution is simple: always acquire the lower-numbered fork first.

~~~js
async function eat(index, forks) {
  const left = index;
  const right = (index + 1) % forks.length;
  const first = forks[Math.min(left, right)];
  const second = forks[Math.max(left, right)];
  await first.acquire();
  try {
    await second.acquire();
    try { dine(); } finally { second.release(); }
  } finally { first.release(); }
}
~~~`,
      [
        "A global fork order removes circular wait.",
        "Limit seats or use a waiter if lock ordering is impractical.",
      ]
    ),
    makeLesson(
      "cigarette-smokers",
      "sync-problems",
      "Cigarette smokers",
      "Agent supplies two ingredients; the matching smoker supplies the third.",
      4,
      "Intermediate",
      "Medium",
      `Three smokers each own one ingredient: tobacco, paper, or matches. The agent repeatedly places two different ingredients on the table. Only the smoker who owns the missing ingredient can roll a cigarette, then signals the agent to continue.

Use one semaphore per smoker and one agent permit. The agent chooses a smoker, places that smoker's two missing ingredients, and signals that smoker. The smoker finishes and releases the agent.

~~~js
class Table {
  constructor() { this.agentFree = true; this.smokers = []; }

  async agentPlace(missing) {
    while (!this.agentFree) await new Promise((r) => setTimeout(r, 0));
    this.agentFree = false;
    this.smokers[missing]?.();
  }

  finish() { this.agentFree = true; }
}
~~~`,
      [
        "The agent signals exactly the smoker whose ingredient is missing.",
        "The smoker signals the agent after taking the ingredients.",
      ]
    ),
    makeLesson(
      "santa-claus",
      "sync-problems",
      "Santa Claus problem",
      "Santa sleeps until nine reindeer or three elves need help.",
      5,
      "Intermediate",
      "Low",
      `Reindeer return once a year in a group of nine; elves ask for help in groups of three. Santa sleeps until either group is complete, then handles it. New arrivals wait if Santa is busy or the group is not complete.

Track group counts under a lock. Helpers increment a count and signal Santa only when the threshold is reached; Santa resets the group and wakes the group after finishing.

~~~js
class NorthPole {
  reindeer = 0;
  elves = 0;
  santaBusy = false;
  async arriveReindeer() {
    this.reindeer++;
    if (this.reindeer === 9) await this.wakeSanta("reindeer");
  }
  async wakeSanta(group) {
    while (this.santaBusy) await new Promise((r) => setTimeout(r, 0));
    this.santaBusy = true;
    handle(group);
    this.santaBusy = false;
  }
}
~~~`,
      [
        "Signal Santa only when the required group size is reached.",
        "Santa resets group counts after handling the work.",
      ]
    ),
  ],
  code: {
    "print-foobar-alternately": {
      java: [
        `Semaphore fooTurn = new Semaphore(1);
Semaphore barTurn = new Semaphore(0);

void foo(int n) throws InterruptedException {
  for (int i = 0; i < n; i++) {
    fooTurn.acquire();
    print("foo");
    barTurn.release();
  }
}

void bar(int n) throws InterruptedException {
  for (int i = 0; i < n; i++) {
    barTurn.acquire();
    print("bar");
    fooTurn.release();
  }
}`,
      ],
      csharp: [
        `var fooTurn = new SemaphoreSlim(1);
var barTurn = new SemaphoreSlim(0);

async Task FooAsync(int n)
{
    for (int i = 0; i < n; i++)
    {
        await fooTurn.WaitAsync();
        Print("foo");
        barTurn.Release();
    }
}

async Task BarAsync(int n)
{
    for (int i = 0; i < n; i++)
    {
        await barTurn.WaitAsync();
        Print("bar");
        fooTurn.Release();
    }
}`,
      ],
    },
    "print-zero-even-odd": {
      java: [
        `Semaphore zero = new Semaphore(1);
Semaphore odd = new Semaphore(0);
Semaphore even = new Semaphore(0);

void zero(int n) throws InterruptedException {
  for (int i = 1; i <= n; i++) {
    zero.acquire();
    print(0);
    (i % 2 == 1 ? odd : even).release();
  }
}`,
      ],
      csharp: [
        `var zero = new SemaphoreSlim(1);
var odd = new SemaphoreSlim(0);
var even = new SemaphoreSlim(0);

async Task ZeroAsync(int n)
{
    for (int i = 1; i <= n; i++)
    {
        await zero.WaitAsync();
        Print(0);
        (i % 2 == 1 ? odd : even).Release();
    }
}`,
      ],
    },
    "fizz-buzz-multithreaded": {
      java: [
        `class FizzBuzz {
  private int n;
  private int current = 1;

  synchronized void fizz() throws InterruptedException {
    while (current <= n) {
      while (current <= n && current % 3 != 0) wait();
      if (current <= n && current % 5 != 0) { print("fizz"); current++; notifyAll(); }
    }
  }
}`,
      ],
      csharp: [
        `class FizzBuzz
{
    private readonly object gate = new object();
    private int current = 1;

    public void Fizz(int n)
    {
        lock (gate)
        {
            while (current <= n)
            {
                while (current <= n && current % 3 != 0) Monitor.Wait(gate);
                if (current <= n && current % 5 != 0)
                {
                    Print("fizz");
                    current++;
                    Monitor.PulseAll(gate);
                }
            }
        }
    }
}`,
      ],
    },
    "building-h2o": {
      java: [
        `Semaphore h = new Semaphore(2);
Semaphore o = new Semaphore(1);

void hydrogen(Runnable release) throws InterruptedException {
  h.acquire();
  release.run();
}

void oxygen(Runnable release) throws InterruptedException {
  o.acquire();
  release.run();
}`,
      ],
      csharp: [
        `var h = new SemaphoreSlim(2);
var o = new SemaphoreSlim(1);

async Task HydrogenAsync(Action release)
{
    await h.WaitAsync();
    release();
}

async Task OxygenAsync(Action release)
{
    await o.WaitAsync();
    release();
}`,
      ],
    },
    "readers-writers-problem": {
      java: [
        `ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);

void read() {
  rw.readLock().lock();
  try { readResource(); } finally { rw.readLock().unlock(); }
}

void write() {
  rw.writeLock().lock();
  try { writeResource(); } finally { rw.writeLock().unlock(); }
}`,
      ],
      csharp: [
        `private readonly ReaderWriterLockSlim rw = new ReaderWriterLockSlim();

void Read()
{
    rw.EnterReadLock();
    try { ReadResource(); } finally { rw.ExitReadLock(); }
}

void Write()
{
    rw.EnterWriteLock();
    try { WriteResource(); } finally { rw.ExitWriteLock(); }
}`,
      ],
    },
    "unisex-bathroom": {
      java: [
        `class Bathroom {
  private int count = 0;
  private String gender = null;

  synchronized void enter(String g) throws InterruptedException {
    while ((gender != null && !gender.equals(g)) || count == 3) wait();
    gender = g;
    count++;
  }

  synchronized void leave() {
    if (--count == 0) gender = null;
    notifyAll();
  }
}`,
      ],
      csharp: [
        `class Bathroom
{
    private readonly object gate = new object();
    private int count = 0;
    private string gender = null;

    public void Enter(string g)
    {
        lock (gate)
        {
            while ((gender != null && gender != g) || count == 3) Monitor.Wait(gate);
            gender = g;
            count++;
        }
    }

    public void Leave()
    {
        lock (gate)
        {
            if (--count == 0) gender = null;
            Monitor.PulseAll(gate);
        }
    }
}`,
      ],
    },
    "bounded-buffer": {
      java: [
        `BlockingQueue<Integer> buffer = new ArrayBlockingQueue<>(3);

buffer.put(1);       // waits when full
int value = buffer.take(); // waits when empty`,
      ],
      csharp: [
        `var buffer = Channel.CreateBounded<int>(3);

await buffer.Writer.WriteAsync(1); // waits when full
int value = await buffer.Reader.ReadAsync(); // waits when empty`,
      ],
    },
    "sleeping-barber": {
      java: [
        `class BarberShop {
  private int waiting = 0;
  private boolean barberBusy = false;

  synchronized boolean enter() {
    if (waiting == 3) return false;
    waiting++;
    notifyAll();
    return true;
  }

  synchronized void barberLoop() throws InterruptedException {
    while (true) {
      while (waiting == 0) wait();
      waiting--;
      barberBusy = true;
      cutHair();
      barberBusy = false;
      notifyAll();
    }
  }
}`,
      ],
      csharp: [
        `class BarberShop
{
    private readonly object gate = new object();
    private int waiting = 0;

    public bool Enter()
    {
        lock (gate)
        {
            if (waiting == 3) return false;
            waiting++;
            Monitor.PulseAll(gate);
            return true;
        }
    }

    public void BarberLoop()
    {
        lock (gate)
        {
            while (waiting == 0) Monitor.Wait(gate);
            waiting--;
        }
        CutHair();
    }
}`,
      ],
    },
    "dining-philosophers": {
      java: [
        `ReentrantLock[] forks = new ReentrantLock[5];

void eat(int index) {
  int left = index, right = (index + 1) % 5;
  ReentrantLock first = forks[Math.min(left, right)];
  ReentrantLock second = forks[Math.max(left, right)];
  first.lock();
  second.lock();
  try { dine(); } finally { second.unlock(); first.unlock(); }
}`,
      ],
      csharp: [
        `object[] forks = new object[5];

void Eat(int index)
{
    int left = index, right = (index + 1) % 5;
    object first = forks[Math.Min(left, right)];
    object second = forks[Math.Max(left, right)];
    lock (first)
    {
        lock (second)
        {
            Dine();
        }
    }
}`,
      ],
    },
    "cigarette-smokers": {
      java: [
        `Semaphore agent = new Semaphore(1);
Semaphore tobacco = new Semaphore(0);
Semaphore paper = new Semaphore(0);
Semaphore matches = new Semaphore(0);

void agentLoop() throws InterruptedException {
  agent.acquire();
  int missing = pickMissing(); // 0, 1, or 2
  (missing == 0 ? tobacco : missing == 1 ? paper : matches).release();
}`,
      ],
      csharp: [
        `var agent = new SemaphoreSlim(1);
var tobacco = new SemaphoreSlim(0);
var paper = new SemaphoreSlim(0);
var matches = new SemaphoreSlim(0);

async Task AgentLoopAsync()
{
    await agent.WaitAsync();
    int missing = PickMissing(); // 0, 1, or 2
    (missing == 0 ? tobacco : missing == 1 ? paper : matches).Release();
}`,
      ],
    },
    "santa-claus": {
      java: [
        `Semaphore santa = new Semaphore(0);
int reindeer = 0;

synchronized void reindeerArrives() {
  if (++reindeer == 9) {
    reindeer = 0;
    santa.release();
  }
}

void santaLoop() throws InterruptedException {
  santa.acquire();
  deliverGifts();
}`,
      ],
      csharp: [
        `var santa = new SemaphoreSlim(0);
int reindeer = 0;

void ReindeerArrives()
{
    if (Interlocked.Increment(ref reindeer) == 9)
    {
        Interlocked.Exchange(ref reindeer, 0);
        santa.Release();
    }
}

async Task SantaLoopAsync()
{
    await santa.WaitAsync();
    DeliverGifts();
}`,
      ],
    },
  },
};
