# Intro to design patterns

A design pattern is a **named solution to a recurring design problem**. It is not a class you can paste in; it is a vocabulary and a shape of collaboration between objects.

## The three categories

| Category | Question | Examples |
| --- | --- | --- |
| Creational | How are objects created? | Singleton, Factory Method, Builder, Prototype |
| Structural | How are objects composed? | Adapter, Decorator, Facade, Composite, Proxy |
| Behavioral | How do objects communicate and share responsibility? | Strategy, Observer, State, Command |

## How to choose a pattern

Start from the **pain**, not the pattern name:

- "I have a big `if` over types and expect more types." -> Strategy or polymorphism.
- "Object creation has many optional steps." -> Builder.
- "Many objects need to react to one change." -> Observer.
- "Behavior changes completely when the object's state changes." -> State.
- "I need to call a third-party API with an incompatible shape." -> Adapter.
- "I need to add features to an object without subclassing every combination." -> Decorator.
- "I need undo/redo or queueable operations." -> Command.
- "I need to request something through a chain of handlers." -> Chain of Responsibility.

## When NOT to use patterns

- No concrete axis of change exists yet (YAGNI).
- A simple function or map solves the problem.
- The pattern adds layers that obscure the domain.
- You cannot explain what would break without it.

## A note on Singleton

Singleton is popular and often overused. It introduces global state, complicates testing, and hides dependencies. In an interview, prefer passing one shared instance via constructor injection (a plain object created once) unless the prompt explicitly requires a single access point such as `Logger.getInstance()`.

## How to study each pattern

For every pattern, be able to answer:

1. **Problem:** what design pain does it address?
2. **Idea:** what is the key object collaboration?
3. **Trade-off:** what complexity does it add?
4. **Example:** where would you use it in an LLD problem?

Use the **Pattern Lab** section to review these four points and the **Pattern Drills** in Practice to implement them.
