import type { ProblemSource } from "../../types";

export const decoratorCoffee: ProblemSource = {
  id: "decorator-coffee",
  title: "Decorator: Coffee Add-ons",
  kind: "Pattern Drill",
  category: "Structural",
  difficulty: "Beginner",
  priority: "Medium",
  minutes: 12,
  summary: "Wrap a coffee with milk, sugar, and caramel decorators without subclass explosion.",
  description:
    "Practice the Decorator pattern. A base `Coffee` costs 100 and is described as `'Coffee'`. Decorators wrap another drink, adding cost and appending their name to the description. Any combination and order of decorators must work.",
  requirements: [
    "`Coffee`: cost `100`, description `'Coffee'`.",
    "`MilkDecorator`: adds `20` to cost and `' + Milk'` to description.",
    "`SugarDecorator`: adds `10` to cost and `' + Sugar'` to description.",
    "`CaramelDecorator`: adds `30` to cost and `' + Caramel'` to description.",
    "Decorators work with a base Coffee or with other decorators; the wrapped object is not mutated.",
  ],
  examples: [
    { input: "new Coffee()", output: "cost 100, 'Coffee'" },
    { input: "new MilkDecorator(new Coffee())", output: "cost 120, 'Coffee + Milk'" },
    { input: "new SugarDecorator(new MilkDecorator(new Coffee()))", output: "cost 130, 'Coffee + Milk + Sugar'" },
  ],
  hints: [
    "Each decorator stores the wrapped drink and delegates cost/description to it.",
    "Add the decorator's own cost to the inner cost.",
    "Order matters for the description: outer decorators append after inner ones.",
  ],
  concepts: ["Decorator", "Composition", "Open/Closed"],
  relatedLesson: "structural-patterns",
  starterCode: `class Coffee {
  cost() {
    // TODO: return 100
    return 0;
  }

  description() {
    // TODO: return "Coffee"
    return "";
  }
}

class MilkDecorator {
  constructor(coffee) {
    this.coffee = coffee;
  }
  cost() { /* TODO */ return 0; }
  description() { /* TODO */ return ""; }
}

class SugarDecorator {
  constructor(coffee) {
    this.coffee = coffee;
  }
  cost() { /* TODO */ return 0; }
  description() { /* TODO */ return ""; }
}

class CaramelDecorator {
  constructor(coffee) {
    this.coffee = coffee;
  }
  cost() { /* TODO */ return 0; }
  description() { /* TODO */ return ""; }
}`,
  testCode: `test("base coffee has base cost and description", () => {
  const coffee = new Coffee();
  assertEqual(coffee.cost(), 100);
  assertEqual(coffee.description(), "Coffee");
});

test("each decorator adds its cost and label", () => {
  const milk = new MilkDecorator(new Coffee());
  assertEqual(milk.cost(), 120);
  assertEqual(milk.description(), "Coffee + Milk");
  const sugar = new SugarDecorator(new Coffee());
  assertEqual(sugar.cost(), 110);
  assertEqual(sugar.description(), "Coffee + Sugar");
  const caramel = new CaramelDecorator(new Coffee());
  assertEqual(caramel.cost(), 130);
  assertEqual(caramel.description(), "Coffee + Caramel");
});

test("decorators stack in any order", () => {
  const first = new CaramelDecorator(
    new SugarDecorator(new MilkDecorator(new Coffee()))
  );
  assertEqual(first.cost(), 160);
  assertEqual(first.description(), "Coffee + Milk + Sugar + Caramel");

  const second = new MilkDecorator(
    new CaramelDecorator(new SugarDecorator(new Coffee()))
  );
  assertEqual(second.cost(), 160);
  assertEqual(second.description(), "Coffee + Sugar + Caramel + Milk");
});

test("wrapping does not mutate the base coffee", () => {
  const base = new Coffee();
  const decorated = new SugarDecorator(base);
  assertEqual(decorated.cost(), 110);
  assertEqual(base.cost(), 100);
  assertEqual(base.description(), "Coffee");
});`,
  solutionCode: `class Coffee {
  cost() { return 100; }
  description() { return "Coffee"; }
}

class MilkDecorator {
  constructor(coffee) { this.coffee = coffee; }
  cost() { return this.coffee.cost() + 20; }
  description() { return this.coffee.description() + " + Milk"; }
}

class SugarDecorator {
  constructor(coffee) { this.coffee = coffee; }
  cost() { return this.coffee.cost() + 10; }
  description() { return this.coffee.description() + " + Sugar"; }
}

class CaramelDecorator {
  constructor(coffee) { this.coffee = coffee; }
  cost() { return this.coffee.cost() + 30; }
  description() { return this.coffee.description() + " + Caramel"; }
}`,
};

