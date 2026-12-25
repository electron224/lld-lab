import type { Pattern } from "../types";

export const patterns: Pattern[] = [
  {
    id: "singleton",
    name: "Singleton",
    category: "Creational",
    intent: "Ensure a class has exactly one instance and provide a single access point to it.",
    problem: "Some resources should be shared process-wide: a configuration registry, a logger, or a connection pool. Creating multiple copies wastes resources or produces inconsistent state.",
    solution: "Keep the constructor private, store one static instance, and lazily create it on first access through a static method.",
    whenToUse: [
      "The prompt explicitly requires one shared coordinator or logger.",
      "Shared configuration must be consistent across the system.",
      "You can justify the global access point.",
    ],
    tradeoffs: [
      "Introduces global mutable state and hidden dependencies.",
      "Makes isolated unit tests harder; prefer constructor injection where possible.",
      "Can hide initialization order problems.",
    ],
    example: "Logger.getInstance(), app-wide configuration manager.",
    code: `class Logger {
  static #instance;

  static getInstance() {
    if (!Logger.#instance) {
      Logger.#instance = new Logger();
    }
    return Logger.#instance;
  }

  #lines = [];

  log(message) {
    this.#lines.push(message);
  }

  history() {
    return [...this.#lines];
  }
}`,
    related: ["factory-method", "builder"],
  },
  {
    id: "builder",
    name: "Builder",
    category: "Creational",
    intent: "Construct a complex object step by step, separating construction from representation.",
    problem: "A constructor takes many optional parameters, especially booleans or nulls. Call sites become unreadable and invalid combinations slip through.",
    solution: "Provide a builder with chainable step methods and a build() method that validates and returns the finished object.",
    whenToUse: [
      "Many optional configuration fields.",
      "Construction requires ordered steps or validation at the end.",
      "You want immutable products built from a mutable builder.",
    ],
    tradeoffs: [
      "More classes and code than an options object.",
      "Builder itself is mutable and not thread-safe unless guarded.",
    ],
    example: "PizzaBuilder, QueryBuilder, HTTP Request builder.",
    code: `class PizzaBuilder {
  #size = "medium";
  #toppings = [];

  size(value) { this.#size = value; return this; }
  addTopping(name) { this.#toppings.push(name); return this; }

  build() {
    if (this.#toppings.length === 0) {
      throw new Error("Pizza needs at least one topping");
    }
    return new Pizza(this.#size, [...this.#toppings]);
  }
}

class Pizza {
  constructor(size, toppings) {
    this.size = size;
    this.toppings = toppings;
  }
}`,
    related: ["factory-method", "prototype"],
  },
  {
    id: "factory-method",
    name: "Factory Method",
    category: "Creational",
    intent: "Define an interface for creating an object, letting a factory or subclass decide the concrete type.",
    problem: "Callers use conditional logic to construct different concrete classes. Creation rules spread across the codebase.",
    solution: "Move creation into one factory function or method that returns a common contract. Callers depend on the product contract, not concrete constructors.",
    whenToUse: [
      "Creation depends on configuration or input type.",
      "You want to centralize object construction and validation.",
      "Callers should not know concrete class names.",
    ],
    tradeoffs: [
      "One extra indirection for simple cases.",
      "The factory may need modification when new types arrive (pair with registration for OCP).",
    ],
    example: "NotificationFactory.create(channel), shape factory.",
    code: `class EmailNotification {
  send(to, message) { return "EMAIL:" + to + ":" + message; }
}

class SmsNotification {
  send(to, message) { return "SMS:" + to + ":" + message; }
}

class NotificationFactory {
  static create(channel) {
    switch (channel) {
      case "email": return new EmailNotification();
      case "sms": return new SmsNotification();
      default: throw new Error("Unsupported channel: " + channel);
    }
  }
}`,
    related: ["abstract-factory", "strategy"],
  },
  {
    id: "abstract-factory",
    name: "Abstract Factory",
    category: "Creational",
    intent: "Create families of related objects without specifying their concrete classes.",
    problem: "The system must support multiple themes or platforms, and products from different families must not be mixed.",
    solution: "Define an abstract factory contract with one creation method per product. Concrete factories produce a consistent family.",
    whenToUse: [
      "Products come in families that must match (light UI + light button).",
      "You want to swap an entire family at runtime.",
    ],
    tradeoffs: [
      "Adds many classes and interfaces.",
      "Adding a new product type means changing the factory contract and all factories.",
    ],
    example: "Cross-platform UI toolkit, database driver family.",
    code: `class LightFactory {
  createButton() { return { render: () => "light button" }; }
  createCheckbox() { return { render: () => "light checkbox" }; }
}

class DarkFactory {
  createButton() { return { render: () => "dark button" }; }
  createCheckbox() { return { render: () => "dark checkbox" }; }
}

function renderForm(factory) {
  return [factory.createButton().render(), factory.createCheckbox().render()];
}`,
    related: ["factory-method", "bridge"],
  },
  {
    id: "prototype",
    name: "Prototype",
    category: "Creational",
    intent: "Create new objects by cloning a configured instance instead of constructing from scratch.",
    problem: "Building an object is expensive or repetitive, and you need many variants of a configured template.",
    solution: "Give objects a clone() method that copies state. Callers clone a prototype and adjust only what differs.",
    whenToUse: [
      "Creating a new object is costly (parsing, network, heavy computation).",
      "Many objects share most configuration.",
      "You want to preserve configuration snapshots.",
    ],
    tradeoffs: [
      "Deep vs shallow copy must be handled carefully.",
      "Clone methods can drift as fields are added.",
    ],
    example: "Document templates, configured game units, prefilled forms.",
    code: `class EmailTemplate {
  constructor(subject, body) {
    this.subject = subject;
    this.body = body;
  }

  clone() {
    return new EmailTemplate(this.subject, this.body);
  }
}

const welcome = new EmailTemplate("Welcome", "Hello {name}");
const personal = welcome.clone();
personal.body = "Hello Asha";`,
    related: ["builder", "memento"],
  },
  {
    id: "adapter",
    name: "Adapter",
    category: "Structural",
    intent: "Convert the interface of a class into another interface clients expect.",
    problem: "You must integrate a legacy class or third-party SDK whose API does not match your domain contract, and you cannot modify it.",
    solution: "Wrap the incompatible object in an adapter that implements your contract and translates calls.",
    whenToUse: [
      "Integrating third-party or legacy code.",
      "Migrating providers without changing domain logic.",
      "Your tests need a fake behind an existing port.",
    ],
    tradeoffs: [
      "One wrapper object and translation layer per adaptee.",
      "Too many adapters can hide an unclear domain contract.",
    ],
    example: "PaypalAdapter implementing PaymentGateway, XML-to-JSON API adapter.",
    code: `class LegacyPaypal {
  makePayment(cents) {
    return "paid " + cents + " cents via legacy";
  }
}

class PaypalAdapter {
  constructor(legacy) {
    this.legacy = legacy;
  }

  charge(amount) {
    return this.legacy.makePayment(Math.round(amount * 100));
  }
}`,
    related: ["facade", "decorator", "proxy"],
  },
  {
    id: "decorator",
    name: "Decorator",
    category: "Structural",
    intent: "Attach additional behavior to an object dynamically by wrapping it in objects with the same interface.",
    problem: "Optional features combine multiplicatively. Subclassing every combination causes class explosion.",
    solution: "Create wrappers that implement the same contract, hold the wrapped object, and add behavior before or after delegating.",
    whenToUse: [
      "Features can be combined in arbitrary order.",
      "You need to add responsibilities without editing the base class.",
      "Subclassing would create too many combinations.",
    ],
    tradeoffs: [
      "Many small wrapper objects are harder to inspect.",
      "Removing a decorator from the middle of a stack is awkward.",
    ],
    example: "Coffee with milk and sugar, HTTP middleware, streams with compression and encryption.",
    code: `class Coffee {
  cost() { return 100; }
  description() { return "Coffee"; }
}

class MilkDecorator {
  constructor(inner) { this.inner = inner; }
  cost() { return this.inner.cost() + 20; }
  description() { return this.inner.description() + " + Milk"; }
}

class SugarDecorator {
  constructor(inner) { this.inner = inner; }
  cost() { return this.inner.cost() + 10; }
  description() { return this.inner.description() + " + Sugar"; }
}

const order = new SugarDecorator(new MilkDecorator(new Coffee()));
order.cost(); // 130`,
    related: ["composite", "strategy", "proxy"],
  },
  {
    id: "facade",
    name: "Facade",
    category: "Structural",
    intent: "Provide a unified, simplified interface to a complex subsystem.",
    problem: "Clients must coordinate many subsystem objects and know internal ordering rules just to perform one high-level task.",
    solution: "Create a facade class with a small API that orchestrates the subsystem internally.",
    whenToUse: [
      "A complex workflow should be one call for clients.",
      "You want to decouple clients from subsystem internals.",
      "Layering an application: controllers talk to services, not to every repository.",
    ],
    tradeoffs: [
      "Can become a god object if it absorbs domain logic.",
      "Hides subsystem flexibility some clients may need.",
    ],
    example: "HomeTheaterFacade.watchMovie(), OrderFacade.placeOrder().",
    code: `class Lights { dim() { return "lights dimmed"; } }
class Projector { on() { return "projector on"; } }
class Screen { lower() { return "screen lowered"; } }

class HomeTheaterFacade {
  constructor() {
    this.lights = new Lights();
    this.projector = new Projector();
    this.screen = new Screen();
  }

  watchMovie() {
    return [
      this.lights.dim(),
      this.screen.lower(),
      this.projector.on(),
    ];
  }
}`,
    related: ["adapter", "mediator"],
  },
  {
    id: "composite",
    name: "Composite",
    category: "Structural",
    intent: "Compose objects into tree structures and treat individual objects and groups uniformly.",
    problem: "You have part-whole hierarchies (files and folders, menu items and menus) and want one operation to work on both leaves and groups.",
    solution: "Give leaves and containers a shared contract. Containers delegate to children and aggregate results.",
    whenToUse: [
      "Tree-shaped domain: file systems, org charts, UI component trees.",
      "Clients should not special-case leaf vs container.",
    ],
    tradeoffs: [
      "The shared interface may expose methods that only some nodes need.",
      "Can make simple trees harder to reason about.",
    ],
    example: "File/Folder totalSize(), menu/submenu rendering.",
    code: `class File {
  constructor(name, size) { this.name = name; this.size = size; }
  totalSize() { return this.size; }
}

class Folder {
  constructor(name, children = []) {
    this.name = name;
    this.children = children;
  }
  add(child) { this.children.push(child); return this; }
  totalSize() {
    return this.children.reduce((sum, child) => sum + child.totalSize(), 0);
  }
}`,
    related: ["decorator", "iterator", "visitor"],
  },
  {
    id: "proxy",
    name: "Proxy",
    category: "Structural",
    intent: "Provide a substitute that controls access to another object.",
    problem: "An object is expensive to create, needs access control, or needs caching or logging without changing its interface or the client.",
    solution: "Wrap the real subject behind the same contract. The proxy decides when to create, authorize, cache, or forward calls.",
    whenToUse: [
      "Lazy loading expensive resources.",
      "Access control, audit logging, caching.",
      "Remote or virtual proxies.",
    ],
    tradeoffs: [
      "Adds an extra layer and latency.",
      "Complex caching invalidation logic.",
    ],
    example: "Lazy image proxy, caching proxy, API access guard.",
    code: `class RealImage {
  constructor(url) { this.url = url; }
  load() { return "loaded " + this.url; }
}

class ImageProxy {
  constructor(url) {
    this.url = url;
    this.real = null;
  }

  load() {
    if (!this.real) this.real = new RealImage(this.url);
    return this.real.load();
  }
}`,
    related: ["decorator", "adapter", "flyweight"],
  },
  {
    id: "bridge",
    name: "Bridge",
    category: "Structural",
    intent: "Decouple an abstraction from its implementation so both can vary independently.",
    problem: "An abstraction has multiple refined variants and multiple implementations, producing a Cartesian product of subclasses.",
    solution: "Put the implementation behind an interface and hold it in the abstraction. Subclasses refine the abstraction, implementations implement the platform.",
    whenToUse: [
      "Two dimensions vary independently (remote × device, shape × renderer).",
      "You want to switch implementations at runtime.",
    ],
    tradeoffs: [
      "More upfront structure for small hierarchies.",
      "Can overlap with Strategy; bridge is about structural hierarchy.",
    ],
    example: "Remote/AdvancedRemote × TV/Radio, Shape × Color.",
    code: `class TV {
  turnOn() { return "TV on"; }
  setChannel(n) { return "TV channel " + n; }
}

class Remote {
  constructor(device) { this.device = device; }
  togglePower() { return this.device.turnOn(); }
}

class AdvancedRemote extends Remote {
  setChannel(n) { return this.device.setChannel(n); }
}`,
    related: ["abstract-factory", "strategy"],
  },
  {
    id: "flyweight",
    name: "Flyweight",
    category: "Structural",
    intent: "Share immutable intrinsic state across many objects to reduce memory use.",
    problem: "Millions of similar objects each store the same expensive data.",
    solution: "Extract shared intrinsic state into flyweight objects cached by key. Keep unique extrinsic state in the caller or context object.",
    whenToUse: [
      "Huge number of similar objects.",
      "Most state is shared and immutable.",
      "Memory is the bottleneck.",
    ],
    tradeoffs: [
      "Complicated split between intrinsic and extrinsic state.",
      "Extra lookup overhead and cache management.",
    ],
    example: "Character glyphs in a text editor, tree/forest rendering, game bullets.",
    code: `class GlyphFactory {
  static #cache = new Map();

  static get(char, font) {
    const key = char + "|" + font;
    if (!this.#cache.has(key)) {
      this.#cache.set(key, { char, font });
    }
    return this.#cache.get(key);
  }
}

const a1 = GlyphFactory.get("a", "Inter");
const a2 = GlyphFactory.get("a", "Inter");
a1 === a2; // true`,
    related: ["proxy", "factory-method"],
  },
  {
    id: "strategy",
    name: "Strategy",
    category: "Behavioral",
    intent: "Define a family of algorithms, encapsulate each, and make them interchangeable.",
    problem: "A class has multiple ways to perform a task (pricing, payment, routing) selected by conditionals, and more ways will be added.",
    solution: "Extract each algorithm behind a shared contract. The context holds a strategy and delegates to it.",
    whenToUse: [
      "Interchangeable algorithms or business rules.",
      "You want to select behavior at runtime.",
      "You need to replace a growing if/switch in domain logic.",
    ],
    tradeoffs: [
      "Clients must know which strategy to choose.",
      "Can be overkill for two stable branches.",
    ],
    example: "PricingStrategy, PaymentStrategy, CompressionStrategy, sorting comparator.",
    code: `class FlatPricing {
  price(hours) { return 50; }
}

class HourlyPricing {
  constructor(rate) { this.rate = rate; }
  price(hours) { return Math.max(1, hours) * this.rate; }
}

class TicketCounter {
  constructor(strategy) { this.strategy = strategy; }
  setStrategy(strategy) { this.strategy = strategy; }
  total(hours) { return this.strategy.price(hours); }
}`,
    related: ["state", "factory-method", "command"],
  },
  {
    id: "observer",
    name: "Observer",
    category: "Behavioral",
    intent: "Define a one-to-many dependency so subscribers are notified when a subject changes.",
    problem: "A publisher needs to notify an unknown and changing set of consumers, and should not depend on concrete consumer classes.",
    solution: "Subject keeps a list of subscribers. Subscribers register a callback. On an event, the subject iterates subscribers and notifies them.",
    whenToUse: [
      "Event-driven notifications, UI updates, pub/sub.",
      "Multiple components react to the same state change.",
      "Publisher must stay decoupled from consumers.",
    ],
    tradeoffs: [
      "Hard to trace control flow and debug cascading updates.",
      "Memory leaks if subscriptions are not removed.",
      "Notification order and failure handling need care.",
    ],
    example: "EventBus, stock ticker alerts, store subscribers, pub/sub notification system.",
    code: `class EventBus {
  #subscribers = new Map();

  subscribe(event, handler) {
    if (!this.#subscribers.has(event)) {
      this.#subscribers.set(event, new Set());
    }
    this.#subscribers.get(event).add(handler);
    return () => this.#subscribers.get(event).delete(handler);
  }

  publish(event, payload) {
    for (const handler of this.#subscribers.get(event) ?? []) {
      handler(payload);
    }
  }
}`,
    related: ["mediator", "command"],
  },
  {
    id: "iterator",
    name: "Iterator",
    category: "Behavioral",
    intent: "Access elements of a collection sequentially without exposing its internal representation.",
    problem: "Clients need to traverse different data structures uniformly, but exposing arrays or trees leaks internals.",
    solution: "Provide a traversal object with hasNext() and next(), or implement the iteration protocol.",
    whenToUse: [
      "Custom collections or tree traversals.",
      "Multiple traversal orders over the same collection.",
      "Hiding internal storage from clients.",
    ],
    tradeoffs: [
      "Extra class/object for simple arrays.",
      "Invalidation behavior when collection mutates during iteration.",
    ],
    example: "Playlist iterator, binary tree in-order iterator, paginated API cursor.",
    code: `class PlaylistIterator {
  constructor(songs) {
    this.songs = songs;
    this.index = 0;
  }

  hasNext() {
    return this.index < this.songs.length;
  }

  next() {
    if (!this.hasNext()) throw new Error("No more songs");
    return this.songs[this.index++];
  }
}`,
    related: ["composite", "visitor"],
  },
  {
    id: "command",
    name: "Command",
    category: "Behavioral",
    intent: "Encapsulate a request as an object, enabling parameterization, queuing, logging, and undo.",
    problem: "You need to record operations, execute them later, or undo them, but calls are ephemeral and tied to the invoker.",
    solution: "Create command objects with execute() and optionally undo(). Invokers store and run commands without knowing their internals.",
    whenToUse: [
      "Undo/redo editors.",
      "Task queues, job schedulers, transactional operations.",
      "Macro recording or remote control.",
    ],
    tradeoffs: [
      "One class per operation can feel verbose.",
      "Undo must carefully restore derived state.",
    ],
    example: "Text editor undo, remote buttons, task scheduler jobs.",
    code: `class AddItemCommand {
  constructor(cart, item) {
    this.cart = cart;
    this.item = item;
  }
  execute() { this.cart.add(this.item); }
  undo() { this.cart.remove(this.item.id); }
}

class CommandInvoker {
  constructor() { this.history = []; }
  run(command) {
    command.execute();
    this.history.push(command);
  }
  undo() {
    const command = this.history.pop();
    if (command) command.undo();
  }
}`,
    related: ["state", "memento", "strategy"],
  },
  {
    id: "state",
    name: "State",
    category: "Behavioral",
    intent: "Allow an object to change behavior when its internal state changes, appearing to change class.",
    problem: "An object has explicit modes (idle, paid, dispensing) with different rules per mode. Large switch statements scatter state logic and allow invalid transitions.",
    solution: "Represent each state as an object with the shared state interface. Context delegates to the current state, which decides valid transitions.",
    whenToUse: [
      "Explicit lifecycle modes with mode-specific behavior.",
      "Vending machines, ATMs, elevators, order workflows.",
      "State-specific conditionals are growing.",
    ],
    tradeoffs: [
      "More classes than an enum plus switch.",
      "State transitions can become tangled if many states exist.",
    ],
    example: "VendingMachine states, ATM states, traffic light controller, order lifecycle.",
    code: `class IdleState {
  insertMoney(machine) { machine.setState(new PaidState()); }
  selectItem() { throw new Error("Insert money first"); }
}

class PaidState {
  insertMoney() { throw new Error("Already paid"); }
  selectItem(machine) {
    machine.setState(new IdleState());
    return "dispensed";
  }
}

class VendingMachine {
  constructor() { this.state = new IdleState(); }
  setState(state) { this.state = state; }
  insertMoney() { this.state.insertMoney(this); }
  selectItem() { return this.state.selectItem(this); }
}`,
    related: ["strategy", "command"],
  },
  {
    id: "template-method",
    name: "Template Method",
    category: "Behavioral",
    intent: "Define the skeleton of an algorithm in a base class, letting subclasses override specific steps.",
    problem: "Several variants share the same ordered workflow but differ in a few steps, and duplicating the workflow leads to drift.",
    solution: "Implement the workflow in a base method that calls overridable hooks. Subclasses customize hooks without changing order.",
    whenToUse: [
      "Multiple variants of a fixed pipeline.",
      "Shared algorithm structure with small variation points.",
    ],
    tradeoffs: [
      "Inheritance-based; subclasses couple to base hooks.",
      "LSP must hold for all hook implementations.",
    ],
    example: "Data import pipeline, beverage preparation, report generation.",
    code: `class ReportGenerator {
  generate(data) {
    const rows = this.transform(data);
    const body = this.format(rows);
    return this.header() + "\\n" + body;
  }
  header() { return "Report"; }
  transform(data) { return data; }
  format(rows) { throw new Error("Implement format"); }
}

class CsvReport extends ReportGenerator {
  format(rows) {
    return rows.map((r) => r.join(",")).join("\\n");
  }
}`,
    related: ["factory-method", "strategy"],
  },
  {
    id: "chain-of-responsibility",
    name: "Chain of Responsibility",
    category: "Behavioral",
    intent: "Pass a request along a chain of handlers until one handles it.",
    problem: "A request can be handled by several possible handlers in order (logging levels, approval limits), and the sender should not know which one.",
    solution: "Link handlers with a next reference. Each handler either processes the request or forwards it.",
    whenToUse: [
      "Sequential processing pipeline or escalation.",
      "Middleware, log levels, support tickets.",
      "Handlers are configured dynamically.",
    ],
    tradeoffs: [
      "A request may fall off the chain unhandled if not guarded.",
      "Hard to observe which handler processed a request without logging.",
    ],
    example: "Logger levels, expense approval, HTTP middleware.",
    code: `class Handler {
  constructor(next = null) { this.next = next; }
  handle(request) {
    if (this.next) return this.next.handle(request);
    return "unhandled";
  }
}

class InfoHandler extends Handler {
  handle(request) {
    if (request.level === "info") return "INFO: " + request.message;
    return super.handle(request);
  }
}

class ErrorHandler extends Handler {
  handle(request) {
    if (request.level === "error") return "ERROR: " + request.message;
    return super.handle(request);
  }
}`,
    related: ["decorator", "command"],
  },
  {
    id: "mediator",
    name: "Mediator",
    category: "Behavioral",
    intent: "Reduce chaotic dependencies between objects by making them communicate through a central mediator.",
    problem: "Many objects reference each other directly (chat users, air traffic, UI components), creating a dense web of coupling.",
    solution: "Colleagues only talk to the mediator. The mediator coordinates and forwards messages.",
    whenToUse: [
      "Complex many-to-many communication.",
      "Chat rooms, air traffic control, form component coordination.",
    ],
    tradeoffs: [
      "Mediator can grow into a god object.",
      "Adds a central point of failure and indirection.",
    ],
    example: "ChatRoom mediating User messages, dialog coordinator.",
    code: `class ChatRoom {
  constructor() { this.users = new Set(); }
  join(user) { this.users.add(user); user.room = this; }
  broadcast(sender, message) {
    for (const user of this.users) {
      if (user !== sender) user.receive(sender.name, message);
    }
  }
}

class User {
  constructor(name) { this.name = name; this.inbox = []; }
  send(message) { this.room.broadcast(this, message); }
  receive(from, message) { this.inbox.push(from + ": " + message); }
}`,
    related: ["observer", "facade"],
  },
  {
    id: "memento",
    name: "Memento",
    category: "Behavioral",
    intent: "Capture and restore an object's internal state without violating encapsulation.",
    problem: "You need undo or snapshots, but exposing all fields to a history manager would break encapsulation.",
    solution: "The originator creates opaque memento snapshots and restores itself from them. The caretaker stores snapshots without inspecting them.",
    whenToUse: [
      "Undo/redo or rollback.",
      "Checkpointing editor or game state.",
    ],
    tradeoffs: [
      "Memory cost of storing many snapshots.",
      "Deep snapshots can be expensive.",
    ],
    example: "Text editor undo stack, game save states.",
    code: `class Editor {
  constructor() { this.text = ""; }
  type(value) { this.text += value; }
  save() { return { text: this.text }; }
  restore(memento) { this.text = memento.text; }
}

class History {
  constructor() { this.stack = []; }
  push(memento) { this.stack.push(memento); }
  pop() { return this.stack.pop(); }
}`,
    related: ["command", "prototype"],
  },
  {
    id: "visitor",
    name: "Visitor",
    category: "Behavioral",
    intent: "Add new operations to an object structure without modifying its classes.",
    problem: "You have a stable set of node classes (AST, shapes) and need to add many unrelated operations over them.",
    solution: "Each node accepts a visitor and calls the matching visit method with itself. New operations live in new visitor classes.",
    whenToUse: [
      "Stable class hierarchy with frequently added operations.",
      "AST analysis, reporting, serialization.",
    ],
    tradeoffs: [
      "Adding a new node type requires updating all visitors.",
      "Double dispatch is harder to read.",
    ],
    example: "AST evaluator, shape area report, document exporter.",
    code: `class Circle {
  constructor(radius) { this.radius = radius; }
  accept(visitor) { return visitor.visitCircle(this); }
}

class Square {
  constructor(side) { this.side = side; }
  accept(visitor) { return visitor.visitSquare(this); }
}

class AreaVisitor {
  visitCircle(c) { return Math.PI * c.radius * c.radius; }
  visitSquare(s) { return s.side * s.side; }
}`,
    related: ["composite", "iterator"],
  },
];

export function getPattern(id: string): Pattern | undefined {
  return patterns.find((p) => p.id === id);
}
