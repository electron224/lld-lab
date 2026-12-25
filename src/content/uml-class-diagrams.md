# Class diagrams

A class diagram shows the **static structure**: classes, their members, and relationships. In interviews it is a thinking tool, not a work of art. Draw enough to explain ownership and extension points.

## Anatomy of a class box

~~~text
+-----------------------------+
|       ParkingLot            |
+-----------------------------+
| - levels: ParkingLevel[]    |
| - activeTickets: Map        |
+-----------------------------+
| + park(vehicle): Ticket     |
| + exit(ticket): Receipt     |
+-----------------------------+
~~~

Visibility markers:

- `+` public
- `-` private
- `#` protected
- `~` package/internal

Format each member as `visibility name: Type`. Methods show parameters and return type.

## Relationship arrows

| Relationship | Notation | Meaning |
| --- | --- | --- |
| Association | solid line | knows about / communicates |
| Aggregation | solid line + hollow diamond at whole | weak has-a; parts outlive whole |
| Composition | solid line + filled diamond at whole | strong has-a; whole owns parts |
| Inheritance | solid line + hollow triangle at parent | is-a class |
| Realization | dashed line + hollow triangle at interface | implements contract |
| Dependency | dashed arrow | uses temporarily |

Multiplicity goes near the target: `1`, `0..1`, `*`, `1..*`.

## Example: parking lot structure

~~~text
ParkingLot 1 ─────── * ParkingLevel
ParkingLevel 1 ───── * ParkingSpot
ParkingSpot 0..1 ─── 0..1 Vehicle
ParkingLot 1 ─────── * Ticket
Ticket ───────────── PricingStrategy
~~~

Read it aloud: "A parking lot has many levels; a level has many spots; a spot may hold zero or one vehicle; the lot issues tickets; each ticket uses a pricing strategy."

## Steps to draw one in an interview

1. Place the core domain entity in the center (`ParkingLot`, `Game`, `VendingMachine`).
2. Add entities it owns directly.
3. Add strategies or interfaces it depends on.
4. Label key fields and public methods only — not every getter.
5. Say the ownership relationships out loud as you draw.

## Common mistakes

- Drawing a box for every class but no relationships.
- Putting every method on a `Manager` and making domain objects empty data holders.
- Mixing aggregation and composition inconsistently with how objects are constructed.
- Forgetting multiplicities and the direction of ownership.
