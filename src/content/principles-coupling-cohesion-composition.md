# Coupling, cohesion, and composition over inheritance

## Coupling

Coupling measures how much one module must know about another. Low coupling means you can change one without cascading edits.

Forms of coupling from worst to best:

1. **Content coupling:** touching another object's private state.
2. **Common coupling:** sharing global mutable state.
3. **Control coupling:** passing flags telling another object how to behave internally.
4. **Data coupling:** passing only needed data as parameters.
5. **Message coupling:** communicating through small public methods or interfaces.

Aim for message/data coupling. If `park(vehicle, true, false)` needs a boolean explanation, replace the flags with explicit methods or a policy object.

## Cohesion

Cohesion measures whether one module's responsibilities belong together. High cohesion means every part of a class serves one purpose.

Smell test: class name contains "Manager", "Helper", "Util", or "Service" and has unrelated methods. Split by responsibility.

## Example: parking lot before and after

~~~js
// low cohesion, high coupling
class ParkingManager {
  park(car) {
    // find spot, update database, calculate fee, print receipt
  }
}
~~~

~~~js
class ParkingSpot {
  #vehicle = null;
  isFree() { return this.#vehicle === null; }
  occupy(vehicle) {
    if (!this.isFree()) throw new Error("Spot occupied");
    this.#vehicle = vehicle;
  }
}

class PricingStrategy {
  price(ticket) { /* ... */ }
}

class ParkingLot {
  #spots;
  #pricing;
  park(vehicle) { /* find and occupy a spot */ }
  exit(ticket) { /* release spot, calculate price */ }
}
~~~

Each class is cohesive and knows only what it needs.

## Composition over inheritance

Inheritance says *is-a* and couples child to parent internals. Composition says *has-a* and lets you swap behavior at runtime.

~~~js
// inheritance explosion: 4 classes for 2 dimensions of variation
class Car {}
class ElectricCar extends Car {}
class SportsCar extends Car {}
class ElectricSportsCar extends ElectricCar {}

// composition: 2 engines + 2 bodies, combined freely
class Engine {}
class ElectricEngine extends Engine {}
class PetrolEngine extends Engine {}

class Car {
  constructor(engine) { this.engine = engine; }
}
~~~

When you see subclasses multiplied by independent features (engine × body × transmission), replace inheritance with composed strategies.

> **Goal:** high cohesion inside classes, low coupling between classes, and inheritance only for genuine, stable is-a contracts.
