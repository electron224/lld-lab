# Sequence and state diagrams

## Sequence diagrams: runtime behavior

A sequence diagram shows how objects interact over time. It answers: *who calls whom, in what order, and with what data?*

### Notation

- A lifeline is a vertical dashed line for each participant.
- A solid horizontal arrow is a synchronous call.
- A dashed arrow is a return value.
- A filled bar on a lifeline is an activation (the object is busy).
- `alt`/`opt` frames show conditional paths.

### Example: placing an order

~~~text
Client          VendingMachine      Inventory      Payment
  |── select(code) ──>|                 |             |
  |<── price ─────────|                 |             |
  |── insertMoney(n) ─>|                 |             |
  |                   |── reserve(code) ─>|            |
  |                   |<── ok ───────────|             |
  |                   |── charge(n) ──────────────────>|
  |                   |<── success ────────────────────|
  |<── dispense ──────|                 |             |
~~~

Use sequence diagrams to expose responsibilities: if one object sends messages to everyone, it probably violates SRP.

## State machine diagrams: valid transitions

A state diagram describes an object's modes and the events that move it between them. It is especially useful for vending machines, ATMs, elevators, and traffic lights.

~~~text
        selectItem            insertMoney
IDLE ───────────────> SELECTING ────────────> PAID
 ^                       |                     |
 |     cancel            | cancel              | dispense
 +───────────────────────+                     v
                                          DISPENSING
                                               |
                                               +──> IDLE
~~~

Each arrow is labeled with an **event**, optionally with a guard (`[amount >= price]`) and an action (`/ return change`). Every state should define what happens on invalid events: usually reject the event and stay put.

## Which diagram to use

| Question | Diagram |
| --- | --- |
| What classes exist and how do they relate? | Class diagram |
| What happens when this method is called? | Sequence diagram |
| What modes can this object be in? | State machine diagram |
| Who are the actors and what can they do? | Use case diagram |
| What is the branching workflow? | Activity diagram |

> **Interview tip:** You rarely need all five. Class diagram plus a quick sequence or state diagram is enough for most LLD rounds.
