# Encapsulation

Encapsulation means an object hides its internal state and exposes a controlled interface. The goal is not secrecy for its own sake: it is **protecting invariants**.

## The invariant is the point

An invariant is a condition that must always hold:

- Account balance never negative.
- Board cells never overwritten.
- Ticket cannot be paid twice.

If any code can set `ticket.status = "PAID"` without paying, the object is not encapsulated.

## Bad: public mutable state

~~~js
class BankAccount {
  constructor() {
    this.balance = 0;
  }
}

const account = new BankAccount();
account.balance = -500; // invariant broken
~~~

## Better: guarded mutations

~~~js
class BankAccount {
  #balance = 0;

  deposit(amount) {
    if (!(amount > 0)) throw new Error("Amount must be positive");
    this.#balance += amount;
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error("Amount must be positive");
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
  }

  getBalance() {
    return this.#balance;
  }
}
~~~

Now the only way to change balance is through methods that enforce the rules. The internal representation can change later — say, storing cents instead of dollars — without breaking callers that use the API.

## Tell, don't ask

Prefer telling an object to do something over pulling its data out and deciding for it.

- Leaky: check whether `spot.getVehicle()` is null, then call `spot.setVehicle(car)`.
- Better: `spot.assign(car);`

The second version keeps the "spot is free" check inside `ParkingSpot`, where it belongs.

## Encapsulation in practice

- Keep fields private and mutate them only through methods that enforce invariants.
- Return defensive copies of collections so callers cannot mutate internal state.
- Do not provide setters for every field by reflex. Each setter is a public mutation path that needs validation.

> **Rule:** If a class has getters and setters for every field and no behavior, it is a data bag, not a designed object.
