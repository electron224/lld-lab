import type { Lesson, Module, QuizQuestion } from "../types";

import lldInterview from "../content/foundations-lld-interview.md?raw";
import designProcess from "../content/foundations-design-process.md?raw";

import classesObjects from "../content/oop-classes-objects.md?raw";
import encapsulation from "../content/oop-encapsulation.md?raw";
import abstractionInterfaces from "../content/oop-abstraction-interfaces.md?raw";
import inheritance from "../content/oop-inheritance.md?raw";
import polymorphism from "../content/oop-polymorphism.md?raw";

import assocAggComp from "../content/relationships-association-aggregation-composition.md?raw";
import depRealization from "../content/relationships-dependency-realization.md?raw";

import dryKissYagni from "../content/principles-dry-kiss-yagni.md?raw";
import demeterSoc from "../content/principles-demeter-soc.md?raw";
import couplingCohesion from "../content/principles-coupling-cohesion-composition.md?raw";

import srp from "../content/solid-srp.md?raw";
import ocp from "../content/solid-ocp.md?raw";
import lsp from "../content/solid-lsp.md?raw";
import isp from "../content/solid-isp.md?raw";
import dip from "../content/solid-dip.md?raw";

import classDiagrams from "../content/uml-class-diagrams.md?raw";
import sequenceState from "../content/uml-sequence-state-diagrams.md?raw";

import introPatterns from "../content/patterns-intro-patterns.md?raw";
import creationalPatterns from "../content/patterns-creational-patterns.md?raw";
import structuralPatterns from "../content/patterns-structural-patterns.md?raw";
import behavioralPatterns from "../content/patterns-behavioral-patterns.md?raw";

import machineCoding from "../content/playbook-machine-coding.md?raw";
import concurrency from "../content/playbook-concurrency-clean-code.md?raw";

import introConcurrency from "../content/concurrency-introduction.md?raw";

function lesson(
  id: string,
  moduleId: string,
  title: string,
  summary: string,
  minutes: number,
  difficulty: Lesson["difficulty"],
  priority: Lesson["priority"],
  content: string,
  takeaways: string[]
): Lesson {
  return { id, moduleId, title, summary, minutes, difficulty, priority, content, takeaways };
}

