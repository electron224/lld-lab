# OOD and machine coding playbook

## The 45-minute machine coding loop

1. **Clarify (5 min).** Confirm core features, constraints, and what is out of scope.
2. **Model (5 min).** List classes, responsibilities, and invariants. Draw a quick class diagram.
3. **API (5 min).** Write public method signatures and a demo scenario. This is your test plan.
4. **Implement (20 min).** Build the domain first; keep I/O separate. Run the demo frequently.
5. **Harden (7 min).** Add invalid input, boundary cases, and concurrency guards.
6. **Explain (3 min).** Walk through design decisions, trade-offs, and what you would do with more time.

## Machine coding quality bar

- **Correct behavior first.** A simple correct design beats a clever broken one.
- **Domain logic separate from I/O.** `ParkingLot` should not print directly; a CLI or test harness prints.
- **Small, readable methods.** One level of abstraction per method.
- **Explicit errors.** Throw meaningful errors (`InvalidMoveException`, not a vague or missing error).
- **Tests as you go.** Write assertions for happy paths and failure paths.

## A practical checklist before you say "done"

- [ ] Requirements mapped to classes
- [ ] Every class has a clear responsibility
- [ ] Invalid operations rejected with messages
- [ ] Ownership/lifecycle consistent
- [ ] Extension point for the most likely change
- [ ] No duplicated pricing/validation rules
- [ ] Demo or tests cover main flow plus edge cases

## How to present trade-offs

Instead of "I used Strategy because it is a pattern", say:

> "Pricing rules are the most likely thing to change after launch, so I isolated them behind a strategy interface. The cost is one extra object per pricing rule; the benefit is that new rules do not modify the lot."

For every design choice, be ready with: what it buys, what it costs, and when you would choose differently.
