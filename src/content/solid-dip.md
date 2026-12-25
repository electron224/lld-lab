# Dependency Inversion Principle

**High-level modules should not depend on low-level modules. Both should depend on abstractions.** Abstractions should not depend on details; details should depend on abstractions.

## Violation: business logic tied to a detail

~~~js
class OrderService {
  #mysql = new MySqlDatabase();

  placeOrder(order) {
    this.#mysql.save("orders", order);
    new SmtpMailer().send(order.email, "Order placed");
  }
}
~~~

`OrderService` cannot be tested without MySQL or SMTP, and swapping either requires editing business logic.

## Fix: inject abstractions

~~~js
class OrderRepository {
  save(order) { throw new Error("Not implemented"); }
}

class Mailer {
  send(to, subject) { throw new Error("Not implemented"); }
}

class OrderService {
  constructor(repository, mailer) {
    this.repository = repository;
    this.mailer = mailer;
  }

  placeOrder(order) {
    this.repository.save(order);
    this.mailer.send(order.email, "Order placed");
  }
}
~~~

Now `MySqlOrderRepository` and `SmtpMailer` are details that implement the contracts. Tests use in-memory fakes.

## Dependency injection

Dependency injection is the technique of supplying dependencies from outside rather than creating them inside:

- **Constructor injection** (preferred): dependencies are explicit and the object is valid immediately.
- **Method injection:** dependency is used for one call only.
- **Setter injection:** optional, allows partially constructed objects; use sparingly.

~~~js
const service = new OrderService(new InMemoryOrderRepository(), new FakeMailer());
~~~

## DIP vs DI

- DIP is a **design principle**: point dependencies toward abstractions.
- DI is a **mechanism**: pass dependencies in.
- A DI framework is optional. In LLD interviews, constructor injection is usually enough.

## Where to draw the boundary

Invert dependencies at volatile edges: databases, third-party APIs, payment gateways, clocks, file systems. Do not wrap your own stable value objects in interfaces for no reason.
