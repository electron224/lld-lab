# Abstraction and interfaces

**Abstraction** is choosing what a caller needs to know and hiding the rest. An **interface** is the contract that captures that knowledge.

## Abstracting a notification channel

~~~js
class EmailChannel {
  send(recipient, message) {
    return `EMAIL to ${recipient}: ${message}`;
  }
}

class SmsChannel {
  send(recipient, message) {
    return `SMS to ${recipient}: ${message}`;
  }
}

class NotificationService {
  constructor(channel) {
    this.channel = channel;
  }

  notify(user, message) {
    return this.channel.send(user, message);
  }
}
~~~

`NotificationService` depends on the method `send(recipient, message)`, not on email details. In languages with structural typing, such as JavaScript and Python, any object with a compatible `send` method satisfies the contract; Python can also declare an explicit `typing.Protocol`. In languages with nominal interfaces, such as Java and C#, declare the contract explicitly:

~~~java
interface NotificationChannel {
    void send(String recipient, String message);
}
~~~

## Interface vs abstract class

| | Interface | Abstract class |
| --- | --- | --- |
| Purpose | Capability contract | Shared partial implementation |
| State | Usually none | Can hold fields |
| Inheritance | A class can implement many | Single inheritance |
| Use when | Unrelated types share behavior | Subclasses share core logic |

Interfaces with default methods cover many cases that once needed abstract classes. In languages without explicit interfaces, use a base class or document the expected method shape.

## Programming to an interface

Bad:

~~~js
class Checkout {
  payWithPaypal(amount) {
    new PaypalGateway().charge(amount);
  }
}
~~~

Good:

~~~js
class Checkout {
  constructor(paymentGateway) {
    this.paymentGateway = paymentGateway;
  }

  pay(amount) {
    return this.paymentGateway.charge(amount);
  }
}
~~~

Now tests can use a fake gateway, and adding a new provider does not edit `Checkout`.

## Choosing the abstraction boundary

Abstract where change is likely or where tests need a seam:

- Payment providers, notification channels, storage
- Pricing rules and scheduling algorithms
- External services

Do **not** create an interface for every class. An interface with one implementation and no testing seam adds indirection without value.
