import type { CodeVariant } from "../../../types";

const NOTE =
  "Java uses explicit interfaces for the pattern contracts. Keep classes package-private so the appended test harness can access them.";

export const javaDrills: Record<string, CodeVariant> = {
  "singleton-logger": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.ArrayList;
import java.util.List;

class LogEntry {
  private final String level;
  private final String message;

  LogEntry(String level, String message) {
    this.level = level;
    this.message = message;
  }

  String getLevel() { return level; }
  String getMessage() { return message; }
}

class Logger {
  private static Logger instance;
  private final List<LogEntry> logs = new ArrayList<>();

  private Logger() {}

  static Logger getInstance() {
    // TODO: lazily create and return the single shared Logger instance.
    return null;
  }

  void log(String level, String message) {
    // TODO: append { level, message } in order.
  }

  List<LogEntry> getLogs() {
    // TODO: return a defensive copy of stored logs.
    return new ArrayList<>();
  }
}`,
    testCode: `public static void main(String[] args) {
  test("getInstance always returns the same object", () -> {
    Logger a = Logger.getInstance();
    Logger b = Logger.getInstance();
    assertTrue(a instanceof Logger);
    assertTrue(a == b);
  });

  test("log stores entries in order", () -> {
    Logger logger = Logger.getInstance();
    int before = logger.getLogs().size();
    logger.log("INFO", "started");
    logger.log("ERROR", "failed");
    List<LogEntry> tail = logger.getLogs().subList(before, logger.getLogs().size());
    assertEqual(tail.size(), 2);
    assertEqual(tail.get(0).getLevel(), "INFO");
    assertEqual(tail.get(0).getMessage(), "started");
    assertEqual(tail.get(1).getLevel(), "ERROR");
    assertEqual(tail.get(1).getMessage(), "failed");
  });

  test("getLogs returns a defensive copy", () -> {
    Logger logger = Logger.getInstance();
    logger.log("INFO", "one");
    int before = logger.getLogs().size();
    List<LogEntry> copy = logger.getLogs();
    copy.add(new LogEntry("INFO", "injected"));
    assertEqual(logger.getLogs().size(), before);
  });
}`,
    solutionCode: `import java.util.ArrayList;
import java.util.List;

class LogEntry {
  private final String level;
  private final String message;

  LogEntry(String level, String message) {
    this.level = level;
    this.message = message;
  }

  String getLevel() { return level; }
  String getMessage() { return message; }
}

class Logger {
  private static Logger instance;
  private final List<LogEntry> logs = new ArrayList<>();

  private Logger() {}

  static synchronized Logger getInstance() {
    if (instance == null) {
      instance = new Logger();
    }
    return instance;
  }

  void log(String level, String message) {
    logs.add(new LogEntry(level, message));
  }

  List<LogEntry> getLogs() {
    return new ArrayList<>(logs);
  }
}`,
  },

  "builder-pizza": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Pizza {
  private final String size;
  private final List<String> toppings;

  Pizza(String size, List<String> toppings) {
    this.size = size;
    this.toppings = Collections.unmodifiableList(new ArrayList<>(toppings));
  }

  String getSize() { return size; }
  List<String> getToppings() { return toppings; }
}

class PizzaBuilder {
  private String size = "medium";
  private final List<String> toppings = new ArrayList<>();

  PizzaBuilder size(String value) {
    // TODO: validate non-empty, set size, return this.
    return this;
  }

  PizzaBuilder addTopping(String name) {
    // TODO: validate non-empty, append topping, return this.
    return this;
  }

  Pizza build() {
    // TODO: require at least one topping and return a Pizza with a copy.
    return null;
  }
}`,
    testCode: `public static void main(String[] args) {
  test("defaults produce a medium pizza with one topping", () -> {
    Pizza pizza = new PizzaBuilder().addTopping("cheese").build();
    assertTrue(pizza instanceof Pizza);
    assertEqual(pizza.getSize(), "medium");
    assertEqual(pizza.getToppings(), List.of("cheese"));
  });

  test("builder methods chain and accumulate toppings in order", () -> {
    PizzaBuilder builder = new PizzaBuilder();
    PizzaBuilder returned = builder.size("large");
    assertTrue(returned == builder);
    Pizza pizza = builder
      .addTopping("olives")
      .addTopping("basil")
      .addTopping("chili")
      .build();
    assertEqual(pizza.getSize(), "large");
    assertEqual(pizza.getToppings(), List.of("olives", "basil", "chili"));
  });

  test("build without toppings throws", () -> {
    assertThrows(() -> new PizzaBuilder().build());
    assertThrows(() -> new PizzaBuilder().size("small").build());
  });

  test("invalid size and topping names are rejected", () -> {
    assertThrows(() -> new PizzaBuilder().size(""));
    assertThrows(() -> new PizzaBuilder().size("   "));
    assertThrows(() -> new PizzaBuilder().addTopping(""));
    assertThrows(() -> new PizzaBuilder().addTopping(null));
  });

  test("built pizza is unaffected by later builder mutations", () -> {
    PizzaBuilder builder = new PizzaBuilder().addTopping("cheese");
    Pizza pizza = builder.build();
    builder.addTopping("mushroom");
    assertEqual(pizza.getToppings(), List.of("cheese"));
    assertThrows(() -> pizza.getToppings().add("mushroom"));
  });
}`,
    solutionCode: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Pizza {
  private final String size;
  private final List<String> toppings;

  Pizza(String size, List<String> toppings) {
    this.size = size;
    this.toppings = Collections.unmodifiableList(new ArrayList<>(toppings));
  }

  String getSize() { return size; }
  List<String> getToppings() { return toppings; }
}

class PizzaBuilder {
  private String size = "medium";
  private final List<String> toppings = new ArrayList<>();

  PizzaBuilder size(String value) {
    if (value == null || value.trim().isEmpty()) {
      throw new IllegalArgumentException("Pizza size is required");
    }
    this.size = value.trim();
    return this;
  }

  PizzaBuilder addTopping(String name) {
    if (name == null || name.trim().isEmpty()) {
      throw new IllegalArgumentException("Topping name is required");
    }
    this.toppings.add(name.trim());
    return this;
  }

  Pizza build() {
    if (this.toppings.isEmpty()) {
      throw new IllegalStateException("At least one topping is required");
    }
    return new Pizza(this.size, this.toppings);
  }
}`,
  },

  "factory-notification": {
    file: "Main.java",
    note: NOTE,
    starterCode: `interface Notification {
  String send(String to, String message);
}

class EmailNotification implements Notification {
  public String send(String to, String message) {
    // TODO: return "Email to <to>: <message>"
    return "";
  }
}

class SmsNotification implements Notification {
  public String send(String to, String message) {
    // TODO: return "SMS to <to>: <message>"
    return "";
  }
}

class PushNotification implements Notification {
  public String send(String to, String message) {
    // TODO: return "Push to <to>: <message>"
    return "";
  }
}

class NotificationFactory {
  static Notification create(String channel) {
    // TODO: return the matching notifier or throw for unknown channel.
    return null;
  }
}`,
    testCode: `public static void main(String[] args) {
  test("factory creates the correct concrete channel", () -> {
    assertTrue(NotificationFactory.create("email") instanceof EmailNotification);
    assertTrue(NotificationFactory.create("sms") instanceof SmsNotification);
    assertTrue(NotificationFactory.create("push") instanceof PushNotification);
  });

  test("channels format messages with their own prefix", () -> {
    assertEqual(
      NotificationFactory.create("email").send("asha@example.com", "Order shipped"),
      "Email to asha@example.com: Order shipped"
    );
    assertEqual(
      NotificationFactory.create("sms").send("+91123", "OTP 42"),
      "SMS to +91123: OTP 42"
    );
    assertEqual(
      NotificationFactory.create("push").send("device-7", "Ping"),
      "Push to device-7: Ping"
    );
  });

  test("unknown or missing channels throw", () -> {
    assertThrows(() -> NotificationFactory.create("fax"));
    assertThrows(() -> NotificationFactory.create(null));
    assertThrows(() -> NotificationFactory.create(""));
  });
}`,
    solutionCode: `interface Notification {
  String send(String to, String message);
}

class EmailNotification implements Notification {
  public String send(String to, String message) {
    return "Email to " + to + ": " + message;
  }
}

class SmsNotification implements Notification {
  public String send(String to, String message) {
    return "SMS to " + to + ": " + message;
  }
}

class PushNotification implements Notification {
  public String send(String to, String message) {
    return "Push to " + to + ": " + message;
  }
}

class NotificationFactory {
  static Notification create(String channel) {
    if ("email".equals(channel)) return new EmailNotification();
    if ("sms".equals(channel)) return new SmsNotification();
    if ("push".equals(channel)) return new PushNotification();
    throw new IllegalArgumentException("Unsupported notification channel: " + channel);
  }
}`,
  },

  "decorator-coffee": {
    file: "Main.java",
    note: NOTE,
    starterCode: `interface Drink {
  int cost();
  String description();
}

class Coffee implements Drink {
  public int cost() {
    // TODO: return 100
    return 0;
  }

  public String description() {
    // TODO: return "Coffee"
    return "";
  }
}

class MilkDecorator implements Drink {
  private final Drink coffee;
  MilkDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { /* TODO */ return 0; }
  public String description() { /* TODO */ return ""; }
}

class SugarDecorator implements Drink {
  private final Drink coffee;
  SugarDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { /* TODO */ return 0; }
  public String description() { /* TODO */ return ""; }
}

class CaramelDecorator implements Drink {
  private final Drink coffee;
  CaramelDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { /* TODO */ return 0; }
  public String description() { /* TODO */ return ""; }
}`,
    testCode: `public static void main(String[] args) {
  test("base coffee has base cost and description", () -> {
    Drink coffee = new Coffee();
    assertEqual(coffee.cost(), 100);
    assertEqual(coffee.description(), "Coffee");
  });

  test("each decorator adds its cost and label", () -> {
    Drink milk = new MilkDecorator(new Coffee());
    assertEqual(milk.cost(), 120);
    assertEqual(milk.description(), "Coffee + Milk");
    Drink sugar = new SugarDecorator(new Coffee());
    assertEqual(sugar.cost(), 110);
    assertEqual(sugar.description(), "Coffee + Sugar");
    Drink caramel = new CaramelDecorator(new Coffee());
    assertEqual(caramel.cost(), 130);
    assertEqual(caramel.description(), "Coffee + Caramel");
  });

  test("decorators stack in any order", () -> {
    Drink first = new CaramelDecorator(
      new SugarDecorator(new MilkDecorator(new Coffee()))
    );
    assertEqual(first.cost(), 160);
    assertEqual(first.description(), "Coffee + Milk + Sugar + Caramel");

    Drink second = new MilkDecorator(
      new CaramelDecorator(new SugarDecorator(new Coffee()))
    );
    assertEqual(second.cost(), 160);
    assertEqual(second.description(), "Coffee + Sugar + Caramel + Milk");
  });

  test("wrapping does not mutate the base coffee", () -> {
    Drink base = new Coffee();
    Drink decorated = new SugarDecorator(base);
    assertEqual(decorated.cost(), 110);
    assertEqual(base.cost(), 100);
    assertEqual(base.description(), "Coffee");
  });
}`,
    solutionCode: `interface Drink {
  int cost();
  String description();
}

class Coffee implements Drink {
  public int cost() { return 100; }
  public String description() { return "Coffee"; }
}

class MilkDecorator implements Drink {
  private final Drink coffee;
  MilkDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { return coffee.cost() + 20; }
  public String description() { return coffee.description() + " + Milk"; }
}

class SugarDecorator implements Drink {
  private final Drink coffee;
  SugarDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { return coffee.cost() + 10; }
  public String description() { return coffee.description() + " + Sugar"; }
}

class CaramelDecorator implements Drink {
  private final Drink coffee;
  CaramelDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { return coffee.cost() + 30; }
  public String description() { return coffee.description() + " + Caramel"; }
}`,
  },

  "strategy-payment": {
    file: "Main.java",
    note:
      "Java replaces duck typing with the PaymentStrategy interface. Tests use an anonymous implementation for the custom strategy case.",
    starterCode: `import java.math.BigDecimal;

interface PaymentStrategy {
  String pay(double amount);

  static String formatAmount(double amount) {
    return BigDecimal.valueOf(amount).stripTrailingZeros().toPlainString();
  }
}

class CardPayment implements PaymentStrategy {
  public String pay(double amount) {
    // TODO: return "Card paid <amount>"
    return "";
  }
}

class UpiPayment implements PaymentStrategy {
  public String pay(double amount) {
    // TODO: return "UPI paid <amount>"
    return "";
  }
}

class WalletPayment implements PaymentStrategy {
  private double balance;

  WalletPayment(double balance) {
    if (!(balance >= 0)) throw new IllegalArgumentException("Balance cannot be negative");
    this.balance = balance;
  }

  double getBalance() { return balance; }

  public String pay(double amount) {
    // TODO: check balance, deduct, return message with remaining balance.
    return "";
  }
}

class Checkout {
  private PaymentStrategy strategy;

  Checkout() {
    this(null);
  }

  Checkout(PaymentStrategy strategy) {
    this.strategy = strategy;
  }

  Checkout setStrategy(PaymentStrategy strategy) {
    // TODO: set strategy and return this.
    return this;
  }

  String pay(double amount) {
    // TODO: validate amount and strategy, then delegate.
    return "";
  }
}`,
    testCode: `public static void main(String[] args) {
  test("card and UPI strategies format their messages", () -> {
    PaymentStrategy card = new CardPayment();
    assertEqual(card.pay(250), "Card paid 250");
    PaymentStrategy upi = new UpiPayment();
    assertEqual(upi.pay(99), "UPI paid 99");
  });

  test("checkout delegates to the current strategy", () -> {
    Checkout checkout = new Checkout(new CardPayment());
    assertEqual(checkout.pay(100), "Card paid 100");
    Checkout chained = checkout.setStrategy(new UpiPayment());
    assertTrue(chained == checkout);
    assertEqual(checkout.pay(150), "UPI paid 150");
  });

  test("wallet checks balance and deducts funds", () -> {
    WalletPayment wallet = new WalletPayment(100);
    assertEqual(wallet.pay(40), "Wallet paid 40 (balance 60)");
    assertClose(wallet.getBalance(), 60);
    assertThrows(() -> wallet.pay(61));
    assertClose(wallet.getBalance(), 60);
    assertEqual(wallet.pay(60), "Wallet paid 60 (balance 0)");
  });

  test("checkout accepts custom strategy implementations", () -> {
    PaymentStrategy custom = new PaymentStrategy() {
      public String pay(double amount) {
        return "Crypto paid " + PaymentStrategy.formatAmount(amount);
      }
    };
    Checkout checkout = new Checkout(custom);
    assertEqual(checkout.pay(500), "Crypto paid 500");
  });

  test("missing strategy and invalid amounts are rejected", () -> {
    assertThrows(() -> new Checkout().pay(10));
    Checkout checkout = new Checkout(new CardPayment());
    assertThrows(() -> checkout.pay(0));
    assertThrows(() -> checkout.pay(-5));
    assertThrows(() -> checkout.pay(Double.NaN));
  });
}`,
    solutionCode: `import java.math.BigDecimal;

interface PaymentStrategy {
  String pay(double amount);

  static String formatAmount(double amount) {
    return BigDecimal.valueOf(amount).stripTrailingZeros().toPlainString();
  }
}

class CardPayment implements PaymentStrategy {
  public String pay(double amount) {
    return "Card paid " + PaymentStrategy.formatAmount(amount);
  }
}

class UpiPayment implements PaymentStrategy {
  public String pay(double amount) {
    return "UPI paid " + PaymentStrategy.formatAmount(amount);
  }
}

class WalletPayment implements PaymentStrategy {
  private double balance;

  WalletPayment(double balance) {
    if (!(balance >= 0)) throw new IllegalArgumentException("Balance cannot be negative");
    this.balance = balance;
  }

  double getBalance() { return balance; }

  public String pay(double amount) {
    if (amount > balance) {
      throw new IllegalStateException("Insufficient wallet balance");
    }
    balance -= amount;
    return "Wallet paid " + PaymentStrategy.formatAmount(amount) +
      " (balance " + PaymentStrategy.formatAmount(balance) + ")";
  }
}

class Checkout {
  private PaymentStrategy strategy;

  Checkout() {
    this(null);
  }

  Checkout(PaymentStrategy strategy) {
    this.strategy = strategy;
  }

  Checkout setStrategy(PaymentStrategy strategy) {
    this.strategy = strategy;
    return this;
  }

  String pay(double amount) {
    if (Double.isNaN(amount) || Double.isInfinite(amount) || amount <= 0) {
      throw new IllegalArgumentException("Amount must be a positive number");
    }
    if (strategy == null) {
      throw new IllegalStateException("No payment strategy selected");
    }
    return strategy.pay(amount);
  }
}`,
  },

  "observer-event-bus": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

interface EventHandler {
  void handle(String payload);
}

class EventBus {
  private final Map<String, List<EventHandler>> subscribers = new HashMap<>();

  Runnable subscribe(String event, EventHandler handler) {
    // TODO: validate handler, register it, and return an unsubscribe Runnable.
    return null;
  }

  Runnable once(String event, EventHandler handler) {
    // TODO: register a one-shot handler and return an unsubscribe Runnable.
    return null;
  }

  void publish(String event, String payload) {
    // TODO: invoke handlers for event in subscription order.
  }
}`,
    testCode: `public static void main(String[] args) {
  test("subscribe and publish deliver payloads", () -> {
    EventBus bus = new EventBus();
    List<String> seen = new ArrayList<>();
    bus.subscribe("order", payload -> seen.add(payload));
    bus.publish("order", "id=1");
    assertEqual(seen, List.of("id=1"));
  });

  test("multiple subscribers run in subscription order", () -> {
    EventBus bus = new EventBus();
    List<String> order = new ArrayList<>();
    bus.subscribe("tick", payload -> order.add("first"));
    bus.subscribe("tick", payload -> order.add("second"));
    bus.subscribe("tick", payload -> order.add("third"));
    bus.publish("tick", null);
    assertEqual(order, List.of("first", "second", "third"));
  });

  test("unsubscribe stops future deliveries and is idempotent", () -> {
    EventBus bus = new EventBus();
    int[] count = {0};
    Runnable off = bus.subscribe("news", payload -> count[0]++);
    bus.publish("news", null);
    off.run();
    off.run();
    bus.publish("news", null);
    assertEqual(count[0], 1);
  });

  test("topics are isolated and unknown topics are no-ops", () -> {
    EventBus bus = new EventBus();
    List<String> seen = new ArrayList<>();
    bus.subscribe("a", value -> seen.add("a:" + value));
    bus.subscribe("b", value -> seen.add("b:" + value));
    bus.publish("a", "1");
    bus.publish("unknown", "0");
    bus.publish("b", "2");
    assertEqual(seen, List.of("a:1", "b:2"));
  });

  test("once runs only on the first publish", () -> {
    EventBus bus = new EventBus();
    int[] count = {0};
    String[] received = {null};
    bus.once("ready", payload -> {
      count[0] += 1;
      received[0] = payload;
    });
    bus.publish("ready", "go");
    bus.publish("ready", "again");
    assertEqual(count[0], 1);
    assertEqual(received[0], "go");
  });

  test("once can be unsubscribed before firing", () -> {
    EventBus bus = new EventBus();
    boolean[] called = {false};
    Runnable off = bus.once("ready", payload -> called[0] = true);
    off.run();
    bus.publish("ready", null);
    assertEqual(called[0], false);
  });

  test("invalid handler is rejected", () -> {
    EventBus bus = new EventBus();
    assertThrows(() -> bus.subscribe("x", null));
    assertThrows(() -> bus.once("x", null));
  });
}`,
    solutionCode: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

interface EventHandler {
  void handle(String payload);
}

class EventBus {
  private final Map<String, List<EventHandler>> subscribers = new HashMap<>();

  private static void requireHandler(EventHandler handler) {
    if (handler == null) {
      throw new IllegalArgumentException("Handler must be a function");
    }
  }

  private void remove(String event, EventHandler handler) {
    List<EventHandler> handlers = subscribers.get(event);
    if (handlers == null) return;
    handlers.remove(handler);
    if (handlers.isEmpty()) subscribers.remove(event);
  }

  Runnable subscribe(String event, EventHandler handler) {
    requireHandler(handler);
    subscribers.computeIfAbsent(event, key -> new ArrayList<>()).add(handler);
    return () -> remove(event, handler);
  }

  Runnable once(String event, EventHandler handler) {
    requireHandler(handler);
    EventHandler[] wrapper = new EventHandler[1];
    wrapper[0] = payload -> {
      remove(event, wrapper[0]);
      handler.handle(payload);
    };
    return subscribe(event, wrapper[0]);
  }

  void publish(String event, String payload) {
    List<EventHandler> handlers = subscribers.get(event);
    if (handlers == null || handlers.isEmpty()) return;
    for (EventHandler handler : new ArrayList<>(handlers)) {
      handler.handle(payload);
    }
  }
}`,
  },
};
