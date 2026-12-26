# Classes, objects, and enums

A **class** is a blueprint: state plus behavior. An **object** is one instance with its own identity and state. LLD is mostly about choosing the right classes and giving each one a single clear responsibility.

## State, behavior, identity

~~~js
class BankAccount {
  #accountNumber;
  #owner;
  #balance = 0;

  constructor(accountNumber, owner) {
    this.#accountNumber = accountNumber;
    this.#owner = owner;
  }

  deposit(amount) {
    if (amount <= 0) throw new Error("Deposit must be positive");
    this.#balance += amount;
  }

  withdraw(amount) {
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
  }

  get balance() {
    return this.#balance;
  }
}
~~~

- The private `balance` field is state owned by the object.
- Deposit and withdraw operations are behavior that protect the invariant "balance never goes negative".
- Two instances with the same balance are still distinct objects.

## Cohesion test

A class is cohesive when all its fields are used by most of its methods. If a field is only used by one method, consider extracting a small class.

## Enums

Enums model a **closed set of values**. They make invalid states unrepresentable and replace magic strings.

~~~js
const GameStatus = Object.freeze({
  IN_PROGRESS: "IN_PROGRESS",
  WINNER_X: "WINNER_X",
  WINNER_O: "WINNER_O",
  DRAW: "DRAW",
});
~~~

Use an enum for game status, order state, or vehicle type when the set is fixed. Avoid enum-like strings that can be misspelled.

## Records vs entities

- **Value object:** equality is based on fields. Example: a `Money` value object with an amount and currency.
- **Entity:** equality is based on identity, even if fields change. Example: a `Ticket` whose status goes from open to closed.

## When to create a class

Create a class when data and the rules that guard it belong together. Do not create a class for every noun in the prompt: `Name` or `Address` as standalone classes only make sense if they carry behavior or validation.
