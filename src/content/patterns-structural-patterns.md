# Structural patterns

Structural patterns explain **how objects are composed** into larger structures while keeping them flexible.

## Adapter

Convert one interface into another that clients expect.

~~~js
class LegacyPaypal {
  makePayment(cents) { return `paid ${cents} cents via legacy paypal`; }
}

class PaypalAdapter {
  constructor(legacy) { this.legacy = legacy; }
  charge(amount) { return this.legacy.makePayment(amount * 100); }
}
~~~

**Use when:** integrating third-party or legacy code you cannot change.

## Decorator

Attach behavior to an object dynamically by wrapping it in objects with the same interface.

~~~js
class Coffee {
  cost() { return 100; }
  description() { return "Coffee"; }
}

class MilkDecorator {
  constructor(coffee) { this.coffee = coffee; }
  cost() { return this.coffee.cost() + 20; }
  description() { return `${this.coffee.description()} + Milk`; }
}

class SugarDecorator {
  constructor(coffee) { this.coffee = coffee; }
  cost() { return this.coffee.cost() + 10; }
  description() { return `${this.coffee.description()} + Sugar`; }
}
~~~

**Use when:** combinations of optional features would explode subclasses. **Trade-off:** many small wrapper objects; hard to inspect concrete type.

## Facade

Provide one simplified interface to a complex subsystem.

~~~js
class HomeTheaterFacade {
  constructor(screen, projector, lights) {
    this.screen = screen;
    this.projector = projector;
    this.lights = lights;
  }
  watchMovie() {
    this.lights.dim();
    this.screen.lower();
    this.projector.on();
  }
}
~~~

**Use when:** clients need a simple entry point into a complicated flow.

## Composite

Represent part-whole hierarchies so clients treat individual objects and groups uniformly.

~~~js
class File {
  constructor(name, size) { this.name = name; this.size = size; }
  totalSize() { return this.size; }
}

class Folder {
  constructor(name, children = []) { this.name = name; this.children = children; }
  add(child) { this.children.push(child); }
  totalSize() { return this.children.reduce((s, c) => s + c.totalSize(), 0); }
}
~~~

**Use when:** tree structures such as file systems, menus, or organization charts.

## Proxy

Provide a surrogate to control access to another object.

~~~js
class RealImage {
  constructor(url) { this.url = url; this.loaded = false; }
  load() { this.loaded = true; return `loaded ${this.url}`; }
  display() { return `displaying ${this.url}`; }
}

class ImageProxy {
  constructor(url) { this.url = url; this.real = null; }
  display() {
    if (!this.real) this.real = new RealImage(this.url);
    this.real.load();
    return this.real.display();
  }
}
~~~

**Use when:** lazy loading, access control, caching, or logging around an object.

## Bridge and Flyweight

- **Bridge:** split an abstraction from its implementation so both vary independently (e.g., `Remote` × `Device`).
- **Flyweight:** share immutable intrinsic state across many objects to reduce memory (e.g., character glyphs in an editor).
