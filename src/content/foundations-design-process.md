# A repeatable design process

Strong candidates do not invent a design on the spot. They run the same loop every time, so the interviewer can follow their reasoning.

## Step 1 — Clarify requirements

Ask for functional requirements, non-functional constraints, and scope boundaries.

- **Functional:** "Drivers park a vehicle, receive a ticket, and pay before leaving."
- **Non-functional:** "Single lot, one process, handle concurrent entry at the same millisecond."
- **Out of scope:** "Reservations, payments, multiple branches."

Write requirements down as bullet points. Every later class must trace back to one.

## Step 2 — Find entities and behavior

List the domain nouns, then delete nouns that are only attributes.

- Good entities: `ParkingLot`, `ParkingLevel`, `ParkingSpot`, `Vehicle`, `Ticket`.
- Attributes: `plateNumber`, `entryTime`, `spotNumber`.

For every entity, finish the sentence: **"This class is responsible for ..."** If the sentence contains "and" three times, split the class.

## Step 3 — Decide relationships and ownership

Ask three questions for each pair:

1. Does `A` need `B` for its lifetime, or only for one call? Lifetime = composition; one call = dependency.
2. Can `B` outlive `A`? If yes, aggregation, not composition.
3. Which side is responsible for creating and destroying `B`?

## Step 4 — Apply principles, then patterns

Reach for a pattern only when the requirement creates a known axis of change:

- New interchangeable algorithms = Strategy.
- Notify multiple objects when state changes = Observer.
- Object transitions through modes = State.
- Wrapping an external API = Adapter.
- Optional construction steps = Builder.

## Step 5 — Define the API and invariants

Write method signatures before implementation. State invariants explicitly:

- A spot is assigned to at most one active ticket.
- A ticket is closed exactly once.
- Money is never negative.

## Step 6 — Implement, then test failure paths

Start with the happy path to prove the model, then test invalid moves, boundary values, and concurrency.

~~~js
class ParkingLot {
  constructor(levels) {
    this.levels = levels;
    this.activeTickets = new Map();
  }

  park(vehicle) {
    if (this.activeTickets.has(vehicle.plate)) {
      throw new Error("Vehicle already parked");
    }
    const spot = this.findAvailableSpot(vehicle.type);
    if (!spot) throw new Error("Lot full for this vehicle type");
    spot.occupy(vehicle);
    const ticket = new Ticket(vehicle, spot);
    this.activeTickets.set(vehicle.plate, ticket);
    return ticket;
  }
}
~~~

## Timebox for a 45-minute OOD interview

- 5 minutes: clarify and scope.
- 10 minutes: entities, invariants, relationships.
- 10 minutes: diagrams and method signatures.
- 10 minutes: core implementation.
- 5 minutes: edge cases and concurrency.
- 5 minutes: extensions and trade-offs.

> **Rule:** Requirements drive classes. Classes do not drive requirements.
