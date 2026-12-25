# DRY, KISS, and YAGNI

Three principles keep designs small enough to change. They pull against over-engineering and against copy-paste sprawl.

## DRY — Don't Repeat Yourself

Every piece of knowledge should have one authoritative representation. DRY is about duplicated **rules**, not duplicated characters.

~~~js
// duplication of pricing knowledge
const weekdayPrice = hours * 20;
const weekendPrice = Math.max(1, hours) * 20;
~~~

If the base rate changes, both lines must change. Extract the rule:

~~~js
const BASE_RATE = 20;
function calculatePrice(hours) {
  return Math.max(1, hours) * BASE_RATE;
}
~~~

Caution: do not merge code that only looks similar today. Two unrelated flows with the same shape will evolve apart; premature deduplication creates a shared dependency that is hard to break.

## KISS — Keep It Simple

Choose the simplest design that satisfies current requirements and is easy to replace.

- Plain classes and composition before frameworks.
- Linear search before a cache, unless the problem demands scale.
- A map before a class hierarchy.

In an interview, simple code that works and can be explained beats a clever abstraction you cannot debug under pressure.

## YAGNI — You Aren't Gonna Need It

Do not build features or extension points for imagined future requirements.

- If only hourly pricing is requested, do not build a pricing rule engine with plugin discovery.
- If the lot has one floor, do not build a `LevelManager` with distributed locks.
- But do keep clear seams: a `PricingStrategy` object is cheap and justified if the prompt says pricing may vary.

## The balance

| Force | Correction |
| --- | --- |
| Copy-paste everywhere | DRY the rule |
| Clever layers and factories for everything | KISS, YAGNI |
| One mega-function | Separate concerns, extract cohesive classes |

Ask: "What is the simplest design that satisfies the requirements I have confirmed, and where is the one likely change I should isolate?" That is the sweet spot.
