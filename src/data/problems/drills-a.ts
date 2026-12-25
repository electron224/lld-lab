import type { ProblemSource } from "../../types";

export const singletonLogger: ProblemSource = {
  id: "singleton-logger",
  title: "Singleton: Shared Logger",
  kind: "Pattern Drill",
  category: "Creational",
  difficulty: "Beginner",
  priority: "Medium",
  minutes: 10,
  summary: "Implement a single shared logger instance with encapsulated log storage.",
  description:
    "Practice the Singleton pattern. `Logger.getInstance()` must always return the same instance. Logs are stored internally and exposed only as a defensive copy so callers cannot mutate the logger's history.",
  requirements: [
    "`Logger.getInstance()` returns the same object on every call.",
    "`log(level, message)` appends an entry `{ level, message }` in order.",
    "`getLogs()` returns a new array of entries; mutating the returned array does not affect stored logs.",
  ],
  examples: [
    { input: "Logger.getInstance() === Logger.getInstance()", output: "true" },
    { input: "log('INFO', 'started'), getLogs()", output: "[{ level: 'INFO', message: 'started' }]" },
  ],
  hints: [
    "Store the shared instance as a static property on the class.",
    "Lazily create the instance on first access.",
    "Return a mapped copy from getLogs so callers cannot mutate stored entries.",
  ],
  concepts: ["Singleton", "Static members", "Encapsulation"],
  relatedLesson: "creational-patterns",
  starterCode: `class Logger {
  constructor() {
    // TODO: initialize storage
  }

  static getInstance() {
    // TODO: return the single shared Logger instance
  }

  log(level, message) {
    // TODO: append { level, message }
  }

  getLogs() {
    // TODO: return a copy of stored logs
    return [];
  }
}`,
  testCode: `test("getInstance always returns the same object", () => {
  const a = Logger.getInstance();
  const b = Logger.getInstance();
  assertTrue(a instanceof Logger);
  assertEqual(a === b, true);
});

test("log stores entries in order", () => {
  const logger = Logger.getInstance();
  const before = logger.getLogs().length;
  logger.log("INFO", "started");
  logger.log("ERROR", "failed");
  assertDeepEqual(logger.getLogs().slice(before), [
    { level: "INFO", message: "started" },
    { level: "ERROR", message: "failed" },
  ]);
});

test("getLogs returns a defensive copy", () => {
  const logger = Logger.getInstance();
  logger.log("INFO", "one");
  const before = logger.getLogs().length;
  const copy = logger.getLogs();
  copy.push({ level: "INFO", message: "injected" });
  assertEqual(logger.getLogs().length, before);
});`,
  solutionCode: `class Logger {
  static _instance = null;

  constructor() {
    this._logs = [];
  }

  static getInstance() {
    if (!Logger._instance) {
      Logger._instance = new Logger();
    }
    return Logger._instance;
  }

  log(level, message) {
    this._logs.push({ level, message });
  }

  getLogs() {
    return this._logs.map((entry) => ({ ...entry }));
  }
}`,
};

export const builderPizza: ProblemSource = {
  id: "builder-pizza",
  title: "Builder: Pizza Orders",
  kind: "Pattern Drill",
  category: "Creational",
  difficulty: "Beginner",
  priority: "Medium",
  minutes: 12,
  summary: "Build valid pizzas step by step with chainable methods and build-time validation.",
  description:
    "Practice the Builder pattern. `PizzaBuilder` starts with sensible defaults, lets callers chain `size`, `addTopping`, and then `build()` a validated `Pizza`. A built pizza is immutable and unaffected by later builder mutations.",
  requirements: [
    "Default size is `'medium'`; default toppings list is empty.",
    "`size(value)` validates a non-empty string and returns the builder for chaining.",
    "`addTopping(name)` validates a non-empty string, appends it, and returns the builder.",
    "`build()` throws if no toppings were added; returns a `Pizza` with size and a copy of toppings.",
    "Mutating the builder after `build()` does not change the returned pizza.",
  ],
  examples: [
    { input: "new PizzaBuilder().addTopping('cheese').build()", output: "Pizza { size: 'medium', toppings: ['cheese'] }" },
    { input: "new PizzaBuilder().size('large').addTopping('olives').addTopping('basil').build()", output: "size 'large', two toppings" },
    { input: "new PizzaBuilder().build()", output: "throws error" },
  ],
  hints: [
    "Every configuration method returns `this`.",
    "Validate inside `build()` for the at-least-one-topping rule.",
    "Copy and freeze the toppings array in `Pizza`'s constructor.",
  ],
  concepts: ["Builder", "Fluent interface", "Immutability", "Validation"],
  relatedLesson: "creational-patterns",
  starterCode: `class Pizza {
  constructor(size, toppings) {
    this.size = size;
    this.toppings = Object.freeze([...toppings]);
  }
}

class PizzaBuilder {
  constructor() {
    // TODO: default size "medium", empty toppings
  }

  size(value) {
    // TODO: validate and set; return this
  }

  addTopping(name) {
    // TODO: validate, append; return this
  }

  build() {
    // TODO: require at least one topping; return new Pizza
  }
}`,
  testCode: `test("defaults produce a medium pizza with one topping", () => {
  const pizza = new PizzaBuilder().addTopping("cheese").build();
  assertTrue(pizza instanceof Pizza);
  assertEqual(pizza.size, "medium");
  assertDeepEqual([...pizza.toppings], ["cheese"]);
});

test("builder methods chain and accumulate toppings in order", () => {
  const builder = new PizzaBuilder();
  const returned = builder.size("large");
  assertEqual(returned === builder, true);
  const pizza = builder
    .addTopping("olives")
    .addTopping("basil")
    .addTopping("chili")
    .build();
  assertEqual(pizza.size, "large");
  assertDeepEqual([...pizza.toppings], ["olives", "basil", "chili"]);
});

test("build without toppings throws", () => {
  assertThrows(() => new PizzaBuilder().build());
  assertThrows(() => new PizzaBuilder().size("small").build());
});

test("invalid size and topping names are rejected", () => {
  assertThrows(() => new PizzaBuilder().size(""));
  assertThrows(() => new PizzaBuilder().size("   "));
  assertThrows(() => new PizzaBuilder().addTopping(""));
});

test("built pizza is unaffected by later builder mutations", () => {
  const builder = new PizzaBuilder().addTopping("cheese");
  const pizza = builder.build();
  builder.addTopping("mushroom");
  assertDeepEqual([...pizza.toppings], ["cheese"]);
  assertEqual(Object.isFrozen(pizza.toppings), true);
});`,
  solutionCode: `class Pizza {
  constructor(size, toppings) {
    this.size = size;
    this.toppings = Object.freeze([...toppings]);
  }
}

class PizzaBuilder {
  constructor() {
    this._size = "medium";
    this._toppings = [];
  }

  size(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("Pizza size is required");
    }
    this._size = value.trim();
    return this;
  }

  addTopping(name) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("Topping name is required");
    }
    this._toppings.push(name.trim());
    return this;
  }

  build() {
    if (this._toppings.length === 0) {
      throw new Error("At least one topping is required");
    }
    return new Pizza(this._size, this._toppings);
  }
}`,
};

