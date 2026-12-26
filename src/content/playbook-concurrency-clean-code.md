# Concurrency and clean code

## Why concurrency appears in LLD

Real systems handle simultaneous requests: two cars entering one spot, two withdrawals from one account, two drivers accepting one ride. Interviewers check whether you notice races and handle them simply.

## Common hazards

- **Check-then-act race:** `if (spot.isFree()) spot.occupy(car)` is two steps; another thread can occupy between them.
- **Lost update:** read balance, modify, write back; another write overwrites it.
- **Double close:** two threads pay the same ticket.
- **Deadlock:** two locks acquired in different orders.

## Simple defenses

1. **Make critical sections atomic.** In single-threaded event loops such as JavaScript, races still occur across asynchronous `await` boundaries; keep state transitions synchronous and avoid yielding between check and act. In multithreaded languages such as Java and C#, use a mutex, lock, or synchronized block around the whole check-then-act.
2. **Lock ordering.** If multiple locks are unavoidable, always acquire them in one global order.
3. **Atomic state transition.** Move the invariant into the object and expose an operation that either fully succeeds or throws.
4. **Idempotency / once-only guards.** `if (ticket.closed) throw ...; ticket.closed = true;` inside the same critical section.
5. **Prefer message passing or single-owner threads** when possible: one actor owns a state machine, others send messages.

~~~java
public synchronized Ticket park(Vehicle vehicle) {
    if (activeTickets.containsKey(vehicle.getPlate())) {
        throw new IllegalStateException("Already parked");
    }
    ParkingSpot spot = findAvailableSpot(vehicle.getType());
    if (spot == null) throw new IllegalStateException("Lot full");
    spot.occupy(vehicle);
    Ticket ticket = new Ticket(vehicle, spot);
    activeTickets.put(vehicle.getPlate(), ticket);
    return ticket;
}
~~~

## Concurrency talking points

- Identify the shared mutable state.
- Name the invariant that must hold under concurrency.
- Protect the smallest correct region.
- Explain throughput impact: one global lock is simple but serializes all parking; per-level locks or atomic compare-and-set improve parallelism at higher complexity.

## Clean code habits that score points

- Intention-revealing names: `findAvailableSpot`, `releaseSpot`, not `process` and `handle`.
- No boolean flag parameters; use separate methods or option objects.
- Guard clauses at the top of methods instead of nested `if`s.
- Keep constructors validating required dependencies.
- Return defensive copies from collection getters.
- Avoid static mutable state unless the problem demands a singleton.

> **Balance:** handle the concurrency the requirements mention. Mention scaling options, but do not build a distributed lock system for a single-process interview problem.
