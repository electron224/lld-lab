# Creational patterns

Creational patterns control **how objects are created**, hiding construction complexity and decoupling callers from concrete classes.

## Factory Method

Define an interface for creating an object, but let subclasses or a factory decide which concrete class to instantiate.

~~~js
class NotificationFactory {
  static create(channel) {
    if (channel === "email") return new EmailNotification();
    if (channel === "sms") return new SmsNotification();
    throw new Error(`Unsupported channel: ${channel}`);
  }
}

class EmailNotification {
  send(to, message) { return `Email to ${to}: ${message}`; }
}

class SmsNotification {
  send(to, message) { return `SMS to ${to}: ${message}`; }
}
~~~

**Use when:** creation logic is conditional or should be centralized. **Trade-off:** one more indirection; the factory itself may need extension for new types.

## Abstract Factory

Create families of related objects without specifying concrete classes. Example: a `UIFactory` producing matching `Button` and `Checkbox` for light/dark themes.

**Use when:** products must be consistent within a family. **Trade-off:** verbose for small problems.

## Builder

Construct complex objects step by step. Especially useful when a constructor has many optional parameters.

~~~js
class PizzaBuilder {
  constructor() {
    this.toppings = [];
    this.size = "medium";
  }
  size(value) { this.size = value; return this; }
  addTopping(t) { this.toppings.push(t); return this; }
  build() {
    if (!this.toppings.length) throw new Error("Add at least one topping");
    return new Pizza(this.size, [...this.toppings]);
  }
}
~~~

**Use when:** telescoping constructors or validation at build time. **Trade-off:** more code than a plain object literal.

## Prototype

Create new objects by cloning an existing instance instead of calling a constructor.

~~~js
const baseTemplate = new EmailTemplate("Welcome", "Hello {name}");
const personalised = baseTemplate.clone();
personalised.body = "Hello Asha";
~~~

**Use when:** construction is expensive or many similar configured objects are needed. **Trade-off:** shallow vs deep copy pitfalls.

## Singleton

Guarantee exactly one instance and provide a global access point.

~~~js
class Logger {
  static #instance;
  static getInstance() {
    Logger.#instance ??= new Logger();
    return Logger.#instance;
  }
  log(message) { console.log(message); }
}
~~~

**Use when:** the prompt explicitly requires one shared coordinator (configuration, logger). **Trade-off:** global state, hidden dependency, harder tests. Prefer dependency injection when possible.
