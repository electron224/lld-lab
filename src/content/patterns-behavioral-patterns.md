# Behavioral patterns

Behavioral patterns organize **communication and responsibility** between objects.

## Strategy

Define a family of algorithms, encapsulate each, and make them interchangeable.

~~~js
class CardPayment {
  pay(amount) { return `paid ${amount} with card`; }
}

class UpiPayment {
  pay(amount) { return `paid ${amount} with UPI`; }
}

class Checkout {
  constructor(strategy) { this.strategy = strategy; }
  setStrategy(strategy) { this.strategy = strategy; }
  pay(amount) { return this.strategy.pay(amount); }
}
~~~

**Use when:** behavior varies by algorithm, policy, or configuration. **Trade-off:** clients must choose a strategy.

## Observer

Define a one-to-many dependency: when one object changes state, all subscribers are notified.

~~~js
class EventBus {
  #subscribers = new Map();

  subscribe(event, handler) {
    if (!this.#subscribers.has(event)) this.#subscribers.set(event, new Set());
    this.#subscribers.get(event).add(handler);
    return () => this.#subscribers.get(event).delete(handler);
  }

  publish(event, payload) {
    for (const handler of this.#subscribers.get(event) ?? []) {
      handler(payload);
    }
  }
}
~~~

**Use when:** UI updates, pub/sub notifications, multiple listeners. **Trade-off:** hard to trace control flow; memory leaks if unsubscribed incorrectly.

## Command

Encapsulate a request as an object, allowing parameterization, queuing, and undo.

~~~js
class AddItemCommand {
  constructor(cart, item) { this.cart = cart; this.item = item; }
  execute() { this.cart.add(this.item); }
  undo() { this.cart.remove(this.item.id); }
}

class CommandInvoker {
  constructor() { this.history = []; }
  run(command) { command.execute(); this.history.push(command); }
  undo() { this.history.pop()?.undo(); }
}
~~~

**Use when:** undo/redo, job queues, transactional operations.

## State

Allow an object to alter its behavior when its internal state changes; it appears to change class.

~~~js
class IdleState {
  insertMoney(machine) { machine.setState(new PaidState()); }
  selectItem() { throw new Error("Insert money first"); }
}

class PaidState {
  selectItem(machine) { return "dispensed"; }
  insertMoney() { throw new Error("Already paid"); }
}
~~~

**Use when:** behavior is driven by explicit modes (vending machine, ATM, order lifecycle). Replaces large state conditionals.

## Template Method

Define the skeleton of an algorithm in a base class, letting subclasses override specific steps.

**Use when:** multiple variants share an ordered workflow. **Trade-off:** inheritance coupling.

## Chain of Responsibility

Pass a request along a chain of handlers until one handles it. Example: logging at levels, support escalation, middleware.

**Use when:** sender should not know which handler will process the request.

## Iterator, Mediator, Memento, Visitor

- **Iterator:** traverse a collection without exposing its representation.
- **Mediator:** centralize complex communication between colleagues (chat room, air traffic control).
- **Memento:** capture and restore an object's state without breaking encapsulation (undo snapshots).
- **Visitor:** add operations to a stable object structure without changing its classes (reporting over AST nodes).
