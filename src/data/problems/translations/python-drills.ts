import type { CodeVariant } from "../../../types";

const NOTE =
  "Python uses snake_case methods and callable handlers. The test harness is appended to the same file.";

export const pythonDrills: Record<string, CodeVariant> = {
  "singleton-logger": {
    file: "solution.py",
    note: NOTE,
    starterCode: `class Logger:
    _instance = None

    def __init__(self):
        # TODO: initialize storage
        self._logs = []

    @classmethod
    def get_instance(cls):
        # TODO: lazily create and return the single shared Logger instance.
        return None

    def log(self, level, message):
        # TODO: append {"level": level, "message": message} in order.
        pass

    def get_logs(self):
        # TODO: return a defensive copy of stored logs.
        return []`,
    testCode: `@test("getInstance always returns the same object")
def _():
    a = Logger.get_instance()
    b = Logger.get_instance()
    assert_true(isinstance(a, Logger))
    assert_equal(a is b, True)


@test("log stores entries in order")
def _():
    logger = Logger.get_instance()
    before = len(logger.get_logs())
    logger.log("INFO", "started")
    logger.log("ERROR", "failed")
    assert_deep_equal(logger.get_logs()[before:], [
        {"level": "INFO", "message": "started"},
        {"level": "ERROR", "message": "failed"},
    ])


@test("getLogs returns a defensive copy")
def _():
    logger = Logger.get_instance()
    logger.log("INFO", "one")
    before = len(logger.get_logs())
    copy = logger.get_logs()
    copy.append({"level": "INFO", "message": "injected"})
    assert_equal(len(logger.get_logs()), before)`,
    solutionCode: `class Logger:
    _instance = None

    def __init__(self):
        self._logs = []

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def log(self, level, message):
        self._logs.append({"level": level, "message": message})

    def get_logs(self):
        return [dict(entry) for entry in self._logs]`,
  },

  "builder-pizza": {
    file: "solution.py",
    note: NOTE,
    starterCode: `class Pizza:
    def __init__(self, size, toppings):
        self.size = size
        self.toppings = tuple(toppings)


class PizzaBuilder:
    def __init__(self):
        # TODO: default size "medium", empty toppings
        pass

    def size(self, value):
        # TODO: validate and set; return self
        pass

    def add_topping(self, name):
        # TODO: validate, append; return self
        pass

    def build(self):
        # TODO: require at least one topping; return a new Pizza
        pass`,
    testCode: `@test("defaults produce a medium pizza with one topping")
def _():
    pizza = PizzaBuilder().add_topping("cheese").build()
    assert_true(isinstance(pizza, Pizza))
    assert_equal(pizza.size, "medium")
    assert_deep_equal(list(pizza.toppings), ["cheese"])


@test("builder methods chain and accumulate toppings in order")
def _():
    builder = PizzaBuilder()
    returned = builder.size("large")
    assert_equal(returned is builder, True)
    pizza = (
        builder.add_topping("olives")
        .add_topping("basil")
        .add_topping("chili")
        .build()
    )
    assert_equal(pizza.size, "large")
    assert_deep_equal(list(pizza.toppings), ["olives", "basil", "chili"])


@test("build without toppings throws")
def _():
    assert_throws(lambda: PizzaBuilder().build())
    assert_throws(lambda: PizzaBuilder().size("small").build())


@test("invalid size and topping names are rejected")
def _():
    assert_throws(lambda: PizzaBuilder().size(""))
    assert_throws(lambda: PizzaBuilder().size("   "))
    assert_throws(lambda: PizzaBuilder().add_topping(""))


@test("built pizza is unaffected by later builder mutations")
def _():
    builder = PizzaBuilder().add_topping("cheese")
    pizza = builder.build()
    builder.add_topping("mushroom")
    assert_deep_equal(list(pizza.toppings), ["cheese"])
    assert_equal(isinstance(pizza.toppings, tuple), True)`,
    solutionCode: `class Pizza:
    def __init__(self, size, toppings):
        self.size = size
        self.toppings = tuple(toppings)


class PizzaBuilder:
    def __init__(self):
        self._size = "medium"
        self._toppings = []

    def size(self, value):
        if not isinstance(value, str) or value.strip() == "":
            raise ValueError("Pizza size is required")
        self._size = value.strip()
        return self

    def add_topping(self, name):
        if not isinstance(name, str) or name.strip() == "":
            raise ValueError("Topping name is required")
        self._toppings.append(name.strip())
        return self

    def build(self):
        if not self._toppings:
            raise ValueError("At least one topping is required")
        return Pizza(self._size, self._toppings)`,
  },

  "factory-notification": {
    file: "solution.py",
    note: NOTE,
    starterCode: `class EmailNotification:
    def send(self, to, message):
        # TODO: return "Email to <to>: <message>"
        pass


class SmsNotification:
    def send(self, to, message):
        # TODO: return "SMS to <to>: <message>"
        pass


class PushNotification:
    def send(self, to, message):
        # TODO: return "Push to <to>: <message>"
        pass


class NotificationFactory:
    @staticmethod
    def create(channel=None):
        # TODO: return matching notifier or raise for unknown channel
        pass`,
    testCode: `@test("factory creates the correct concrete channel")
def _():
    assert_true(isinstance(NotificationFactory.create("email"), EmailNotification))
    assert_true(isinstance(NotificationFactory.create("sms"), SmsNotification))
    assert_true(isinstance(NotificationFactory.create("push"), PushNotification))


@test("channels format messages with their own prefix")
def _():
    to = "asha@example.com"
    assert_equal(
        NotificationFactory.create("email").send(to, "Order shipped"),
        "Email to asha@example.com: Order shipped",
    )
    assert_equal(
        NotificationFactory.create("sms").send("+91123", "OTP 42"),
        "SMS to +91123: OTP 42",
    )
    assert_equal(
        NotificationFactory.create("push").send("device-7", "Ping"),
        "Push to device-7: Ping",
    )


@test("unknown or missing channels throw")
def _():
    assert_throws(lambda: NotificationFactory.create("fax"))
    assert_throws(lambda: NotificationFactory.create())
    assert_throws(lambda: NotificationFactory.create(""))`,
    solutionCode: `class EmailNotification:
    def send(self, to, message):
        return "Email to " + to + ": " + message


class SmsNotification:
    def send(self, to, message):
        return "SMS to " + to + ": " + message


class PushNotification:
    def send(self, to, message):
        return "Push to " + to + ": " + message


class NotificationFactory:
    @staticmethod
    def create(channel=None):
        if channel == "email":
            return EmailNotification()
        if channel == "sms":
            return SmsNotification()
        if channel == "push":
            return PushNotification()
        raise ValueError(f"Unsupported notification channel: {channel}")`,
  },

  "decorator-coffee": {
    file: "solution.py",
    note: NOTE,
    starterCode: `class Coffee:
    def cost(self):
        # TODO: return 100
        return 0

    def description(self):
        # TODO: return "Coffee"
        return ""


class MilkDecorator:
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        # TODO
        return 0

    def description(self):
        # TODO
        return ""


class SugarDecorator:
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        # TODO
        return 0

    def description(self):
        # TODO
        return ""


class CaramelDecorator:
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        # TODO
        return 0

    def description(self):
        # TODO
        return ""`,
    testCode: `@test("base coffee has base cost and description")
def _():
    coffee = Coffee()
    assert_equal(coffee.cost(), 100)
    assert_equal(coffee.description(), "Coffee")


@test("each decorator adds its cost and label")
def _():
    milk = MilkDecorator(Coffee())
    assert_equal(milk.cost(), 120)
    assert_equal(milk.description(), "Coffee + Milk")
    sugar = SugarDecorator(Coffee())
    assert_equal(sugar.cost(), 110)
    assert_equal(sugar.description(), "Coffee + Sugar")
    caramel = CaramelDecorator(Coffee())
    assert_equal(caramel.cost(), 130)
    assert_equal(caramel.description(), "Coffee + Caramel")


@test("decorators stack in any order")
def _():
    first = CaramelDecorator(SugarDecorator(MilkDecorator(Coffee())))
    assert_equal(first.cost(), 160)
    assert_equal(first.description(), "Coffee + Milk + Sugar + Caramel")

    second = MilkDecorator(CaramelDecorator(SugarDecorator(Coffee())))
    assert_equal(second.cost(), 160)
    assert_equal(second.description(), "Coffee + Sugar + Caramel + Milk")


@test("wrapping does not mutate the base coffee")
def _():
    base = Coffee()
    decorated = SugarDecorator(base)
    assert_equal(decorated.cost(), 110)
    assert_equal(base.cost(), 100)
    assert_equal(base.description(), "Coffee")`,
    solutionCode: `class Coffee:
    def cost(self):
        return 100

    def description(self):
        return "Coffee"


class MilkDecorator:
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        return self.coffee.cost() + 20

    def description(self):
        return self.coffee.description() + " + Milk"


class SugarDecorator:
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        return self.coffee.cost() + 10

    def description(self):
        return self.coffee.description() + " + Sugar"


class CaramelDecorator:
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        return self.coffee.cost() + 30

    def description(self):
        return self.coffee.description() + " + Caramel"`,
  },

  "strategy-payment": {
    file: "solution.py",
    note: NOTE,
    starterCode: `import math


class CardPayment:
    def pay(self, amount):
        # TODO: return "Card paid <amount>"
        pass


class UpiPayment:
    def pay(self, amount):
        # TODO: return "UPI paid <amount>"
        pass


class WalletPayment:
    def __init__(self, balance):
        self.balance = balance

    def pay(self, amount):
        # TODO: check balance, deduct, return message with remaining balance
        pass


class Checkout:
    def __init__(self, strategy=None):
        self.strategy = strategy

    def set_strategy(self, strategy):
        # TODO: set strategy and return self
        pass

    def pay(self, amount):
        # TODO: validate amount and strategy, then delegate
        pass`,
    testCode: `@test("card and UPI strategies format their messages")
def _():
    card = CardPayment()
    assert_equal(card.pay(250), "Card paid 250")
    upi = UpiPayment()
    assert_equal(upi.pay(99), "UPI paid 99")


@test("checkout delegates to the current strategy")
def _():
    checkout = Checkout(CardPayment())
    assert_equal(checkout.pay(100), "Card paid 100")
    chained = checkout.set_strategy(UpiPayment())
    assert_equal(chained is checkout, True)
    assert_equal(checkout.pay(150), "UPI paid 150")


@test("wallet checks balance and deducts funds")
def _():
    wallet = WalletPayment(100)
    assert_equal(wallet.pay(40), "Wallet paid 40 (balance 60)")
    assert_equal(wallet.balance, 60)
    assert_throws(lambda: wallet.pay(61))
    assert_equal(wallet.balance, 60)
    assert_equal(wallet.pay(60), "Wallet paid 60 (balance 0)")


@test("checkout accepts custom duck-typed strategies")
def _():
    class CryptoPayment:
        def pay(self, amount):
            return "Crypto paid " + str(amount)

    checkout = Checkout(CryptoPayment())
    assert_equal(checkout.pay(500), "Crypto paid 500")


@test("missing strategy and invalid amounts are rejected")
def _():
    assert_throws(lambda: Checkout().pay(10))
    checkout = Checkout(CardPayment())
    assert_throws(lambda: checkout.pay(0))
    assert_throws(lambda: checkout.pay(-5))`,
    solutionCode: `import math


class CardPayment:
    def pay(self, amount):
        return "Card paid " + str(amount)


class UpiPayment:
    def pay(self, amount):
        return "UPI paid " + str(amount)


class WalletPayment:
    def __init__(self, balance):
        if not (balance >= 0):
            raise ValueError("Balance cannot be negative")
        self.balance = balance

    def pay(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient wallet balance")
        self.balance -= amount
        return f"Wallet paid {amount} (balance {self.balance})"


class Checkout:
    def __init__(self, strategy=None):
        self.strategy = strategy

    def set_strategy(self, strategy):
        self.strategy = strategy
        return self

    def pay(self, amount):
        if (
            not isinstance(amount, (int, float))
            or isinstance(amount, bool)
            or not math.isfinite(amount)
            or amount <= 0
        ):
            raise ValueError("Amount must be a positive number")
        if self.strategy is None:
            raise ValueError("No payment strategy selected")
        return self.strategy.pay(amount)`,
  },

  "observer-event-bus": {
    file: "solution.py",
    note: NOTE,
    starterCode: `class EventBus:
    def __init__(self):
        # TODO: initialize subscriber storage
        pass

    def subscribe(self, event, handler):
        # TODO: validate, register, return an unsubscribe function
        pass

    def once(self, event, handler):
        # TODO: register a one-shot handler and return an unsubscribe function
        pass

    def publish(self, event, payload=None):
        # TODO: invoke handlers for event in subscription order
        pass`,
    testCode: `@test("subscribe and publish deliver payloads")
def _():
    bus = EventBus()
    seen = []
    bus.subscribe("order", lambda payload: seen.append(payload))
    bus.publish("order", {"id": 1})
    assert_deep_equal(seen, [{"id": 1}])


@test("multiple subscribers run in subscription order")
def _():
    bus = EventBus()
    order = []
    bus.subscribe("tick", lambda payload: order.append("first"))
    bus.subscribe("tick", lambda payload: order.append("second"))
    bus.subscribe("tick", lambda payload: order.append("third"))
    bus.publish("tick", None)
    assert_deep_equal(order, ["first", "second", "third"])


@test("unsubscribe stops future deliveries and is idempotent")
def _():
    bus = EventBus()
    count = [0]
    off = bus.subscribe("news", lambda payload: count.__setitem__(0, count[0] + 1))
    bus.publish("news")
    off()
    off()
    bus.publish("news")
    assert_equal(count[0], 1)


@test("topics are isolated and unknown topics are no-ops")
def _():
    bus = EventBus()
    seen = []
    bus.subscribe("a", lambda value: seen.append("a:" + str(value)))
    bus.subscribe("b", lambda value: seen.append("b:" + str(value)))
    bus.publish("a", 1)
    bus.publish("unknown", 0)
    bus.publish("b", 2)
    assert_deep_equal(seen, ["a:1", "b:2"])


@test("once runs only on the first publish")
def _():
    bus = EventBus()
    count = [0]

    def handler(payload):
        count[0] += 1
        assert_equal(payload, "go")

    bus.once("ready", handler)
    bus.publish("ready", "go")
    bus.publish("ready", "again")
    assert_equal(count[0], 1)


@test("once can be unsubscribed before firing")
def _():
    bus = EventBus()
    called = [False]
    off = bus.once("ready", lambda payload: called.__setitem__(0, True))
    off()
    bus.publish("ready")
    assert_equal(called[0], False)


@test("invalid handler is rejected")
def _():
    bus = EventBus()
    assert_throws(lambda: bus.subscribe("x", "not a function"))
    assert_throws(lambda: bus.once("x", None))`,
    solutionCode: `class EventBus:
    def __init__(self):
        self._subscribers = {}

    def _require_handler(self, handler):
        if not callable(handler):
            raise TypeError("Handler must be callable")

    def _remove(self, event, handler):
        handlers = self._subscribers.get(event)
        if not handlers:
            return
        if handler in handlers:
            handlers.remove(handler)
        if not handlers:
            self._subscribers.pop(event, None)

    def subscribe(self, event, handler):
        self._require_handler(handler)
        self._subscribers.setdefault(event, []).append(handler)
        return lambda: self._remove(event, handler)

    def once(self, event, handler):
        self._require_handler(handler)

        def wrapper(payload):
            self._remove(event, wrapper)
            handler(payload)

        return self.subscribe(event, wrapper)

    def publish(self, event, payload=None):
        handlers = self._subscribers.get(event)
        if not handlers:
            return
        for handler in list(handlers):
            handler(payload)`,
  },
};
