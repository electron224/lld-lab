# Inheritance

Inheritance models an **is-a** relationship: a `SavingsAccount` is an `Account`. The subclass reuses and specializes the parent contract.

## Basic shape

~~~js
class Account {
  #balance = 0;

  deposit(amount) {
    this.#balance += amount;
  }

  get balance() {
    return this.#balance;
  }

  withdraw(amount) {
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
  }
}

class SavingsAccount extends Account {
  withdraw(amount) {
    if (amount > this.balance) throw new Error("Insufficient funds");
    super.withdraw(amount);
    this.#recordWithdrawal();
  }

  #recordWithdrawal() {
    // hook for withdrawal limits, statements, etc.
  }
}
~~~

## When inheritance is right

- The subtype truly is substitutable for the parent.
- The parent owns shared state or template logic.
- There is a stable is-a hierarchy, like `Vehicle` -> `Car`, `Bike`, `Truck`.

## When inheritance goes wrong

Inheritance couples the child to the parent's implementation. A change in the base class can silently break subclasses — the **fragile base class** problem.

Classic smell:

~~~js
class Bird {
  fly() { return "flying"; }
}

class Penguin extends Bird {}
// Penguin inherits fly(), but penguins cannot fly.
~~~

The real problem is that `Bird` assumed every bird flies. Split flying into a separate capability or use composition.

## Prefer composition for "has-a" and pluggable behavior

If a `Car` has an engine and that engine might be electric or petrol, do not create an `ElectricCar` subclass and a `PetrolCar` subclass of `Car`. Put an engine object in the car.

~~~js
class Car {
  constructor(engine) {
    this.engine = engine;
  }

  start() {
    return this.engine.ignite();
  }
}
~~~

> **Rule:** Use inheritance for stable is-a contracts. Use composition for behavior that varies independently.