export const factoryNotification: ProblemSource = {
  id: "factory-notification",
  title: "Factory: Notification Channels",
  kind: "Pattern Drill",
  category: "Creational",
  difficulty: "Beginner",
  priority: "Medium",
  minutes: 10,
  summary: "Create email, SMS, and push notifiers behind a centralized factory.",
  description:
    "Practice the Factory Method / simple factory. `NotificationFactory.create(channel)` returns an object with a `send(to, message)` method. Callers should not construct concrete channels directly.",
  requirements: [
    "Support channels `'email'`, `'sms'`, and `'push'`.",
    "`EmailNotification.send(to, message)` returns `'Email to <to>: <message>'`.",
    "`SmsNotification.send(to, message)` returns `'SMS to <to>: <message>'`.",
    "`PushNotification.send(to, message)` returns `'Push to <to>: <message>'`.",
    "Unknown or missing channel throws an error.",
  ],
  examples: [
    { input: "NotificationFactory.create('email')", output: "EmailNotification instance" },
    { input: "create('sms').send('+91123', 'Hi')", output: "'SMS to +91123: Hi'" },
    { input: "create('fax')", output: "throws error" },
  ],
  hints: [
    "Return a new instance of the matching concrete class.",
    "Use a switch or a channel map and throw a clear error for unknown values.",
    "Keep the factory static; callers depend on the product contract.",
  ],
  concepts: ["Factory Method", "Polymorphism", "Centralized creation"],
  relatedLesson: "creational-patterns",
  starterCode: `class EmailNotification {
  send(to, message) {
    // TODO: return "Email to <to>: <message>"
  }
}

class SmsNotification {
  send(to, message) {
    // TODO: return "SMS to <to>: <message>"
  }
}

class PushNotification {
  send(to, message) {
    // TODO: return "Push to <to>: <message>"
  }
}

class NotificationFactory {
  static create(channel) {
    // TODO: return matching notifier or throw for unknown channel
  }
}`,
  testCode: `test("factory creates the correct concrete channel", () => {
  assertTrue(NotificationFactory.create("email") instanceof EmailNotification);
  assertTrue(NotificationFactory.create("sms") instanceof SmsNotification);
  assertTrue(NotificationFactory.create("push") instanceof PushNotification);
});

test("channels format messages with their own prefix", () => {
  const to = "asha@example.com";
  assertEqual(
    NotificationFactory.create("email").send(to, "Order shipped"),
    "Email to asha@example.com: Order shipped"
  );
  assertEqual(
    NotificationFactory.create("sms").send("+91123", "OTP 42"),
    "SMS to +91123: OTP 42"
  );
  assertEqual(
    NotificationFactory.create("push").send("device-7", "Ping"),
    "Push to device-7: Ping"
  );
});

test("unknown or missing channels throw", () => {
  assertThrows(() => NotificationFactory.create("fax"));
  assertThrows(() => NotificationFactory.create());
  assertThrows(() => NotificationFactory.create(""));
});`,
  solutionCode: `class EmailNotification {
  send(to, message) {
    return "Email to " + to + ": " + message;
  }
}

class SmsNotification {
  send(to, message) {
    return "SMS to " + to + ": " + message;
  }
}

class PushNotification {
  send(to, message) {
    return "Push to " + to + ": " + message;
  }
}

class NotificationFactory {
  static create(channel) {
    switch (channel) {
      case "email":
        return new EmailNotification();
      case "sms":
        return new SmsNotification();
      case "push":
        return new PushNotification();
      default:
        throw new Error("Unsupported notification channel: " + channel);
    }
  }
}`,
};
