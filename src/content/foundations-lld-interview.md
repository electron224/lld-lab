# What LLD interviews actually test

Low-Level Design is the bridge between a problem statement and working, maintainable code. Interviewers are not grading whether you memorized a class diagram. They are grading whether you can turn vague requirements into a small object model, then defend the trade-offs in that model.

## The two interview formats

| Format | What you produce | What is evaluated |
| --- | --- | --- |
| OOD interview | Classes, relationships, diagrams, maybe pseudo-code | Entity modeling, responsibilities, SOLID, patterns |
| Machine coding | Runnable code with a small CLI or test suite | Clean design plus correct working behavior under time pressure |

Both formats use the same first half: **clarify, identify entities, define behavior**. Machine coding simply adds implementation and tests.

## What the interviewer looks for

1. **Requirement gathering.** Do you ask about scope before coding? Which features are required now, and which are explicitly out of scope?
2. **Entity discovery.** Can you name the nouns that own state and behavior, without turning every noun into a class?
3. **Responsibility assignment.** Does each class have one clear job? Are invariants protected inside the object that owns them?
4. **Relationships.** Can you say whether `A` owns `B`, uses `B`, or is implemented using `B`?
5. **Extension points.** If a new payment method or vehicle type arrives, how many files change?
6. **Communication.** Can you explain your reasoning in the order you made decisions?

## A high-scoring answer sounds like this

> "A parking lot has levels, and a level has spots. A ticket records entry time, the assigned spot, and the vehicle. Pricing is a separate strategy so weekend or event pricing can be added without changing the lot. I would make spot assignment a strategy too if the lot has compact and large spots. For now, I will keep one lock around assignment and release."

Notice what is present: requirements, entities, ownership, a pattern chosen for a reason, and concurrency addressed without over-engineering.

## What loses points

- Starting with `class ParkingLot` before asking what a vehicle is.
- A `Manager` object that owns every operation and lets other classes live as data bags.
- Adding patterns you cannot justify ("I will use Abstract Factory here").
- Ignoring invalid states: double parking, negative balance, expired ticket.
- Writing code with no way to test it.

## How to practice on this site

1. Read a concept lesson and take its quiz.
2. Open **Pattern Lab** and internalize the problem each pattern solves.
3. Solve the matching problem in **Practice**. Run the tests. Read failures.
4. If you get stuck, reveal one hint at a time, then compare with the reference solution.
5. Re-implement the solution from scratch the next day, without looking.

> **Rule:** You understand LLD when you can explain *why a class exists*, not only what methods it has.
