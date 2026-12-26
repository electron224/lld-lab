# Law of Demeter and separation of concerns

## Law of Demeter (principle of least knowledge)

An object should talk only to its direct collaborators. Avoid reaching through objects to manipulate their internals.

~~~js
// reaches through: Order -> Customer -> Address -> city
const city = order.getCustomer().getAddress().getCity();
~~~

If `Address` changes how it exposes the city, `Order` callers break too. The chain also reveals too much structure.

Better:

~~~js
const city = order.getShippingCity();
// Order delegates internally, or callers receive an Address object explicitly
~~~

### What "talking to a collaborator" means

Allowed: calling methods on `this`, fields owned by `this`, parameters, objects you created, and direct global objects you own.

Discouraged: `a.getB().getC().doSomething()`.

### Nuance

Demeter is a heuristic, not a ban on chaining. Chaining a collection transformation, such as filtering and mapping into a new collection, is fine because it returns a new collection, not hidden internals. The problem is coupling to the *shape* of a distant object.

## Separation of concerns

Divide a system so each part addresses one distinct concern: persistence, pricing, notification, presentation.

Bad: one `OrderService` validates input, calculates tax, writes to a database, sends email, and formats a receipt.

Better boundaries:

- `Order` — order state and invariants.
- `PricingStrategy` — price calculation.
- `OrderRepository` — storage.
- `NotificationService` — alerts.
- `OrderController` — HTTP/CLI translation and orchestration.

Separation does not mean one class per file for its own sake. It means concerns that change for different reasons do not live in the same place.

## How they combine

- Law of Demeter keeps objects from knowing too much about each other's internals.
- Separation of concerns keeps modules from knowing too much about each other's jobs.

Together they produce code where each class can be tested in isolation and replaced without editing the whole system.
