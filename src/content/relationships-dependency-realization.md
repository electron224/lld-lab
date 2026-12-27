# Dependency and realization

## Dependency (uses temporarily)

`A` depends on `B` when it uses `B` for a moment — as a parameter, local variable, or return value — without storing it as a long-lived field.

~~~js
class Order {
  applyCoupon(coupon) {          // dependency: coupon is passed in
    return coupon.apply(this.total);
  }
}
~~~

In UML this is a dashed arrow from `Order` to `Coupon`, labeled `«use»`. In code, dependencies are the easiest relationship to change, because no lifetime is shared.

## Realization (implements a contract)

Realization means a class fulfills an interface or abstract contract.

~~~js
class PaymentGateway {
  charge(amount) { throw new Error("Not implemented"); }
}

class StripeGateway extends PaymentGateway {
  charge(amount) { return { provider: "stripe", amount }; }
}

class FakeGateway extends PaymentGateway {
  charge(amount) { return { provider: "fake", amount }; }
}
~~~

Realization is written differently by language: Java uses `implements SomeInterface`, C# lists the interface after `:` (for example `class StripeGateway : IPaymentGateway`), Python uses abstract base classes or `typing.Protocol`, and JavaScript often uses a base class, a documented shape, or a TypeScript `interface` that disappears at runtime. In UML the line is dashed with a hollow triangle pointing at the interface.

## Why this distinction matters

It controls **coupling direction**:

- Depending on a concrete `StripeGateway` directly couples order code to Stripe's API.
- Depending on a `PaymentGateway` contract lets you swap providers and test with a fake.

Dependencies should point toward stable abstractions, not volatile details. That is the core idea behind Dependency Inversion.

## Relationship cheat sheet

| Relationship | Lifetime | Typical code |
| --- | --- | --- |
| Association | long-lived reference, independent | field assigned in constructor |
| Aggregation | whole has parts, parts outlive | collection/field passed in |
| Composition | whole owns parts | field created inside whole |
| Dependency | temporary | method parameter or local |
| Realization | is-a contract | `implements` / `:` / subclass of interface |
| Inheritance | is-a class | `extends` / `:` |
