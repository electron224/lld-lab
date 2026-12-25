# Association, aggregation, and composition

These three words describe **how strongly two classes are connected**. In interviews, clear ownership language matters more than UML arrow trivia.

## Association

An association is a general "knows about" link. Objects communicate, but neither owns the other.

~~~js
class Driver {
  constructor(name) { this.name = name; }
}

class Car {
  constructor(owner) { this.owner = owner; } // association: owner exists independently
}
~~~

Multiplicity answers "how many": one driver may own many cars; a car has one registered owner.

## Aggregation (weak has-a)

Aggregation means a whole contains parts, but the parts can exist without the whole. Their lifecycle is independent.

~~~js
class Team {
  constructor(members) {
    this.members = members; // members exist before and after the team
  }
}

class Developer {
  constructor(name) { this.name = name; }
}

const dev = new Developer("Asha");
const team = new Team([dev]);
~~~

Destroy the team; `dev` still exists. In code, this usually appears as objects passed into the constructor and stored by reference.

## Composition (strong has-a)

Composition means the whole owns the parts. Parts are created with the whole and die with it.

~~~js
class Engine {
  start() { return "vroom"; }
}

class Car {
  #engine = new Engine(); // Car creates and owns its engine

  start() { return this.#engine.start(); }
}
~~~

No external code holds the engine, so nobody can share or outlive it. Composition also makes replacement easy if the engine is injected through the constructor.

## Quick decision guide

| Question | Relationship |
| --- | --- |
| Does `A` merely use `B` as a method argument? | Dependency |
| Does `A` hold a reference to `B`, but `B` exists independently? | Aggregation |
| Does `A` create and exclusively own `B`'s lifecycle? | Composition |
| Is there just a long-lived reference between peers? | Association |

> **Interview tip:** Say "the parking lot composes levels; levels aggregate spots because spots are configured with the lot" — but only if that matches your model. Ownership statements must be consistent with construction and deletion.