export const lessons: Lesson[] = [
  lesson("lld-interview", "foundations", "What LLD interviews test", "The two interview formats, the rubric, and how to practice deliberately.", 5, "Beginner", "High", lldInterview, [
    "Clarify requirements before naming classes.",
    "Interviewers score reasoning and trade-offs, not memorized diagrams.",
    "Patterns are justified by axes of change.",
  ]),
  lesson("design-process", "foundations", "A repeatable design process", "A six-step loop from vague prompt to tested implementation.", 6, "Beginner", "High", designProcess, [
    "Requirements map to entities and methods.",
    "Ownership decides composition vs aggregation.",
    "Write invariants before implementation.",
  ]),
  lesson("classes-objects", "oop", "Classes, objects, and enums", "State, behavior, identity, and closed value sets.", 4, "Beginner", "High", classesObjects, [
    "A class bundles state with the rules guarding it.",
    "Use enums for closed sets of values.",
    "Entities compare by identity; value objects compare by value.",
  ]),
  lesson("encapsulation", "oop", "Encapsulation", "Protect invariants with controlled mutations and tell-don't-ask.", 4, "Beginner", "High", encapsulation, [
    "Encapsulation exists to protect invariants.",
    "Return defensive copies of internal collections.",
    "Tell objects what to do instead of pulling their data out.",
  ]),
  lesson("abstraction-interfaces", "oop", "Abstraction and interfaces", "Choose the contract callers see and hide the rest.", 5, "Beginner", "High", abstractionInterfaces, [
    "Abstract at volatile edges, not for every class.",
    "Program to a contract so dependencies can be swapped in tests.",
    "Interfaces define capability; abstract classes share partial implementation.",
  ]),
  lesson("inheritance", "oop", "Inheritance", "When is-a is safe, and when composition is better.", 4, "Beginner", "High", inheritance, [
    "Use inheritance only for stable, substitutable is-a hierarchies.",
    "Inheritance couples children to parent implementation.",
    "Prefer composition for independently varying behavior.",
  ]),
  lesson("polymorphism", "oop", "Polymorphism", "One call site, many implementations; replacing type switches.", 5, "Beginner", "High", polymorphism, [
    "Polymorphism removes type conditionals from domain logic.",
    "New behavior arrives as a new class, not a new branch.",
    "Keep unavoidable branching inside a factory.",
  ]),
  lesson("association-aggregation-composition", "relationships", "Association, aggregation, composition", "Ownership strength and object lifecycles.", 5, "Beginner", "Medium", assocAggComp, [
    "Aggregation: parts outlive the whole.",
    "Composition: whole creates and owns parts.",
    "Ownership claims must match construction and deletion.",
  ]),
  lesson("dependency-realization", "relationships", "Dependency and realization", "Temporary use vs fulfilling a contract.", 4, "Intermediate", "Medium", depRealization, [
    "Dependencies are typically method parameters or locals.",
    "Realization means implementing a contract.",
    "Point dependencies toward stable abstractions.",
  ]),
  lesson("dry-kiss-yagni", "principles", "DRY, KISS, and YAGNI", "Three forces that keep designs small and changeable.", 4, "Beginner", "High", dryKissYagni, [
    "DRY applies to duplicated knowledge, not similar-looking code.",
    "KISS: choose the simplest design that meets confirmed requirements.",
    "YAGNI: do not build for imagined futures.",
  ]),
  lesson("demeter-soc", "principles", "Law of Demeter and separation of concerns", "Talk to direct collaborators; give each module one job.", 4, "Intermediate", "Medium", demeterSoc, [
    "Avoid reaching through chains of getters.",
    "Separate pricing, persistence, notification, and orchestration.",
    "Different reasons to change belong in different places.",
  ]),
  lesson("coupling-cohesion-composition", "principles", "Coupling, cohesion, composition", "Measure design quality and avoid inheritance explosions.", 4, "Intermediate", "High", couplingCohesion, [
    "High cohesion inside classes, low coupling between classes.",
    "Replace flag parameters with explicit methods or policies.",
    "Use composition when features vary independently.",
  ]),
  lesson("srp", "solid", "Single Responsibility Principle", "One class, one reason to change.", 4, "Intermediate", "High", srp, [
    "Responsibility means a reason to change, not one method.",
    "Split external integrations from domain logic.",
    "Do not split methods that always change together.",
  ]),
  lesson("ocp", "solid", "Open/Closed Principle", "Extend behavior without editing stable code.", 4, "Intermediate", "High", ocp, [
    "Isolate axes of change behind polymorphism.",
    "Apply OCP at extension points you can justify.",
    "Patterns like Strategy and Decorator enable OCP.",
  ]),
  lesson("lsp", "solid", "Liskov Substitution Principle", "Subtypes must honor the base class contract.", 4, "Intermediate", "High", lsp, [
    "Subclasses must not strengthen preconditions or weaken postconditions.",
    "Throwing unsupported errors in overrides signals a broken hierarchy.",
    "Prefer sibling types plus composition when is-a is false behaviorally.",
  ]),
  lesson("isp", "solid", "Interface Segregation Principle", "Small role interfaces beat one fat contract.", 4, "Intermediate", "Medium", isp, [
    "Clients should not depend on methods they do not use.",
    "Unsupported-operation overrides signal a fat interface.",
    "Split by client roles, not mechanically per method.",
  ]),
  lesson("dip", "solid", "Dependency Inversion Principle", "High-level policy depends on abstractions, not details.", 5, "Intermediate", "High", dip, [
    "Inject volatile dependencies such as databases and mailers.",
    "DIP is the principle; dependency injection is the mechanism.",
    "Invert at volatile edges, not inside stable value objects.",
  ]),
  lesson("class-diagrams", "uml", "Class diagrams", "Boxes, visibility, multiplicity, and relationship arrows.", 5, "Beginner", "High", classDiagrams, [
    "Class boxes show only fields and methods that matter.",
    "Filled diamond = composition; hollow diamond = aggregation.",
    "Label multiplicities and state ownership out loud.",
  ]),
  lesson("sequence-state-diagrams", "uml", "Sequence and state diagrams", "Model runtime call flow and valid mode transitions.", 4, "Intermediate", "Medium", sequenceState, [
    "Sequence diagrams expose who calls whom and when.",
    "State diagrams map events to valid transitions.",
    "One class diagram plus one behavioral diagram covers most rounds.",
  ]),
  lesson("intro-patterns", "patterns", "Intro to design patterns", "Three categories and a pain-first way to choose a pattern.", 5, "Beginner", "High", introPatterns, [
    "Choose a pattern from the design pain, not by name.",
    "Patterns add indirection; justify them with a real axis of change.",
    "Singleton is often replaced by constructor-injected shared instances.",
  ]),
  lesson("creational-patterns", "patterns", "Creational patterns", "Factory Method, Abstract Factory, Builder, Prototype, Singleton.", 6, "Beginner", "High", creationalPatterns, [
    "Centralize conditional creation in factories.",
    "Use Builder for many optional properties and build-time validation.",
    "Singleton introduces global state; use deliberately.",
  ]),
  lesson("structural-patterns", "patterns", "Structural patterns", "Adapter, Decorator, Facade, Composite, Proxy, Bridge, Flyweight.", 6, "Intermediate", "High", structuralPatterns, [
    "Adapter translates an incompatible interface.",
    "Decorator adds behavior by wrapping the same interface.",
    "Composite makes leaves and groups uniform.",
  ]),
  lesson("behavioral-patterns", "patterns", "Behavioral patterns", "Strategy, Observer, Command, State, Template Method, Chain, and more.", 7, "Intermediate", "High", behavioralPatterns, [
    "Strategy swaps algorithms; State swaps behavior by mode.",
    "Observer decouples publishers from many subscribers.",
    "Command makes operations first-class for undo and queues.",
  ]),
  lesson("machine-coding", "playbook", "Machine coding playbook", "A timeboxed loop from clarification to tested, explainable code.", 5, "Beginner", "High", machineCoding, [
    "Timebox clarification and modeling before coding.",
    "Keep domain logic free of I/O.",
    "Present each design choice as benefit, cost, and alternative.",
  ]),
  lesson("concurrency-clean-code", "playbook", "Concurrency and clean code", "Protect shared invariants and keep implementation readable.", 5, "Intermediate", "High", concurrency, [
    "Check-then-act must happen in one critical section.",
    "Name shared state and the invariant it protects.",
    "Guard clauses and intention-revealing names keep code readable.",
  ]),
  lesson("introduction-to-concurrency", "concurrency", "Introduction to concurrency", "Why systems overlap tasks, what can go wrong, and where concurrency appears.", 7, "Intermediate", "High", introConcurrency, [
    "Concurrency manages overlapping tasks; parallelism runs tasks simultaneously.",
    "Nondeterminism turns check-then-act and read-modify-write into race conditions.",
    "Name shared state and its invariant, then guard the smallest critical section.",
  ]),
];