export const strategyPayment: ProblemSource = {
  id: "strategy-payment",
  title: "Strategy: Payment Methods",
  kind: "Pattern Drill",
  category: "Behavioral",
  difficulty: "Beginner",
  priority: "High",
  minutes: 12,
  summary: "Swap card, UPI, and wallet payment algorithms on a Checkout context.",
  description:
    "Practice the Strategy pattern. `Checkout` holds a payment strategy and delegates `pay(amount)` to it. Strategies are interchangeable at runtime; the checkout should work with any object that has a compatible `pay(amount)` method.",
  requirements: [
    "`CardPayment.pay(amount)` returns `'Card paid <amount>'`.",
    "`UpiPayment.pay(amount)` returns `'UPI paid <amount>'`.",
    "`WalletPayment(balance)`: rejects amounts above balance with an error, deducts the amount, and returns `'Wallet paid <amount> (balance <remaining>)'`.",
    "`Checkout.setStrategy(strategy)` returns the checkout for chaining.",
    "`Checkout.pay(amount)` rejects a missing strategy or non-positive amount, then delegates to the current strategy.",
  ],
  examples: [
    { input: "new Checkout(new CardPayment()).pay(250)", output: "'Card paid 250'" },
    { input: "checkout.setStrategy(new UpiPayment()).pay(99)", output: "'UPI paid 99'" },
    { input: "wallet with 100 pays 40", output: "'Wallet paid 40 (balance 60)'" },
  ],
  hints: [
    "Checkout only calls `this.strategy.pay(amount)`; it has no type checks.",
    "Validate amount > 0 in Checkout before delegating.",
    "WalletPayment keeps balance in a field and updates it only after validation.",
  ],
  concepts: ["Strategy", "Composition", "Open/Closed", "Duck typing"],
  relatedLesson: "behavioral-patterns",
  starterCode: `class CardPayment {
  pay(amount) {
    // TODO: return "Card paid <amount>"
  }
}

class UpiPayment {
  pay(amount) {
    // TODO: return "UPI paid <amount>"
  }
}

class WalletPayment {
  constructor(balance) {
    this.balance = balance;
  }

  pay(amount) {
    // TODO: check balance, deduct, return message with remaining balance
  }
}

class Checkout {
  constructor(strategy = null) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    // TODO: set strategy and return this
  }

  pay(amount) {
    // TODO: validate amount and strategy, then delegate
  }
}`,
  testCode: `test("card and UPI strategies format their messages", () => {
  const card = new CardPayment();
  assertEqual(card.pay(250), "Card paid 250");
  const upi = new UpiPayment();
  assertEqual(upi.pay(99), "UPI paid 99");
});

test("checkout delegates to the current strategy", () => {
  const checkout = new Checkout(new CardPayment());
  assertEqual(checkout.pay(100), "Card paid 100");
  const chained = checkout.setStrategy(new UpiPayment());
  assertEqual(chained === checkout, true);
  assertEqual(checkout.pay(150), "UPI paid 150");
});

test("wallet checks balance and deducts funds", () => {
  const wallet = new WalletPayment(100);
  assertEqual(wallet.pay(40), "Wallet paid 40 (balance 60)");
  assertEqual(wallet.balance, 60);
  assertThrows(() => wallet.pay(61));
  assertEqual(wallet.balance, 60);
  assertEqual(wallet.pay(60), "Wallet paid 60 (balance 0)");
});

test("checkout accepts custom duck-typed strategies", () => {
  const custom = { pay(amount) { return "Crypto paid " + amount; } };
  const checkout = new Checkout(custom);
  assertEqual(checkout.pay(500), "Crypto paid 500");
});

test("missing strategy and invalid amounts are rejected", () => {
  assertThrows(() => new Checkout().pay(10));
  const checkout = new Checkout(new CardPayment());
  assertThrows(() => checkout.pay(0));
  assertThrows(() => checkout.pay(-5));
});`,
  solutionCode: `class CardPayment {
  pay(amount) {
    return "Card paid " + amount;
  }
}

class UpiPayment {
  pay(amount) {
    return "UPI paid " + amount;
  }
}

class WalletPayment {
  constructor(balance) {
    if (!(balance >= 0)) throw new Error("Balance cannot be negative");
    this.balance = balance;
  }

  pay(amount) {
    if (amount > this.balance) {
      throw new Error("Insufficient wallet balance");
    }
    this.balance -= amount;
    return "Wallet paid " + amount + " (balance " + this.balance + ")";
  }
}

class Checkout {
  constructor(strategy = null) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
    return this;
  }

  pay(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a positive number");
    }
    if (!this.strategy) {
      throw new Error("No payment strategy selected");
    }
    return this.strategy.pay(amount);
  }
}`,
};

