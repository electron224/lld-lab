# Open/Closed Principle

**Software entities should be open for extension, closed for modification.** You should be able to add new behavior by adding new code, not by editing stable code in many places.

## Violation: growing `if` / `switch`

~~~js
function discountFor(customer, amount) {
  if (customer.type === "REGULAR") return amount * 0.9;
  if (customer.type === "PREMIUM") return amount * 0.8;
  if (customer.type === "STUDENT") return amount * 0.85;
  return amount;
}
~~~

Every new customer type edits this function and risks breaking existing rules.

## Fix: isolate the axis of variation

~~~js
class RegularDiscount {
  apply(amount) { return amount * 0.9; }
}

class PremiumDiscount {
  apply(amount) { return amount * 0.8; }
}

class NoDiscount {
  apply(amount) { return amount; }
}

class Checkout {
  constructor(discount = new NoDiscount()) {
    this.discount = discount;
  }

  total(amount) {
    return this.discount.apply(amount);
  }
}
~~~

`Checkout` stays untouched when `StudentDiscount` is added.

## Don't take it to the extreme

OCP applies at **extension points you can identify**. You cannot predict every change. Do not build a plugin system for a feature that is not requested. The practical rule: when a requirement explicitly says "more types may be added later", isolate that variation. Otherwise keep the simple conditional.

## OCP and patterns

| Variation | Extension mechanism |
| --- | --- |
| Algorithms/pricing/payment | Strategy |
| Object creation families | Factory Method / Abstract Factory |
| Adding behavior without editing class | Decorator |
| Event subscribers | Observer |
| New state-specific behavior | State |

OCP is achieved by **polymorphism and composition**, not by configuration flags.
