# Polymorphism

Polymorphism lets one call site work with multiple concrete types through a shared contract. The caller says *what* it wants; each object decides *how* to do it.

## Subtype polymorphism

~~~js
class Shape {
  area() { throw new Error("Implement area()"); }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super();
    this.width = width;
    this.height = height;
  }
  area() { return this.width * this.height; }
}

class Circle extends Shape {
  constructor(radius) {
    super();
    this.radius = radius;
  }
  area() { return Math.PI * this.radius ** 2; }
}

function totalArea(shapes) {
  return shapes.reduce((sum, shape) => sum + shape.area(), 0);
}
~~~

`totalArea` does not check types. Adding `Triangle` does not change it.

## Why type checks are a warning sign

~~~js
// brittle: every new type edits this function
function price(vehicle) {
  if (vehicle.type === "CAR") return 20;
  if (vehicle.type === "BIKE") return 10;
  throw new Error("Unknown vehicle");
}
~~~

Replace the conditional with polymorphic objects or a map of strategies. The conditional might still exist in one factory method or function that creates the right object, but it stops spreading through the domain.

## Parametric and ad-hoc polymorphism

- **Parametric:** one method works for any payload; generics (`<T>` in Java, C#, and TypeScript, or `typing.Generic` in Python) or built-in collection operations.
- **Ad-hoc:** operator overloading or method overloads; support varies by language.
- **Dynamic dispatch:** the runtime selects the method implementation by object type, which is what ordinary calls use in JavaScript, Java, C#, and Python.

## Practical LLD use

- `PaymentMethod.pay(amount)` with `Card`, `Upi`, `Wallet`.
- `PricingStrategy.calculate(ticket)` with `HourlyPricing`, `FlatPricing`.
- `NotificationChannel.send(...)` with `Email`, `Sms`, `Push`.

In each case the rest of the system is closed for modification: new behavior arrives as a new class.