export const observerEventBus: ProblemSource = {
  id: "observer-event-bus",
  title: "Observer: Event Bus",
  kind: "Pattern Drill",
  category: "Behavioral",
  difficulty: "Intermediate",
  priority: "High",
  minutes: 15,
  summary: "Build a pub/sub event bus with unsubscribe and one-shot subscriptions.",
  description:
    "Practice the Observer pattern. `EventBus` publishes named events to subscribed handlers. `subscribe` returns an unsubscribe function, and `once` registers a handler that runs at most once.",
  requirements: [
    "`subscribe(event, handler)` validates handler is a function, registers it, and returns an unsubscribe function.",
    "`publish(event, payload)` invokes all handlers for that event in subscription order with `payload`; unknown events are a no-op.",
    "Unsubscribing stops future calls and is safe to call more than once.",
    "Topics are isolated: publishing `'a'` never calls handlers for `'b'`.",
    "`once(event, handler)` runs the handler on the first matching publish, then removes it automatically; it also returns an unsubscribe function.",
  ],
  examples: [
    { input: "bus.subscribe('order', h); bus.publish('order', {id: 1})", output: "h called with {id: 1}" },
    { input: "const off = bus.subscribe('order', h); off(); bus.publish('order', {})", output: "h not called" },
    { input: "bus.once('ready', h); publish twice", output: "h called once" },
  ],
  hints: [
    "Store subscribers in a Map of event name to Set of handlers.",
    "Return a closure that removes the handler from the set.",
    "For once, wrap the handler in a function that unsubscribes itself before calling it.",
    "Iterate over a copy of the handler set during publish so unsubscribing inside a handler is safe.",
  ],
  concepts: ["Observer", "Pub/Sub", "Event handling", "Closures"],
  relatedLesson: "behavioral-patterns",
  starterCode: `class EventBus {
  constructor() {
    // TODO: initialize subscriber storage
  }

  subscribe(event, handler) {
    // TODO: validate, register, return an unsubscribe function
  }

  once(event, handler) {
    // TODO: register a one-shot handler and return an unsubscribe function
  }

  publish(event, payload) {
    // TODO: invoke handlers for event in subscription order
  }
}`,
  testCode: `test("subscribe and publish deliver payloads", () => {
  const bus = new EventBus();
  const seen = [];
  bus.subscribe("order", (payload) => seen.push(payload));
  bus.publish("order", { id: 1 });
  assertDeepEqual(seen, [{ id: 1 }]);
});

test("multiple subscribers run in subscription order", () => {
  const bus = new EventBus();
  const order = [];
  bus.subscribe("tick", () => order.push("first"));
  bus.subscribe("tick", () => order.push("second"));
  bus.subscribe("tick", () => order.push("third"));
  bus.publish("tick", null);
  assertDeepEqual(order, ["first", "second", "third"]);
});

test("unsubscribe stops future deliveries and is idempotent", () => {
  const bus = new EventBus();
  let count = 0;
  const off = bus.subscribe("news", () => count++);
  bus.publish("news");
  off();
  off();
  bus.publish("news");
  assertEqual(count, 1);
});

test("topics are isolated and unknown topics are no-ops", () => {
  const bus = new EventBus();
  const seen = [];
  bus.subscribe("a", (value) => seen.push("a:" + value));
  bus.subscribe("b", (value) => seen.push("b:" + value));
  bus.publish("a", 1);
  bus.publish("unknown", 0);
  bus.publish("b", 2);
  assertDeepEqual(seen, ["a:1", "b:2"]);
});

test("once runs only on the first publish", () => {
  const bus = new EventBus();
  let count = 0;
  bus.once("ready", (payload) => {
    count += 1;
    assertEqual(payload, "go");
  });
  bus.publish("ready", "go");
  bus.publish("ready", "again");
  assertEqual(count, 1);
});

test("once can be unsubscribed before firing", () => {
  const bus = new EventBus();
  let called = false;
  const off = bus.once("ready", () => { called = true; });
  off();
  bus.publish("ready");
  assertEqual(called, false);
});

test("invalid handler is rejected", () => {
  const bus = new EventBus();
  assertThrows(() => bus.subscribe("x", "not a function"));
  assertThrows(() => bus.once("x", null));
});`,
  solutionCode: `class EventBus {
  constructor() {
    this._subscribers = new Map();
  }

  _requireHandler(handler) {
    if (typeof handler !== "function") {
      throw new Error("Handler must be a function");
    }
  }

  _remove(event, handler) {
    const handlers = this._subscribers.get(event);
    if (!handlers) return;
    handlers.delete(handler);
    if (handlers.size === 0) this._subscribers.delete(event);
  }

  subscribe(event, handler) {
    this._requireHandler(handler);
    if (!this._subscribers.has(event)) {
      this._subscribers.set(event, new Set());
    }
    this._subscribers.get(event).add(handler);
    return () => this._remove(event, handler);
  }

  once(event, handler) {
    this._requireHandler(handler);
    const wrapper = (payload) => {
      this._remove(event, wrapper);
      handler(payload);
    };
    return this.subscribe(event, wrapper);
  }

  publish(event, payload) {
    const handlers = this._subscribers.get(event);
    if (!handlers || handlers.size === 0) return;
    for (const handler of [...handlers]) {
      handler(payload);
    }
  }
}`,
};
