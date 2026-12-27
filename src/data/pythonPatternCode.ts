export const pythonPatternCode: Record<string, string> = {
  singleton: `import threading


class Logger:
    _instance = None
    _lock = threading.Lock()

    def __init__(self):
        raise RuntimeError("Use Logger.get_instance()")

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = cls.__new__(cls)
                    cls._instance._lines = []
        return cls._instance

    def log(self, message):
        self._lines.append(message)

    def history(self):
        return list(self._lines)`,
  builder: `class Pizza:
    def __init__(self, size, toppings):
        self.size = size
        self.toppings = toppings


class PizzaBuilder:
    def __init__(self):
        self._size = "medium"
        self._toppings = []

    def size(self, value):
        self._size = value
        return self

    def add_topping(self, name):
        self._toppings.append(name)
        return self

    def build(self):
        if not self._toppings:
            raise ValueError("Pizza needs at least one topping")
        return Pizza(self._size, list(self._toppings))`,
  "factory-method": `from abc import ABC, abstractmethod


class Notification(ABC):
    @abstractmethod
    def send(self, to, message): ...


class EmailNotification(Notification):
    def send(self, to, message):
        return "EMAIL:" + to + ":" + message


class SmsNotification(Notification):
    def send(self, to, message):
        return "SMS:" + to + ":" + message


class NotificationFactory:
    @staticmethod
    def create(channel):
        if channel == "email":
            return EmailNotification()
        if channel == "sms":
            return SmsNotification()
        raise ValueError("Unsupported channel: " + channel)`,
  "abstract-factory": `from abc import ABC, abstractmethod


class Button(ABC):
    @abstractmethod
    def render(self): ...


class Checkbox(ABC):
    @abstractmethod
    def render(self): ...


class UIFactory(ABC):
    @abstractmethod
    def create_button(self): ...

    @abstractmethod
    def create_checkbox(self): ...


class LightButton(Button):
    def render(self):
        return "light button"


class LightCheckbox(Checkbox):
    def render(self):
        return "light checkbox"


class DarkButton(Button):
    def render(self):
        return "dark button"


class DarkCheckbox(Checkbox):
    def render(self):
        return "dark checkbox"


class LightFactory(UIFactory):
    def create_button(self):
        return LightButton()

    def create_checkbox(self):
        return LightCheckbox()


class DarkFactory(UIFactory):
    def create_button(self):
        return DarkButton()

    def create_checkbox(self):
        return DarkCheckbox()


class FormRenderer:
    @staticmethod
    def render_form(factory):
        return [factory.create_button().render(), factory.create_checkbox().render()]`,
  prototype: `class EmailTemplate:
    def __init__(self, subject, body):
        self.subject = subject
        self.body = body

    def clone(self):
        return EmailTemplate(self.subject, self.body)


if __name__ == "__main__":
    welcome = EmailTemplate("Welcome", "Hello {name}")
    personal = welcome.clone()
    personal.body = "Hello Asha"`,
  adapter: `class LegacyPaypal:
    def make_payment(self, cents):
        return "paid " + str(cents) + " cents via legacy"


class PaypalAdapter:
    def __init__(self, legacy):
        self._legacy = legacy

    def charge(self, amount):
        return self._legacy.make_payment(round(amount * 100))`,
  decorator: `from abc import ABC, abstractmethod


class Coffee(ABC):
    @abstractmethod
    def cost(self): ...

    @abstractmethod
    def description(self): ...


class BasicCoffee(Coffee):
    def cost(self):
        return 100

    def description(self):
        return "Coffee"


class MilkDecorator(Coffee):
    def __init__(self, inner):
        self._inner = inner

    def cost(self):
        return self._inner.cost() + 20

    def description(self):
        return self._inner.description() + " + Milk"


class SugarDecorator(Coffee):
    def __init__(self, inner):
        self._inner = inner

    def cost(self):
        return self._inner.cost() + 10

    def description(self):
        return self._inner.description() + " + Sugar"


if __name__ == "__main__":
    order = SugarDecorator(MilkDecorator(BasicCoffee()))
    print(order.cost())`,
  facade: `class Lights:
    def dim(self):
        return "lights dimmed"


class Projector:
    def on(self):
        return "projector on"


class Screen:
    def lower(self):
        return "screen lowered"


class HomeTheaterFacade:
    def __init__(self):
        self._lights = Lights()
        self._projector = Projector()
        self._screen = Screen()

    def watch_movie(self):
        return [self._lights.dim(), self._screen.lower(), self._projector.on()]`,
  composite: `from abc import ABC, abstractmethod


class Node(ABC):
    @abstractmethod
    def total_size(self): ...


class FileItem(Node):
    def __init__(self, size):
        self._size = size

    def total_size(self):
        return self._size


class Folder(Node):
    def __init__(self):
        self._children = []

    def add(self, child):
        self._children.append(child)
        return self

    def total_size(self):
        return sum(child.total_size() for child in self._children)`,
  proxy: `class RealImage:
    def __init__(self, url):
        self._url = url

    def load(self):
        return "loaded " + self._url


class ImageProxy:
    def __init__(self, url):
        self._url = url
        self._real = None

    def load(self):
        if self._real is None:
            self._real = RealImage(self._url)
        return self._real.load()`,
  bridge: `from abc import ABC, abstractmethod


class Device(ABC):
    @abstractmethod
    def turn_on(self): ...

    @abstractmethod
    def set_channel(self, channel): ...


class TV(Device):
    def turn_on(self):
        return "TV on"

    def set_channel(self, channel):
        return "TV channel " + str(channel)


class Remote:
    def __init__(self, device):
        self._device = device

    def toggle_power(self):
        return self._device.turn_on()


class AdvancedRemote(Remote):
    def set_channel(self, channel):
        return self._device.set_channel(channel)`,
  flyweight: `class Glyph:
    def __init__(self, ch, font):
        self.ch = ch
        self.font = font


class GlyphFactory:
    _cache = {}

    @classmethod
    def get(cls, ch, font):
        key = ch + "|" + font
        if key not in cls._cache:
            cls._cache[key] = Glyph(ch, font)
        return cls._cache[key]`,
  strategy: `from abc import ABC, abstractmethod


class PricingStrategy(ABC):
    @abstractmethod
    def price(self, hours): ...


class FlatPricing(PricingStrategy):
    def price(self, hours):
        return 50


class HourlyPricing(PricingStrategy):
    def __init__(self, rate):
        self._rate = rate

    def price(self, hours):
        return max(1, hours) * self._rate


class TicketCounter:
    def __init__(self, strategy):
        self._strategy = strategy

    def set_strategy(self, strategy):
        self._strategy = strategy

    def total(self, hours):
        return self._strategy.price(hours)`,
  observer: `from abc import ABC, abstractmethod


class Handler(ABC):
    @abstractmethod
    def handle(self, payload): ...


class EventBus:
    def __init__(self):
        self._subscribers = {}

    def subscribe(self, event, handler):
        self._subscribers.setdefault(event, []).append(handler)

        def unsubscribe():
            handlers = self._subscribers.get(event)
            if handlers is not None and handler in handlers:
                handlers.remove(handler)

        return unsubscribe

    def publish(self, event, payload):
        for handler in list(self._subscribers.get(event, [])):
            handler.handle(payload)`,
  iterator: `class PlaylistIterator:
    def __init__(self, songs):
        self._songs = songs
        self._index = 0

    def has_next(self):
        return self._index < len(self._songs)

    def next(self):
        if not self.has_next():
            raise StopIteration("No more songs")
        song = self._songs[self._index]
        self._index += 1
        return song

    def __iter__(self):
        return self

    def __next__(self):
        return self.next()`,
  command: `from abc import ABC, abstractmethod


class Command(ABC):
    @abstractmethod
    def execute(self): ...

    @abstractmethod
    def undo(self): ...


class AddItemCommand(Command):
    def __init__(self, cart, item):
        self._cart = cart
        self._item = item

    def execute(self):
        self._cart.append(self._item)

    def undo(self):
        if self._item in self._cart:
            self._cart.remove(self._item)


class CommandInvoker:
    def __init__(self):
        self._history = []

    def run(self, command):
        command.execute()
        self._history.append(command)

    def undo(self):
        if self._history:
            self._history.pop().undo()`,
  state: `from abc import ABC, abstractmethod


class State(ABC):
    @abstractmethod
    def insert_money(self, machine): ...

    @abstractmethod
    def select_item(self, machine): ...


class IdleState(State):
    def insert_money(self, machine):
        machine.set_state(PaidState())

    def select_item(self, machine):
        raise RuntimeError("Insert money first")


class PaidState(State):
    def insert_money(self, machine):
        raise RuntimeError("Already paid")

    def select_item(self, machine):
        machine.set_state(IdleState())
        return "dispensed"


class VendingMachine:
    def __init__(self):
        self._state = IdleState()

    def set_state(self, state):
        self._state = state

    def insert_money(self):
        self._state.insert_money(self)

    def select_item(self):
        return self._state.select_item(self)`,
  "template-method": `from abc import ABC, abstractmethod


class ReportGenerator(ABC):
    def generate(self, data):
        return self.header() + "\\n" + self.format(self.transform(data))

    def header(self):
        return "Report"

    def transform(self, data):
        return data

    @abstractmethod
    def format(self, rows): ...


class CsvReport(ReportGenerator):
    def format(self, rows):
        return "\\n".join(",".join(row) for row in rows)`,
  "chain-of-responsibility": `class Handler:
    def __init__(self, next_handler=None):
        self._next = next_handler

    def handle(self, level, message):
        if self._next is not None:
            return self._next.handle(level, message)
        return "unhandled"


class InfoHandler(Handler):
    def handle(self, level, message):
        if level == "info":
            return "INFO: " + message
        return super().handle(level, message)


class ErrorHandler(Handler):
    def handle(self, level, message):
        if level == "error":
            return "ERROR: " + message
        return super().handle(level, message)`,
  mediator: `class ChatRoom:
    def __init__(self):
        self._users = set()

    def join(self, user):
        self._users.add(user)
        user.room = self

    def broadcast(self, sender, message):
        for user in self._users:
            if user is not sender:
                user.receive(sender.name, message)


class User:
    def __init__(self, name):
        self.name = name
        self.inbox = []
        self.room = None

    def send(self, message):
        self.room.broadcast(self, message)

    def receive(self, from_user, message):
        self.inbox.append(from_user + ": " + message)`,
  memento: `from dataclasses import dataclass


@dataclass(frozen=True)
class Memento:
    text: str


class Editor:
    def __init__(self):
        self._text = ""

    @property
    def text(self):
        return self._text

    def type(self, value):
        self._text += value

    def save(self):
        return Memento(self._text)

    def restore(self, memento):
        self._text = memento.text


class History:
    def __init__(self):
        self._stack = []

    def push(self, memento):
        self._stack.append(memento)

    def pop(self):
        return self._stack.pop()`,
  visitor: `import math
from abc import ABC, abstractmethod


class Visitor(ABC):
    @abstractmethod
    def visit_circle(self, circle): ...

    @abstractmethod
    def visit_square(self, square): ...


class Circle:
    def __init__(self, radius):
        self.radius = radius

    def accept(self, visitor):
        return visitor.visit_circle(self)


class Square:
    def __init__(self, side):
        self.side = side

    def accept(self, visitor):
        return visitor.visit_square(self)


class AreaVisitor(Visitor):
    def visit_circle(self, circle):
        return math.pi * circle.radius * circle.radius

    def visit_square(self, square):
        return square.side * square.side`,
};
