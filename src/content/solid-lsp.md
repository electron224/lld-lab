# Liskov Substitution Principle

**Objects of a subclass must be usable wherever the base class is expected, without breaking the program.** A subclass may specialize behavior, but it must honor the base contract.

## Classic violation: Square inheriting from Rectangle

~~~js
class Rectangle {
  setWidth(w) { this.width = w; }
  setHeight(h) { this.height = h; }
  area() { return this.width * this.height; }
}

class Square extends Rectangle {
  setWidth(w) { this.width = w; this.height = w; }
  setHeight(h) { this.width = h; this.height = h; }
}
~~~

Code that expects a rectangle may set width and height independently, then assert that area equals width × height. `Square` silently breaks that expectation. The is-a statement "a square is a rectangle" is mathematically true but behaviorally wrong for mutable setters.

Better: make `Shape` the abstraction with `area()`, and let `Rectangle` and `Square` be siblings.

## Behavioral contract rules

Subtypes must preserve:

- **Preconditions:** do not require more than the base class.
- **Postconditions:** deliver at least what the base promises.
- **Invariants:** keep base invariants.
- **Exceptions:** do not introduce unexpected failure modes.

## Classic example: birds

~~~js
class Bird {
  fly() { return "flying"; }
}

class Ostrich extends Bird {
  fly() { throw new Error("Ostriches cannot fly"); }
}
~~~

If code accepts `Bird` and calls `fly()`, an `Ostrich` breaks it. Model flying as a separate capability:

~~~js
class Bird { eat() { return "eating"; } }
class FlyingBird extends Bird { fly() { return "flying"; } }
class Ostrich extends Bird {}
~~~

## LSP in design reviews

When adding a subclass, ask:

1. Will every caller of the base class still work?
2. Am I overriding to throw `NotSupported` or do nothing? That is a red flag.
3. Is the real relationship is-a, or does the child just share some code? Use composition if it is the latter.

LSP is what makes polymorphism safe. Without it, every base-typed reference needs type checks.