export const modules: Module[] = [
  {
    id: "foundations",
    index: "01",
    title: "LLD Foundations",
    short: "Foundations",
    description: "What interviewers evaluate and a repeatable six-step process.",
    lessons: lessons.filter((l) => l.moduleId === "foundations"),
    quiz: [
      { id: "f1", question: "What should you do first when an LLD prompt is given?", options: ["Write the main class", "Clarify functional and non-functional requirements", "Pick three design patterns", "Draw a sequence diagram"], answer: 1, explanation: "Requirements drive scope, entities, and trade-offs. Clarify before modeling." },
      { id: "f2", question: "Which best describes a machine coding round?", options: ["Only UML diagrams", "Runnable code with a small demo or tests", "A multiple-choice quiz", "Whiteboard-only discussion"], answer: 1, explanation: "Machine coding evaluates working code plus design quality under time pressure." },
      { id: "f3", question: "When should you introduce a design pattern?", options: ["In every problem", "Only when a confirmed requirement creates a known axis of change", "Before clarifying requirements", "Only for inheritance"], answer: 1, explanation: "Patterns are justified by design pain such as interchangeable algorithms or multiple subscribers." },
      { id: "f4", question: "Which statement is the best LLD answer style?", options: ["List every pattern you know", "Explain entities, ownership, and trade-offs in decision order", "Start with the database schema", "Avoid mentioning invalid cases"], answer: 1, explanation: "Interviewers evaluate reasoning: requirements, entities, responsibilities, extension points, and edge cases." },
    ],
  },
  {
    id: "oop",
    index: "02",
    title: "OOP Fundamentals",
    short: "OOP",
    description: "Classes, encapsulation, abstraction, inheritance, and polymorphism.",
    lessons: lessons.filter((l) => l.moduleId === "oop"),
    quiz: [
      { id: "o1", question: "Which concept hides internal state behind methods that protect invariants?", options: ["Inheritance", "Encapsulation", "Polymorphism", "Association"], answer: 1, explanation: "Encapsulation guards state with a controlled API so invariants hold." },
      { id: "o2", question: "An invariant is best defined as:", options: ["A unit test", "A condition that must always hold for an object", "A private field", "A factory method"], answer: 1, explanation: "Invariants are always-true rules like 'balance never negative'." },
      { id: "o3", question: "When is inheritance a poor choice?", options: ["When the subtype is a true behavioral replacement for the parent", "When subclasses multiply for independently varying features", "When sharing stable core logic", "When modeling a fixed vehicle hierarchy"], answer: 1, explanation: "Independent feature dimensions call for composition; inheritance would create a subclass explosion." },
      { id: "o4", question: "What does programming to an interface enable?", options: ["Generating more classes", "Swapping implementations and testing with fakes", "Avoiding method calls", "Removing all conditionals from factories"], answer: 1, explanation: "Callers depend on the contract, so concrete providers can change independently." },
      { id: "o5", question: "Which is a value object?", options: ["A Ticket whose status changes over time", "A Money(100, 'USD') compared by fields", "A singleton logger", "A ParkingLot with many spots"], answer: 1, explanation: "Value objects are defined by their fields; entities are defined by identity." },
    ],
  },
  {
    id: "relationships",
    index: "03",
    title: "Class Relationships",
    short: "Relationships",
    description: "Decision rules for association, aggregation, composition, dependency, and realization.",
    lessons: lessons.filter((l) => l.moduleId === "relationships"),
    quiz: [
      { id: "r1", question: "A Team holds Developer objects that were created before the Team and can outlive it. This is:", options: ["Composition", "Aggregation", "Dependency", "Realization"], answer: 1, explanation: "Weak has-a with independent lifetimes is aggregation." },
      { id: "r2", question: "A Car creates its own Engine internally and no one else holds the Engine. This is:", options: ["Composition", "Aggregation", "Association", "Dependency"], answer: 0, explanation: "The whole creates and exclusively owns the part's lifecycle." },
      { id: "r3", question: "Order.applyCoupon(coupon) only uses coupon during the call. This is:", options: ["Composition", "Aggregation", "Dependency", "Inheritance"], answer: 2, explanation: "A temporary use via method parameter is a dependency." },
      { id: "r4", question: "In UML, a class fulfilling an interface is called:", options: ["Association", "Realization", "Aggregation", "Composition"], answer: 1, explanation: "Realization is drawn as a dashed line with a hollow triangle pointing at the interface." },
    ],
  },
  {
    id: "principles",
    index: "04",
    title: "Design Principles",
    short: "Principles",
    description: "DRY, KISS, YAGNI, Law of Demeter, separation of concerns, coupling, and cohesion.",
    lessons: lessons.filter((l) => l.moduleId === "principles"),
    quiz: [
      { id: "p1", question: "DRY is about eliminating duplication of:", options: ["Every repeated line of code", "Knowledge and rules", "Class names", "Loops"], answer: 1, explanation: "Duplicate rules are the real risk. Similar-looking unrelated code may legitimately stay separate." },
      { id: "p2", question: "A caller does order.getCustomer().getAddress().getCity(). Which principle is most directly violated?", options: ["KISS", "Law of Demeter", "Open/Closed", "Interface Segregation"], answer: 1, explanation: "Reaching through several collaborators increases coupling to distant structure." },
      { id: "p3", question: "Which design has high cohesion?", options: ["A ParkingManager that prices, persists, and prints", "A ParkingSpot that only guards its own occupancy", "A utility class with random helpers", "A global state object"], answer: 1, explanation: "All members of ParkingSpot serve one purpose: managing spot occupancy." },
      { id: "p4", question: "Which is a sign of low coupling?", options: ["One object mutating another's fields directly", "Passing a boolean flag that controls internal behavior", "Dependencies passed as small interfaces or parameters", "Sharing global mutable state"], answer: 2, explanation: "Message/data coupling through small public contracts keeps modules independent." },
      { id: "p5", question: "Composition is preferred over inheritance when:", options: ["There is a stable, true is-a hierarchy", "Behavior varies along independent dimensions", "A subclass needs protected parent state", "The base class has abstract methods"], answer: 1, explanation: "Composition lets independent features combine without subclass multiplication." },
    ],
  },
  {
    id: "solid",
    index: "05",
    title: "SOLID Principles",
    short: "SOLID",
    description: "Five principles for maintainable, substitutable, decoupled object designs.",
    lessons: lessons.filter((l) => l.moduleId === "solid"),
    quiz: [
      { id: "s1", question: "SRP defines responsibility as:", options: ["One public method per class", "One reason to change", "One file per class", "One interface per class"], answer: 1, explanation: "Each class should serve one actor or concern, so changes for different reasons do not collide." },
      { id: "s2", question: "Which change best satisfies the Open/Closed Principle?", options: ["Adding a new customer type to an if/else in one function", "Creating a new discount class implementing the discount contract", "Copying the Checkout class for each customer type", "Adding a boolean parameter"], answer: 1, explanation: "New behavior arrives as new code implementing an existing abstraction, leaving Checkout unchanged." },
      { id: "s3", question: "Why does Square extends Rectangle with setters violate LSP?", options: ["Square has too few methods", "Setting width unexpectedly changes height, breaking Rectangle's contract", "Squares have no area", "Rectangle is abstract"], answer: 1, explanation: "Callers of Rectangle assume width and height vary independently; Square changes that behavior." },
      { id: "s4", question: "A SimplePrinter must implement scan() and fax() by throwing errors. Which principle is violated?", options: ["Liskov Substitution", "Interface Segregation", "Dependency Inversion", "Open/Closed"], answer: 1, explanation: "The fat Machine interface forces clients to depend on methods they cannot use." },
      { id: "s5", question: "Dependency Inversion recommends that OrderService depend on:", options: ["A concrete MySqlDatabase class", "A repository abstraction injected into it", "A global singleton connection", "Raw SQL strings"], answer: 1, explanation: "High-level policy depends on an abstraction; the database detail implements it." },
    ],
  },
  {
    id: "uml",
    index: "06",
    title: "UML Essentials",
    short: "UML",
    description: "Class, sequence, and state diagrams for communicating designs.",
    lessons: lessons.filter((l) => l.moduleId === "uml"),
    quiz: [
      { id: "u1", question: "In UML, a filled diamond on a line indicates:", options: ["Aggregation", "Composition", "Dependency", "Realization"], answer: 1, explanation: "Filled diamond = composition (whole owns parts); hollow diamond = aggregation." },
      { id: "u2", question: "Which diagram shows runtime calls in chronological order?", options: ["Class diagram", "Sequence diagram", "State machine diagram", "Use case diagram"], answer: 1, explanation: "Sequence diagrams show lifelines and messages ordered over time." },
      { id: "u3", question: "A state diagram arrow is best labeled with:", options: ["A class name", "An event (optionally a guard and action)", "A multiplicity", "A database table"], answer: 1, explanation: "Transitions are triggered by events; guards restrict when the transition is allowed." },
      { id: "u4", question: "What does multiplicity 0..1 mean on ParkingSpot to Vehicle?", options: ["A spot must hold two vehicles", "A spot holds zero or one vehicle", "A vehicle needs many spots", "Spots and vehicles share one instance"], answer: 1, explanation: "Zero or one vehicle can be in a spot at a time." },
    ],
  },
  {
    id: "patterns",
    index: "07",
    title: "Design Patterns",
    short: "Patterns",
    description: "Creational, structural, and behavioral patterns grouped by the pain they solve.",
    lessons: lessons.filter((l) => l.moduleId === "patterns"),
    quiz: [
      { id: "d1", question: "Which pattern ensures a class has only one instance and a global access point?", options: ["Builder", "Singleton", "Adapter", "Observer"], answer: 1, explanation: "Singleton controls instantiation and exposes one shared instance." },
      { id: "d2", question: "A pricing rule changes occasionally and more rules will be added. Which pattern fits best?", options: ["Strategy", "Decorator", "Command", "Flyweight"], answer: 0, explanation: "Strategy encapsulates interchangeable algorithms behind one contract." },
      { id: "d3", question: "Which pattern lets many subscribers react when an event is published?", options: ["Observer", "Proxy", "Builder", "Template Method"], answer: 0, explanation: "Observer defines a one-to-many subscription mechanism." },
      { id: "d4", question: "You need to add milk, sugar, and syrup to a coffee in any combination without subclass explosion. Use:", options: ["Decorator", "Facade", "Abstract Factory", "Visitor"], answer: 0, explanation: "Decorators wrap the same interface and add cost/description dynamically." },
      { id: "d5", question: "A vending machine has Idle, Selecting, Paid, and Dispensing modes with different allowed actions. Which pattern models this?", options: ["State", "Proxy", "Prototype", "Composite"], answer: 0, explanation: "State moves behavior into state objects and transitions explicitly between them." },
      { id: "d6", question: "What is a major downside of Singleton?", options: ["It prevents inheritance", "It introduces global state and hidden dependencies", "It cannot be implemented in JavaScript", "It always creates many instances"], answer: 1, explanation: "Singleton hides collaborators, complicates testing, and creates shared mutable state." },
    ],
  },
  {
    id: "playbook",
    index: "08",
    title: "Interview Playbook",
    short: "Playbook",
    description: "Timeboxed execution, machine coding habits, concurrency, and clean code.",
    lessons: lessons.filter((l) => l.moduleId === "playbook"),
    quiz: [
      { id: "b1", question: "In a 45-minute machine coding round, what comes right after clarifying requirements?", options: ["Optimize for distributed scale", "Model entities and invariants", "Write the CLI parser", "Add every possible pattern"], answer: 1, explanation: "Model the domain and API before implementation so the code has a clear shape." },
      { id: "b2", question: "What is the check-then-act race?", options: ["Two threads reading the same constant", "Deciding a resource is free, then another thread takes it before you do", "Using immutable objects", "Calling a getter twice"], answer: 1, explanation: "The check and the act must be in one atomic critical section or another actor can interleave." },
      { id: "b3", question: "Two threads acquire locks A then B, and B then A. The risk is:", options: ["Lost update only", "Deadlock", "Starvation only", "No issue"], answer: 1, explanation: "Circular wait produces deadlock. Acquire locks in a consistent global order." },
      { id: "b4", question: "Which method name best reveals intent?", options: ["handle()", "process()", "findAvailableSpot(vehicleType)", "doStuff()"], answer: 2, explanation: "Intention-revealing names tell the reader what the method guarantees." },
      { id: "b5", question: "Which is a good way to address concurrency in an LLD answer?", options: ["Ignore it unless asked", "Name shared state and invariant, then protect check-then-act atomically", "Lock every getter globally", "Use a distributed lock for a single-process app"], answer: 1, explanation: "Identify shared mutable state and protect the smallest correct critical section; mention scaling trade-offs." },
    ],
  },
  {
    id: "concurrency",
    index: "09",
    title: "Concurrency Essentials",
    short: "Concurrency",
    description: "Concurrency versus parallelism, common hazards, and where concurrent execution appears.",
    lessons: lessons.filter((l) => l.moduleId === "concurrency"),
    quiz: [
      { id: "c1", question: "What distinguishes concurrency from parallelism?", options: ["Concurrency uses multiple machines; parallelism uses one machine", "Concurrency manages overlapping tasks; parallelism runs tasks at the same instant", "Concurrency applies only to I/O; parallelism applies only to CPU work", "They are identical terms"], answer: 1, explanation: "Concurrency is about interleaving progress on multiple tasks. Parallelism is about simultaneous execution on multiple cores." },
      { id: "c2", question: "Two tasks read the same counter value, both add 1, and both write back. What is the result?", options: ["A deadlock", "A lost update caused by a race condition", "A guaranteed increment by 2", "A livelock"], answer: 1, explanation: "The second write overwrites the first, so the final value can be 1 instead of 2." },
      { id: "c3", question: "A deadlock occurs when:", options: ["Tasks run in a random order but finish", "Tasks wait for each other while holding resources, so none can proceed", "A task starves because other tasks keep winning", "The scheduler uses a single CPU core"], answer: 1, explanation: "Circular waiting on locks or resources stops all involved tasks from making progress." },
      { id: "c4", question: "Why can concurrency improve throughput for an I/O-bound server?", options: ["It removes all contention", "It overlaps waiting periods with work on other requests", "It makes every request use less memory", "It guarantees parallel execution on one core"], answer: 1, explanation: "While one request waits for a database or network, the server can make progress on another request." },
    ],
  },
];

export const totalLessons = lessons.length;

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((l) => l.id === id);
}

export function getModule(id: string): Module | undefined {
  return modules.find((m) => m.id === id);
}

export function lessonNeighbors(lessonId: string) {
  const index = lessons.findIndex((l) => l.id === lessonId);
  return {
    prev: index > 0 ? lessons[index - 1] : undefined,
    next: index < lessons.length - 1 ? lessons[index + 1] : undefined,
  };
}

export const allQuizQuestions: (QuizQuestion & { moduleId: string; moduleTitle: string })[] =
  modules.flatMap((m) => m.quiz.map((q) => ({ ...q, moduleId: m.id, moduleTitle: m.title })));
