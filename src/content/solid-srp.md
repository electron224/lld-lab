# Single Responsibility Principle

**Every class should have one reason to change.** A reason to change corresponds to a single actor or concern, not a single method.

## Smell: the invoice that does everything

~~~js
class Invoice {
  constructor(items) { this.items = items; }

  total() { /* sum prices */ }
  printInvoice() { /* format text */ }
  saveToDatabase() { /* SQL or file */ }
  sendByEmail() { /* SMTP */ }
}
~~~

Four reasons to change: pricing rules, presentation format, storage schema, and email provider. Editing email code risks breaking invoice totals.

## Better: split by responsibility

~~~js
class Invoice {
  constructor(items) { this.items = items; }
  total() { return this.items.reduce((sum, i) => sum + i.price, 0); }
}

class InvoicePrinter {
  print(invoice) { /* format */ }
}

class InvoiceRepository {
  save(invoice) { /* persist */ }
}

class EmailService {
  send(to, subject, body) { /* deliver */ }
}
~~~

Each class has one reason to change. `Invoice` stays pure domain logic and is trivial to test.

## How to apply it without over-splitting

- Group by **reason to change**, not by file count.
- "Validate an order, apply discount, calculate tax, save" can be separated when policies are independent.
- Two methods that always change together belong together.
- A `User` and `UserValidator` may be cohesive enough in one class for a small interview problem; do not split mechanically if validation is short and stable.

## Interview framing

> "I am keeping pricing in `Ticket` or a `PricingStrategy` because price rules change independently from spot allocation. I split notification out because the notification provider is an external integration that should not be coupled to the booking flow."

That sentence demonstrates SRP better than reciting the definition.
