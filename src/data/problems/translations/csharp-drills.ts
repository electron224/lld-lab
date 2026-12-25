import type { CodeVariant } from "../../../types";

const NOTE =
  "C# uses PascalCase methods and properties plus explicit interfaces or delegates for the pattern contracts. Types are compiled in one file with the appended harness.";

export const csharpDrills: Record<string, CodeVariant> = {
  "singleton-logger": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `using System.Collections.Generic;

public class LogEntry
{
    public string Level { get; private set; }
    public string Message { get; private set; }

    public LogEntry(string level, string message)
    {
        Level = level;
        Message = message;
    }
}

public class Logger
{
    private static Logger instance;
    private readonly List<LogEntry> logs = new List<LogEntry>();

    private Logger() { }

    public static Logger GetInstance()
    {
        // TODO: lazily create and return the single shared Logger instance.
        return null;
    }

    public void Log(string level, string message)
    {
        // TODO: append { level, message } in order.
    }

    public List<LogEntry> GetLogs()
    {
        // TODO: return a defensive copy of stored logs.
        return new List<LogEntry>();
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("getInstance always returns the same object", () =>
    {
        Logger a = Logger.GetInstance();
        Logger b = Logger.GetInstance();
        assertTrue(a is Logger);
        assertTrue(object.ReferenceEquals(a, b));
    });

    test("log stores entries in order", () =>
    {
        Logger logger = Logger.GetInstance();
        int before = logger.GetLogs().Count;
        logger.Log("INFO", "started");
        logger.Log("ERROR", "failed");
        List<LogEntry> all = logger.GetLogs();
        List<LogEntry> tail = all.GetRange(before, all.Count - before);
        assertEqual(tail.Count, 2);
        assertEqual(tail[0].Level, "INFO");
        assertEqual(tail[0].Message, "started");
        assertEqual(tail[1].Level, "ERROR");
        assertEqual(tail[1].Message, "failed");
    });

    test("getLogs returns a defensive copy", () =>
    {
        Logger logger = Logger.GetInstance();
        logger.Log("INFO", "one");
        int before = logger.GetLogs().Count;
        List<LogEntry> copy = logger.GetLogs();
        copy.Add(new LogEntry("INFO", "injected"));
        assertEqual(logger.GetLogs().Count, before);
    });
}`,
    solutionCode: `using System.Collections.Generic;

public class LogEntry
{
    public string Level { get; private set; }
    public string Message { get; private set; }

    public LogEntry(string level, string message)
    {
        Level = level;
        Message = message;
    }
}

public class Logger
{
    private static Logger instance;
    private readonly List<LogEntry> logs = new List<LogEntry>();

    private Logger() { }

    public static Logger GetInstance()
    {
        if (instance == null) instance = new Logger();
        return instance;
    }

    public void Log(string level, string message)
    {
        logs.Add(new LogEntry(level, message));
    }

    public List<LogEntry> GetLogs()
    {
        return new List<LogEntry>(logs);
    }
}`,
  },

  "builder-pizza": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `using System;
using System.Collections.Generic;

public class Pizza
{
    public string Size { get; private set; }
    public IList<string> Toppings { get; private set; }

    public Pizza(string size, List<string> toppings)
    {
        Size = size;
        Toppings = new List<string>(toppings).AsReadOnly();
    }
}

public class PizzaBuilder
{
    private string size = "medium";
    private readonly List<string> toppings = new List<string>();

    public PizzaBuilder Size(string value)
    {
        // TODO: validate non-empty, set size, return this.
        return this;
    }

    public PizzaBuilder AddTopping(string name)
    {
        // TODO: validate non-empty, append topping, return this.
        return this;
    }

    public Pizza Build()
    {
        // TODO: require at least one topping and return a Pizza with a copy.
        return null;
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("defaults produce a medium pizza with one topping", () =>
    {
        Pizza pizza = new PizzaBuilder().AddTopping("cheese").Build();
        assertTrue(pizza is Pizza);
        assertEqual(pizza.Size, "medium");
        assertDeepEqual(pizza.Toppings, new List<string> { "cheese" });
    });

    test("builder methods chain and accumulate toppings in order", () =>
    {
        PizzaBuilder builder = new PizzaBuilder();
        PizzaBuilder returned = builder.Size("large");
        assertTrue(object.ReferenceEquals(returned, builder));
        Pizza pizza = builder
            .AddTopping("olives")
            .AddTopping("basil")
            .AddTopping("chili")
            .Build();
        assertEqual(pizza.Size, "large");
        assertDeepEqual(pizza.Toppings, new List<string> { "olives", "basil", "chili" });
    });

    test("build without toppings throws", () =>
    {
        assertThrows(() => new PizzaBuilder().Build());
        assertThrows(() => new PizzaBuilder().Size("small").Build());
    });

    test("invalid size and topping names are rejected", () =>
    {
        assertThrows(() => new PizzaBuilder().Size(""));
        assertThrows(() => new PizzaBuilder().Size("   "));
        assertThrows(() => new PizzaBuilder().AddTopping(""));
        assertThrows(() => new PizzaBuilder().AddTopping(null));
    });

    test("built pizza is unaffected by later builder mutations", () =>
    {
        PizzaBuilder builder = new PizzaBuilder().AddTopping("cheese");
        Pizza pizza = builder.Build();
        builder.AddTopping("mushroom");
        assertDeepEqual(pizza.Toppings, new List<string> { "cheese" });
        assertThrows(() => pizza.Toppings.Add("mushroom"));
    });
}`,
    solutionCode: `using System;
using System.Collections.Generic;

public class Pizza
{
    public string Size { get; private set; }
    public IList<string> Toppings { get; private set; }

    public Pizza(string size, List<string> toppings)
    {
        Size = size;
        Toppings = new List<string>(toppings).AsReadOnly();
    }
}

public class PizzaBuilder
{
    private string size = "medium";
    private readonly List<string> toppings = new List<string>();

    public PizzaBuilder Size(string value)
    {
        if (value == null || value.Trim().Length == 0)
            throw new ArgumentException("Pizza size is required");
        size = value.Trim();
        return this;
    }

    public PizzaBuilder AddTopping(string name)
    {
        if (name == null || name.Trim().Length == 0)
            throw new ArgumentException("Topping name is required");
        toppings.Add(name.Trim());
        return this;
    }

    public Pizza Build()
    {
        if (toppings.Count == 0)
            throw new InvalidOperationException("At least one topping is required");
        return new Pizza(size, toppings);
    }
}`,
  },

  "factory-notification": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `using System;

public interface INotification
{
    string Send(string to, string message);
}

public class EmailNotification : INotification
{
    public string Send(string to, string message)
    {
        // TODO: return "Email to <to>: <message>"
        return "";
    }
}

public class SmsNotification : INotification
{
    public string Send(string to, string message)
    {
        // TODO: return "SMS to <to>: <message>"
        return "";
    }
}

public class PushNotification : INotification
{
    public string Send(string to, string message)
    {
        // TODO: return "Push to <to>: <message>"
        return "";
    }
}

public class NotificationFactory
{
    public static INotification Create(string channel)
    {
        // TODO: return the matching notifier or throw for unknown channel.
        return null;
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("factory creates the correct concrete channel", () =>
    {
        assertTrue(NotificationFactory.Create("email") is EmailNotification);
        assertTrue(NotificationFactory.Create("sms") is SmsNotification);
        assertTrue(NotificationFactory.Create("push") is PushNotification);
    });

    test("channels format messages with their own prefix", () =>
    {
        assertEqual(
            NotificationFactory.Create("email").Send("asha@example.com", "Order shipped"),
            "Email to asha@example.com: Order shipped"
        );
        assertEqual(
            NotificationFactory.Create("sms").Send("+91123", "OTP 42"),
            "SMS to +91123: OTP 42"
        );
        assertEqual(
            NotificationFactory.Create("push").Send("device-7", "Ping"),
            "Push to device-7: Ping"
        );
    });

    test("unknown or missing channels throw", () =>
    {
        assertThrows(() => NotificationFactory.Create("fax"));
        assertThrows(() => NotificationFactory.Create(null));
        assertThrows(() => NotificationFactory.Create(""));
    });
}`,
    solutionCode: `using System;

public interface INotification
{
    string Send(string to, string message);
}

public class EmailNotification : INotification
{
    public string Send(string to, string message)
    {
        return "Email to " + to + ": " + message;
    }
}

public class SmsNotification : INotification
{
    public string Send(string to, string message)
    {
        return "SMS to " + to + ": " + message;
    }
}

public class PushNotification : INotification
{
    public string Send(string to, string message)
    {
        return "Push to " + to + ": " + message;
    }
}

public class NotificationFactory
{
    public static INotification Create(string channel)
    {
        if (channel == "email") return new EmailNotification();
        if (channel == "sms") return new SmsNotification();
        if (channel == "push") return new PushNotification();
        throw new ArgumentException("Unsupported notification channel: " + channel);
    }
}`,
  },

  "decorator-coffee": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `public interface IDrink
{
    int Cost();
    string Description();
}

public class Coffee : IDrink
{
    public int Cost()
    {
        // TODO: return 100
        return 0;
    }

    public string Description()
    {
        // TODO: return "Coffee"
        return "";
    }
}

public class MilkDecorator : IDrink
{
    private readonly IDrink coffee;
    public MilkDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { /* TODO */ return 0; }
    public string Description() { /* TODO */ return ""; }
}

public class SugarDecorator : IDrink
{
    private readonly IDrink coffee;
    public SugarDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { /* TODO */ return 0; }
    public string Description() { /* TODO */ return ""; }
}

public class CaramelDecorator : IDrink
{
    private readonly IDrink coffee;
    public CaramelDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { /* TODO */ return 0; }
    public string Description() { /* TODO */ return ""; }
}`,
    testCode: `static void Main(string[] args)
{
    test("base coffee has base cost and description", () =>
    {
        IDrink coffee = new Coffee();
        assertEqual(coffee.Cost(), 100);
        assertEqual(coffee.Description(), "Coffee");
    });

    test("each decorator adds its cost and label", () =>
    {
        IDrink milk = new MilkDecorator(new Coffee());
        assertEqual(milk.Cost(), 120);
        assertEqual(milk.Description(), "Coffee + Milk");
        IDrink sugar = new SugarDecorator(new Coffee());
        assertEqual(sugar.Cost(), 110);
        assertEqual(sugar.Description(), "Coffee + Sugar");
        IDrink caramel = new CaramelDecorator(new Coffee());
        assertEqual(caramel.Cost(), 130);
        assertEqual(caramel.Description(), "Coffee + Caramel");
    });

    test("decorators stack in any order", () =>
    {
        IDrink first = new CaramelDecorator(
            new SugarDecorator(new MilkDecorator(new Coffee()))
        );
        assertEqual(first.Cost(), 160);
        assertEqual(first.Description(), "Coffee + Milk + Sugar + Caramel");

        IDrink second = new MilkDecorator(
            new CaramelDecorator(new SugarDecorator(new Coffee()))
        );
        assertEqual(second.Cost(), 160);
        assertEqual(second.Description(), "Coffee + Sugar + Caramel + Milk");
    });

    test("wrapping does not mutate the base coffee", () =>
    {
        IDrink baseDrink = new Coffee();
        IDrink decorated = new SugarDecorator(baseDrink);
        assertEqual(decorated.Cost(), 110);
        assertEqual(baseDrink.Cost(), 100);
        assertEqual(baseDrink.Description(), "Coffee");
    });
}`,
    solutionCode: `public interface IDrink
{
    int Cost();
    string Description();
}

public class Coffee : IDrink
{
    public int Cost() { return 100; }
    public string Description() { return "Coffee"; }
}

public class MilkDecorator : IDrink
{
    private readonly IDrink coffee;
    public MilkDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { return coffee.Cost() + 20; }
    public string Description() { return coffee.Description() + " + Milk"; }
}

public class SugarDecorator : IDrink
{
    private readonly IDrink coffee;
    public SugarDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { return coffee.Cost() + 10; }
    public string Description() { return coffee.Description() + " + Sugar"; }
}

public class CaramelDecorator : IDrink
{
    private readonly IDrink coffee;
    public CaramelDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { return coffee.Cost() + 30; }
    public string Description() { return coffee.Description() + " + Caramel"; }
}`,
  },

  "strategy-payment": {
    file: "Program.cs",
    note:
      "C# replaces duck typing with IPaymentStrategy. Tests add a custom implementation, and Money.Format keeps whole amounts free of trailing .0.",
    starterCode: `using System;
using System.Globalization;

public static class Money
{
    public static string Format(double amount)
    {
        return amount.ToString("0.##", CultureInfo.InvariantCulture);
    }
}

public interface IPaymentStrategy
{
    string Pay(double amount);
}

public class CardPayment : IPaymentStrategy
{
    public string Pay(double amount)
    {
        // TODO: return "Card paid <amount>"
        return "";
    }
}

public class UpiPayment : IPaymentStrategy
{
    public string Pay(double amount)
    {
        // TODO: return "UPI paid <amount>"
        return "";
    }
}

public class WalletPayment : IPaymentStrategy
{
    public double Balance { get; private set; }

    public WalletPayment(double balance)
    {
        if (!(balance >= 0)) throw new ArgumentException("Balance cannot be negative");
        Balance = balance;
    }

    public string Pay(double amount)
    {
        // TODO: check balance, deduct, return message with remaining balance.
        return "";
    }
}

public class Checkout
{
    private IPaymentStrategy strategy;

    public Checkout() : this(null) { }

    public Checkout(IPaymentStrategy strategy)
    {
        this.strategy = strategy;
    }

    public Checkout SetStrategy(IPaymentStrategy strategy)
    {
        // TODO: set strategy and return this.
        return this;
    }

    public string Pay(double amount)
    {
        // TODO: validate amount and strategy, then delegate.
        return "";
    }
}`,
    testCode: `class CryptoPayment : IPaymentStrategy
{
    public string Pay(double amount)
    {
        return "Crypto paid " + Money.Format(amount);
    }
}

static void Main(string[] args)
{
    test("card and UPI strategies format their messages", () =>
    {
        IPaymentStrategy card = new CardPayment();
        assertEqual(card.Pay(250), "Card paid 250");
        IPaymentStrategy upi = new UpiPayment();
        assertEqual(upi.Pay(99), "UPI paid 99");
    });

    test("checkout delegates to the current strategy", () =>
    {
        Checkout checkout = new Checkout(new CardPayment());
        assertEqual(checkout.Pay(100), "Card paid 100");
        Checkout chained = checkout.SetStrategy(new UpiPayment());
        assertTrue(object.ReferenceEquals(chained, checkout));
        assertEqual(checkout.Pay(150), "UPI paid 150");
    });

    test("wallet checks balance and deducts funds", () =>
    {
        WalletPayment wallet = new WalletPayment(100);
        assertEqual(wallet.Pay(40), "Wallet paid 40 (balance 60)");
        assertClose(wallet.Balance, 60);
        assertThrows(() => wallet.Pay(61));
        assertClose(wallet.Balance, 60);
        assertEqual(wallet.Pay(60), "Wallet paid 60 (balance 0)");
    });

    test("checkout accepts custom strategy implementations", () =>
    {
        IPaymentStrategy custom = new CryptoPayment();
        Checkout checkout = new Checkout(custom);
        assertEqual(checkout.Pay(500), "Crypto paid 500");
    });

    test("missing strategy and invalid amounts are rejected", () =>
    {
        assertThrows(() => new Checkout().Pay(10));
        Checkout checkout = new Checkout(new CardPayment());
        assertThrows(() => checkout.Pay(0));
        assertThrows(() => checkout.Pay(-5));
        assertThrows(() => checkout.Pay(double.NaN));
    });
}`,
    solutionCode: `using System;
using System.Globalization;

public static class Money
{
    public static string Format(double amount)
    {
        return amount.ToString("0.##", CultureInfo.InvariantCulture);
    }
}

public interface IPaymentStrategy
{
    string Pay(double amount);
}

public class CardPayment : IPaymentStrategy
{
    public string Pay(double amount)
    {
        return "Card paid " + Money.Format(amount);
    }
}

public class UpiPayment : IPaymentStrategy
{
    public string Pay(double amount)
    {
        return "UPI paid " + Money.Format(amount);
    }
}

public class WalletPayment : IPaymentStrategy
{
    public double Balance { get; private set; }

    public WalletPayment(double balance)
    {
        if (!(balance >= 0)) throw new ArgumentException("Balance cannot be negative");
        Balance = balance;
    }

    public string Pay(double amount)
    {
        if (amount > Balance) throw new InvalidOperationException("Insufficient wallet balance");
        Balance -= amount;
        return "Wallet paid " + Money.Format(amount) + " (balance " + Money.Format(Balance) + ")";
    }
}

public class Checkout
{
    private IPaymentStrategy strategy;

    public Checkout() : this(null) { }

    public Checkout(IPaymentStrategy strategy)
    {
        this.strategy = strategy;
    }

    public Checkout SetStrategy(IPaymentStrategy strategy)
    {
        this.strategy = strategy;
        return this;
    }

    public string Pay(double amount)
    {
        if (double.IsNaN(amount) || double.IsInfinity(amount) || amount <= 0)
            throw new ArgumentException("Amount must be a positive number");
        if (strategy == null) throw new InvalidOperationException("No payment strategy selected");
        return strategy.Pay(amount);
    }
}`,
  },

  "observer-event-bus": {
    file: "Program.cs",
    note:
      "C# uses the EventCallback delegate instead of a handler interface. Subscribe and Once return an Action used to unsubscribe.",
    starterCode: `using System;
using System.Collections.Generic;

public delegate void EventCallback(string payload);

public class EventBus
{
    private readonly Dictionary<string, List<EventCallback>> subscribers = new Dictionary<string, List<EventCallback>>();

    public Action Subscribe(string eventName, EventCallback handler)
    {
        // TODO: validate handler, register it, and return an unsubscribe Action.
        return null;
    }

    public Action Once(string eventName, EventCallback handler)
    {
        // TODO: register a one-shot handler and return an unsubscribe Action.
        return null;
    }

    public void Publish(string eventName, string payload)
    {
        // TODO: invoke handlers for eventName in subscription order.
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("subscribe and publish deliver payloads", () =>
    {
        EventBus bus = new EventBus();
        List<string> seen = new List<string>();
        bus.Subscribe("order", payload => seen.Add(payload));
        bus.Publish("order", "id=1");
        assertDeepEqual(seen, new List<string> { "id=1" });
    });

    test("multiple subscribers run in subscription order", () =>
    {
        EventBus bus = new EventBus();
        List<string> order = new List<string>();
        bus.Subscribe("tick", payload => order.Add("first"));
        bus.Subscribe("tick", payload => order.Add("second"));
        bus.Subscribe("tick", payload => order.Add("third"));
        bus.Publish("tick", null);
        assertDeepEqual(order, new List<string> { "first", "second", "third" });
    });

    test("unsubscribe stops future deliveries and is idempotent", () =>
    {
        EventBus bus = new EventBus();
        int count = 0;
        Action off = bus.Subscribe("news", payload => count++);
        bus.Publish("news", null);
        off();
        off();
        bus.Publish("news", null);
        assertEqual(count, 1);
    });

    test("topics are isolated and unknown topics are no-ops", () =>
    {
        EventBus bus = new EventBus();
        List<string> seen = new List<string>();
        bus.Subscribe("a", value => seen.Add("a:" + value));
        bus.Subscribe("b", value => seen.Add("b:" + value));
        bus.Publish("a", "1");
        bus.Publish("unknown", "0");
        bus.Publish("b", "2");
        assertDeepEqual(seen, new List<string> { "a:1", "b:2" });
    });

    test("once runs only on the first publish", () =>
    {
        EventBus bus = new EventBus();
        int count = 0;
        string received = null;
        bus.Once("ready", payload =>
        {
            count += 1;
            received = payload;
        });
        bus.Publish("ready", "go");
        bus.Publish("ready", "again");
        assertEqual(count, 1);
        assertEqual(received, "go");
    });

    test("once can be unsubscribed before firing", () =>
    {
        EventBus bus = new EventBus();
        bool called = false;
        Action off = bus.Once("ready", payload => { called = true; });
        off();
        bus.Publish("ready", null);
        assertEqual(called, false);
    });

    test("invalid handler is rejected", () =>
    {
        EventBus bus = new EventBus();
        assertThrows(() => bus.Subscribe("x", null));
        assertThrows(() => bus.Once("x", null));
    });
}`,
    solutionCode: `using System;
using System.Collections.Generic;

public delegate void EventCallback(string payload);

public class EventBus
{
    private readonly Dictionary<string, List<EventCallback>> subscribers = new Dictionary<string, List<EventCallback>>();

    private static void RequireHandler(EventCallback handler)
    {
        if (handler == null) throw new ArgumentException("Handler must be a function");
    }

    private void Remove(string eventName, EventCallback handler)
    {
        List<EventCallback> handlers;
        if (!subscribers.TryGetValue(eventName, out handlers)) return;
        handlers.Remove(handler);
        if (handlers.Count == 0) subscribers.Remove(eventName);
    }

    public Action Subscribe(string eventName, EventCallback handler)
    {
        RequireHandler(handler);
        List<EventCallback> handlers;
        if (!subscribers.TryGetValue(eventName, out handlers))
        {
            handlers = new List<EventCallback>();
            subscribers[eventName] = handlers;
        }
        handlers.Add(handler);
        return delegate { Remove(eventName, handler); };
    }

    public Action Once(string eventName, EventCallback handler)
    {
        RequireHandler(handler);
        EventCallback wrapper = null;
        wrapper = delegate(string payload)
        {
            Remove(eventName, wrapper);
            handler(payload);
        };
        return Subscribe(eventName, wrapper);
    }

    public void Publish(string eventName, string payload)
    {
        List<EventCallback> handlers;
        if (!subscribers.TryGetValue(eventName, out handlers) || handlers.Count == 0) return;
        foreach (EventCallback handler in new List<EventCallback>(handlers))
            handler(payload);
    }
}`,
  },
};
