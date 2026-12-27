export const pythonLessonCode: Record<string, string[]> = {
  "design-process": [
    `class ParkingLot:
    def __init__(self, levels):
        self.levels = levels
        self.active_tickets = {}

    def park(self, vehicle):
        if vehicle.plate in self.active_tickets:
            raise RuntimeError("Vehicle already parked")
        spot = self.find_available_spot(vehicle.type)
        if spot is None:
            raise RuntimeError("Lot full for this vehicle type")
        spot.occupy(vehicle)
        ticket = Ticket(vehicle, spot)
        self.active_tickets[vehicle.plate] = ticket
        return ticket`,
  ],

  "abstraction-interfaces": [
    `from abc import ABC, abstractmethod

class NotificationChannel(ABC):
    @abstractmethod
    def send(self, recipient, message):
        ...

class EmailChannel(NotificationChannel):
    def send(self, recipient, message):
        return f"EMAIL to {recipient}: {message}"

class SmsChannel(NotificationChannel):
    def send(self, recipient, message):
        return f"SMS to {recipient}: {message}"

class NotificationService:
    def __init__(self, channel):
        self.channel = channel

    def notify(self, user, message):
        return self.channel.send(user, message)`,
    `class Checkout:
    def pay_with_paypal(self, amount):
        PaypalGateway().charge(amount)`,
    `class Checkout:
    def __init__(self, payment_gateway):
        self.payment_gateway = payment_gateway

    def pay(self, amount):
        return self.payment_gateway.charge(amount)`,
  ],

  "classes-objects": [
    `class BankAccount:
    def __init__(self, account_number, owner):
        self.account_number = account_number
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise RuntimeError("Insufficient funds")
        self.balance -= amount

    def get_balance(self):
        return self.balance`,
    `from enum import Enum

class GameStatus(Enum):
    IN_PROGRESS = "IN_PROGRESS"
    WINNER_X = "WINNER_X"
    WINNER_O = "WINNER_O"
    DRAW = "DRAW"`,
  ],

  encapsulation: [
    `class BankAccount:
    def __init__(self):
        self.balance = 0

class Demo:
    @staticmethod
    def main():
        account = BankAccount()
        account.balance = -500  # invariant broken`,
    `class BankAccount:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        if not (amount > 0):
            raise ValueError("Amount must be positive")
        self._balance += amount

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Amount must be positive")
        if amount > self._balance:
            raise RuntimeError("Insufficient funds")
        self._balance -= amount

    def get_balance(self):
        return self._balance`,
  ],

  inheritance: [
    `class Account:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        self._balance += amount

    def get_balance(self):
        return self._balance

    def withdraw(self, amount):
        if amount > self._balance:
            raise RuntimeError("Insufficient funds")
        self._balance -= amount

class SavingsAccount(Account):
    def withdraw(self, amount):
        if amount > self.get_balance():
            raise RuntimeError("Insufficient funds")
        super().withdraw(amount)
        self._record_withdrawal()

    def _record_withdrawal(self):
        # hook for withdrawal limits, statements, etc.
        pass`,
    `class Bird:
    def fly(self):
        return "flying"

class Penguin(Bird):
    pass
# Penguin inherits fly(), but penguins cannot fly.`,
    `class Car:
    def __init__(self, engine):
        self.engine = engine

    def start(self):
        return self.engine.ignite()`,
  ],

  polymorphism: [
    `import math
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return math.pi * self.radius * self.radius

class AreaCalculator:
    @staticmethod
    def total_area(shapes):
        return sum(shape.area() for shape in shapes)`,
    `class Pricing:
    # brittle: every new type edits this method
    @staticmethod
    def price(vehicle):
        if vehicle.get_type() == "CAR":
            return 20
        if vehicle.get_type() == "BIKE":
            return 10
        raise ValueError("Unknown vehicle")`,
  ],

  "behavioral-patterns": [
    `class CardPayment:
    def pay(self, amount):
        return f"paid {amount} with card"

class UpiPayment:
    def pay(self, amount):
        return f"paid {amount} with UPI"

class Checkout:
    def __init__(self, strategy):
        self.strategy = strategy

    def set_strategy(self, strategy):
        self.strategy = strategy

    def pay(self, amount):
        return self.strategy.pay(amount)`,
    `class EventBus:
    def __init__(self):
        self.subscribers = {}

    def subscribe(self, event, handler):
        self.subscribers.setdefault(event, set()).add(handler)

        def unsubscribe():
            self.subscribers[event].discard(handler)

        return unsubscribe

    def publish(self, event, payload):
        for handler in list(self.subscribers.get(event, ())):
            handler(payload)`,
    `class Command:
    def execute(self):
        raise NotImplementedError

    def undo(self):
        raise NotImplementedError

class AddItemCommand(Command):
    def __init__(self, cart, item):
        self.cart = cart
        self.item = item

    def execute(self):
        self.cart.add(self.item)

    def undo(self):
        self.cart.remove(self.item.id)

class CommandInvoker:
    def __init__(self):
        self.history = []

    def run(self, command):
        command.execute()
        self.history.append(command)

    def undo(self):
        if self.history:
            self.history.pop().undo()`,
    `class IdleState:
    def insert_money(self, machine):
        machine.set_state(PaidState())

    def select_item(self):
        raise RuntimeError("Insert money first")

class PaidState:
    def select_item(self, machine):
        return "dispensed"

    def insert_money(self):
        raise RuntimeError("Already paid")`,
  ],

  "creational-patterns": [
    `class Notification:
    def send(self, to, message):
        raise NotImplementedError

class NotificationFactory:
    @staticmethod
    def create(channel):
        if channel == "email":
            return EmailNotification()
        if channel == "sms":
            return SmsNotification()
        raise ValueError("Unsupported channel: " + channel)

class EmailNotification(Notification):
    def send(self, to, message):
        return f"Email to {to}: {message}"

class SmsNotification(Notification):
    def send(self, to, message):
        return f"SMS to {to}: {message}"`,
    `class PizzaBuilder:
    def __init__(self):
        self.toppings = []
        self._size = "medium"

    def size(self, value):
        self._size = value
        return self

    def add_topping(self, t):
        self.toppings.append(t)
        return self

    def build(self):
        if not self.toppings:
            raise RuntimeError("Add at least one topping")
        return Pizza(self._size, list(self.toppings))`,
    `base_template = EmailTemplate("Welcome", "Hello {name}")
personalised = base_template.clone()
personalised.set_body("Hello Asha")`,
    `class Logger:
    _instance = None

    def __init__(self):
        if Logger._instance is not None:
            raise RuntimeError("Use Logger.get_instance()")

    @staticmethod
    def get_instance():
        if Logger._instance is None:
            Logger._instance = Logger()
        return Logger._instance

    def log(self, message):
        print(message)`,
  ],

  "structural-patterns": [
    `class LegacyPaypal:
    def make_payment(self, cents):
        return f"paid {cents} cents via legacy paypal"

class PaypalAdapter:
    def __init__(self, legacy):
        self.legacy = legacy

    def charge(self, amount):
        return self.legacy.make_payment(amount * 100)`,
    `class Drink:
    def cost(self):
        raise NotImplementedError

    def description(self):
        raise NotImplementedError

class Coffee(Drink):
    def cost(self):
        return 100

    def description(self):
        return "Coffee"

class MilkDecorator(Drink):
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        return self.coffee.cost() + 20

    def description(self):
        return self.coffee.description() + " + Milk"

class SugarDecorator(Drink):
    def __init__(self, coffee):
        self.coffee = coffee

    def cost(self):
        return self.coffee.cost() + 10

    def description(self):
        return self.coffee.description() + " + Sugar"`,
    `class HomeTheaterFacade:
    def __init__(self, screen, projector, lights):
        self.screen = screen
        self.projector = projector
        self.lights = lights

    def watch_movie(self):
        self.lights.dim()
        self.screen.lower()
        self.projector.on()`,
    `class Node:
    def total_size(self):
        raise NotImplementedError

class File(Node):
    def __init__(self, name, size):
        self.name = name
        self.size = size

    def total_size(self):
        return self.size

class Folder(Node):
    def __init__(self, name, children):
        self.name = name
        self.children = list(children)

    def add(self, child):
        self.children.append(child)

    def total_size(self):
        return sum(child.total_size() for child in self.children)`,
    `class RealImage:
    def __init__(self, url):
        self.url = url
        self.loaded = False

    def load(self):
        self.loaded = True
        return "loaded " + self.url

    def display(self):
        return "displaying " + self.url

class ImageProxy:
    def __init__(self, url):
        self.url = url
        self.real = None

    def display(self):
        if self.real is None:
            self.real = RealImage(self.url)
        self.real.load()
        return self.real.display()`,
  ],

  "coupling-cohesion-composition": [
    `# low cohesion, high coupling
class ParkingManager:
    def park(self, car):
        # find spot, update database, calculate fee, print receipt
        pass`,
    `class ParkingSpot:
    def __init__(self):
        self.vehicle = None

    def is_free(self):
        return self.vehicle is None

    def occupy(self, vehicle):
        if not self.is_free():
            raise RuntimeError("Spot occupied")
        self.vehicle = vehicle

class PricingStrategy:
    def price(self, ticket):
        # ...
        return 0

class ParkingLot:
    def __init__(self, spots, pricing):
        self.spots = spots
        self.pricing = pricing

    def park(self, vehicle):
        # find and occupy a spot
        pass

    def exit(self, ticket):
        # release spot, calculate price
        pass`,
    `# inheritance explosion: 4 classes for 2 dimensions of variation
class Car:
    pass

class ElectricCar(Car):
    pass

class SportsCar(Car):
    pass

class ElectricSportsCar(ElectricCar):
    pass

# composition: 2 engines + 2 bodies, combined freely
class Engine:
    pass

class ElectricEngine(Engine):
    pass

class PetrolEngine(Engine):
    pass

class ComposedCar:
    def __init__(self, engine):
        self.engine = engine`,
  ],

  "demeter-soc": [
    `# reaches through: Order -> Customer -> Address -> city
city = order.get_customer().get_address().get_city()`,
    `city = order.get_shipping_city()
# Order delegates internally, or callers receive an Address object explicitly`,
  ],

  "dry-kiss-yagni": [
    `# duplication of pricing knowledge
weekday_price = hours * 20
weekend_price = max(1, hours) * 20`,
    `class Pricing:
    BASE_RATE = 20

    @staticmethod
    def calculate_price(hours):
        return max(1, hours) * Pricing.BASE_RATE`,
  ],

  "association-aggregation-composition": [
    `class Driver:
    def __init__(self, name):
        self.name = name

class Car:
    def __init__(self, owner):
        self.owner = owner  # association: owner exists independently`,
    `class Team:
    def __init__(self, members):
        self.members = members  # members exist before and after the team

class Developer:
    def __init__(self, name):
        self.name = name

class Demo:
    @staticmethod
    def main():
        dev = Developer("Asha")
        team = Team([dev])`,
    `class Engine:
    def start(self):
        return "vroom"

class Car:
    def __init__(self):
        self.engine = Engine()  # Car creates and owns its engine

    def start(self):
        return self.engine.start()`,
  ],

  "dependency-realization": [
    `class Order:
    def apply_coupon(self, coupon):
        # dependency: coupon is passed in
        return coupon.apply(self.total)`,
    `class PaymentGateway:
    def charge(self, amount):
        raise NotImplementedError

class StripeGateway(PaymentGateway):
    def charge(self, amount):
        return {"provider": "stripe", "amount": amount}

class FakeGateway(PaymentGateway):
    def charge(self, amount):
        return {"provider": "fake", "amount": amount}`,
  ],

  dip: [
    `class OrderService:
    def __init__(self):
        self.mysql = MySqlDatabase()

    def place_order(self, order):
        self.mysql.save("orders", order)
        SmtpMailer().send(order.get_email(), "Order placed")`,
    `class OrderRepository:
    def save(self, order):
        raise NotImplementedError

class Mailer:
    def send(self, to, subject):
        raise NotImplementedError

class OrderService:
    def __init__(self, repository, mailer):
        self.repository = repository
        self.mailer = mailer

    def place_order(self, order):
        self.repository.save(order)
        self.mailer.send(order.get_email(), "Order placed")`,
    `service = OrderService(InMemoryOrderRepository(), FakeMailer())`,
  ],

  isp: [
    `class ReportPrinter:
    @staticmethod
    def print_report(printer):
        printer.print("report")`,
  ],

  lsp: [
    `class Rectangle:
    def __init__(self):
        self.width = 0
        self.height = 0

    def set_width(self, w):
        self.width = w

    def set_height(self, h):
        self.height = h

    def area(self):
        return self.width * self.height

class Square(Rectangle):
    def set_width(self, w):
        self.width = w
        self.height = w

    def set_height(self, h):
        self.width = h
        self.height = h`,
    `class Bird:
    def fly(self):
        return "flying"

class Ostrich(Bird):
    def fly(self):
        raise RuntimeError("Ostriches cannot fly")`,
    `class Bird:
    def eat(self):
        return "eating"

class FlyingBird(Bird):
    def fly(self):
        return "flying"

class Ostrich(Bird):
    pass`,
  ],

  ocp: [
    `class Discounts:
    @staticmethod
    def discount_for(customer, amount):
        if customer.get_type() == "REGULAR":
            return amount * 0.9
        if customer.get_type() == "PREMIUM":
            return amount * 0.8
        if customer.get_type() == "STUDENT":
            return amount * 0.85
        return amount`,
    `class Discount:
    def apply(self, amount):
        raise NotImplementedError

class RegularDiscount(Discount):
    def apply(self, amount):
        return amount * 0.9

class PremiumDiscount(Discount):
    def apply(self, amount):
        return amount * 0.8

class NoDiscount(Discount):
    def apply(self, amount):
        return amount

class Checkout:
    def __init__(self, discount=None):
        self.discount = discount if discount is not None else NoDiscount()

    def total(self, amount):
        return self.discount.apply(amount)`,
  ],

  srp: [
    `class Invoice:
    def __init__(self, items):
        self.items = items

    def total(self):
        # sum prices
        return 0

    def print_invoice(self):
        # format text
        pass

    def save_to_database(self):
        # SQL or file
        pass

    def send_by_email(self):
        # SMTP
        pass`,
    `class Invoice:
    def __init__(self, items):
        self.items = items

    def total(self):
        return sum(item.get_price() for item in self.items)

class InvoicePrinter:
    def print(self, invoice):
        # format
        pass

class InvoiceRepository:
    def save(self, invoice):
        # persist
        pass

class EmailService:
    def send(self, to, subject, body):
        # deliver
        pass`,
  ],

  "introduction-to-concurrency": [
    `class Counter:
    def __init__(self):
        self.value = 0

    def increment(self):
        current = self.value        # both threads can read 0
        # Another thread may run here
        self.value = current + 1    # second write overwrites the first`,
    `import threading

class Counter:
    def __init__(self):
        self._lock = threading.Lock()
        self._value = 0

    def increment(self):
        with self._lock:
            current = self._value
            self._value = current + 1

    def get_value(self):
        with self._lock:
            return self._value`,
  ],

  "concurrency-clean-code": [],

  "concurrency-vs-parallelism": [
    `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(max_workers=4) as pool:
    user = pool.submit(load_user)
    orders = pool.submit(load_orders)
    u = user.result()
    o = orders.result()`,
  ],

  "processes-vs-threads": [
    `import threading

worker = threading.Thread(target=handle_job, args=("sort",))
worker.start()
worker.join()  # wait for the separate execution path to finish`,
  ],

  "thread-lifecycle-and-states": [
    `import threading

t = threading.Thread(target=lambda: print("running"))
print(t.is_alive())  # False; state is NEW before start
t.start()            # scheduling, not immediate execution
t.join()             # wait until the thread finishes`,
  ],

  "race-conditions-and-critical-sections": [
    `class Counter:
    def __init__(self):
        self.value = 0

    def increment(self):
        current = self.value       # both threads can read 0
        # Another thread may run here
        self.value = current + 1   # second write overwrites the first`,
  ],

  "concurrency-models": [
    `from concurrent.futures import ThreadPoolExecutor

pool = ThreadPoolExecutor(max_workers=4)
for i in range(10):
    pool.submit(handle, i)
pool.shutdown()`,
  ],

  "creating-threads-and-tasks": [
    `import threading
from concurrent.futures import ThreadPoolExecutor

thread = threading.Thread(target=lambda: print("worker"))
thread.start()

pool = ThreadPoolExecutor(max_workers=4)
task = pool.submit(lambda: "done")
print(task.result())
pool.shutdown()`,
  ],

  "memory-model-and-visibility": [
    `import threading

class Flag:
    def __init__(self):
        self._event = threading.Event()

    def publish(self):
        self._event.set()

    def is_ready(self):
        return self._event.is_set()`,
  ],

  "locks-and-synchronization": [
    `import threading

class Counter:
    def __init__(self):
        self._lock = threading.Lock()
        self._value = 0

    def increment(self):
        with self._lock:
            current = self._value
            self._value = current + 1

    def get_value(self):
        with self._lock:
            return self._value`,
  ],

  "executors-and-async": [
    `import asyncio

async def load_dashboard(account_id):
    user, orders = await asyncio.gather(
        load_user(account_id),
        load_orders(account_id),
    )
    return Dashboard(user, orders)`,
  ],

  "channels-and-queues": [
    `import queue

work = queue.Queue(maxsize=10)
work.put("job-1")
job = work.get()`,
  ],

  "virtual-threads-lightweight-tasks": [
    `import asyncio

async def main():
    tasks = [asyncio.create_task(handle_request()) for _ in range(1000)]
    await asyncio.gather(*tasks)`,
  ],

  mutex: [
    `import threading

class Counter:
    def __init__(self):
        self._lock = threading.Lock()
        self._value = 0

    def increment(self):
        self._lock.acquire()
        try:
            self._value += 1
        finally:
            self._lock.release()`,
  ],

  semaphores: [
    `import threading

limit = threading.Semaphore(5)

def call_database():
    limit.acquire()
    try:
        query()
    finally:
        limit.release()`,
  ],

  "condition-variables": [
    `import threading

class Buffer:
    def __init__(self):
        self._lock = threading.Lock()
        self._not_empty = threading.Condition(self._lock)
        self._ready = False

    def wait(self):
        with self._lock:
            while not self._ready:
                self._not_empty.wait()

    def signal(self):
        with self._lock:
            self._ready = True
            self._not_empty.notify()`,
  ],

  "read-write-locks": [
    `import threading

class ReadWriteLock:
    def __init__(self):
        self._condition = threading.Condition()
        self._readers = 0
        self._writer = False

    def acquire_read(self):
        with self._condition:
            while self._writer:
                self._condition.wait()
            self._readers += 1

    def release_read(self):
        with self._condition:
            self._readers -= 1
            if self._readers == 0:
                self._condition.notify_all()

    def acquire_write(self):
        with self._condition:
            while self._writer or self._readers:
                self._condition.wait()
            self._writer = True

    def release_write(self):
        with self._condition:
            self._writer = False
            self._condition.notify_all()

lock = ReadWriteLock()
state = ""

def read():
    lock.acquire_read()
    try:
        return state
    finally:
        lock.release_read()

def write(next_value):
    global state
    lock.acquire_write()
    try:
        state = next_value
    finally:
        lock.release_write()`,
  ],

  "barriers-and-latches": [
    `import threading

ready = threading.Barrier(4)

def worker():
    load_part()
    ready.wait()

threads = [threading.Thread(target=worker) for _ in range(3)]
for thread in threads:
    thread.start()
ready.wait()  # continue after all three parts finish`,
  ],

  deadlock: [
    `def transfer(account_a, account_b, lock_a, lock_b, amount):
    first, second = (lock_a, lock_b) if account_a.id < account_b.id else (lock_b, lock_a)
    with first:
        with second:
            move_money(account_a, account_b, amount)`,
  ],

  livelock: [
    `import random
import time

def retry_with_backoff():
    for i in range(5):
        if try_work():
            return True
        delay = (10 * (1 << i) + random.randint(0, 9)) / 1000
        time.sleep(delay)
    return False`,
  ],

  starvation: [
    `import collections
import threading

class FairLock:
    def __init__(self):
        self._condition = threading.Condition()
        self._waiters = collections.deque()
        self._locked = False

    def acquire(self):
        with self._condition:
            ticket = object()
            self._waiters.append(ticket)
            while self._locked or self._waiters[0] is not ticket:
                self._condition.wait()
            self._waiters.popleft()
            self._locked = True

    def release(self):
        with self._condition:
            self._locked = False
            self._condition.notify_all()

fair = FairLock()

def update():
    fair.acquire()
    try:
        update_shared_state()
    finally:
        fair.release()`,
  ],

  "lost-signal-wakeup": [
    `import threading

class Gate:
    def __init__(self):
        self._lock = threading.Lock()
        self._opened = threading.Condition(self._lock)
        self._open = False

    def wait(self):
        with self._lock:
            while not self._open:
                self._opened.wait()

    def open(self):
        with self._lock:
            self._open = True
            self._opened.notify_all()`,
  ],

  "spurious-wakeup": [
    `def take(queue, gate):
    with gate:
        while not queue:
            gate.wait()
        return queue.pop(0)`,
  ],

  "thread-leakage": [
    `from concurrent.futures import ThreadPoolExecutor

pool = ThreadPoolExecutor(max_workers=4)
try:
    pool.submit(handle_job)
finally:
    pool.shutdown(wait=True)`,
  ],

  "priority-inversion": [
    `import threading

shared = threading.Lock()

with shared:
    # Keep the critical section short; Python has no priority inheritance.
    update_shared_state()`,
  ],

  "coarse-vs-fine-grained-locking": [
    `import threading

locks = {}
locks_guard = threading.Lock()

def lock_for(account_id):
    with locks_guard:
        return locks.setdefault(account_id, threading.Lock())

with lock_for(account.id):
    account.balance -= amount`,
  ],

  "reentrant-locks": [
    `import threading

gate = threading.RLock()

def transfer(to, amount):
    with gate:
        debit(amount)
        to.credit(amount)  # same thread can re-enter the RLock

def debit(amount):
    global balance
    with gate:
        balance -= amount`,
  ],

  "try-lock-and-timed-locking": [
    `import threading

if not lock.acquire(timeout=0.2):
    raise TimeoutError("Could not acquire lock in time")
try:
    update_shared_state()
finally:
    lock.release()`,
  ],

  "optimistic-vs-pessimistic-locking": [
    `import threading

class Versioned:
    def __init__(self):
        self._lock = threading.Lock()
        self._snapshot = Snapshot(0, 0)

    def increment(self):
        current = self._snapshot
        updated = Snapshot(current.value + 1, current.version + 1)
        with self._lock:
            if self._snapshot is not current:
                return False
            self._snapshot = updated
            return True`,
  ],

  "two-phase-locking": [
    `held = []

def acquire_and_track(target):
    target.acquire()
    held.append(target)

acquire_and_track(account_a.lock)
acquire_and_track(account_b.lock)  # growing phase
try:
    transfer(account_a, account_b)
finally:
    for item in held:
        item.release()  # shrinking phase`,
  ],

  "compare-and-swap": [
    `import threading

class AtomicInteger:
    def __init__(self):
        self._lock = threading.Lock()
        self._value = 0

    def get(self):
        with self._lock:
            return self._value

    def compare_and_set(self, expected, new):
        with self._lock:
            if self._value != expected:
                return False
            self._value = new
            return True

counter = AtomicInteger()

def increment():
    while True:
        current = counter.get()
        if counter.compare_and_set(current, current + 1):
            break`,
  ],

  "atomic-operations": [
    `import threading

class AtomicInteger:
    def __init__(self):
        self._lock = threading.Lock()
        self._value = 0

    def increment_and_get(self):
        with self._lock:
            self._value += 1
            return self._value

    def get(self):
        with self._lock:
            return self._value

class Adder:
    def __init__(self):
        self._lock = threading.Lock()
        self.total = 0

    def increment(self):
        with self._lock:
            self.total += 1

counter = AtomicInteger()
counter.increment_and_get()
value = counter.get()

writes = Adder()
writes.increment()`,
  ],

  "design-thread-safe-cache-ttl": [
    `import threading
import time

class TtlCache:
    def __init__(self):
        self._items = {}
        self._lock = threading.Lock()

    def put(self, key, value, ttl_ms):
        with self._lock:
            self._items[key] = (value, time.monotonic() * 1000 + ttl_ms)

    def get(self, key):
        with self._lock:
            entry = self._items.get(key)
            if entry is None:
                return None
            value, expires_at = entry
            if expires_at <= time.monotonic() * 1000:
                self._items.pop(key, None)
                return None
            return value`,
  ],

  "design-thread-safe-rate-limiter": [
    `import threading
import time

class TokenBucket:
    def __init__(self, capacity, rate):
        self.capacity = capacity
        self.rate = rate
        self.tokens = capacity
        self.updated_at = time.monotonic()
        self._lock = threading.Lock()

    def allow(self):
        with self._lock:
            now = time.monotonic()
            elapsed = now - self.updated_at
            self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)
            self.updated_at = now
            if self.tokens < 1:
                return False
            self.tokens -= 1
            return True`,
  ],

  "design-deferred-callback-executor": [
    `import threading

handle = threading.Timer(2.0, run_callback)
handle.start()

handle.cancel()  # cancellation path`,
  ],

  "design-ticket-booking-system": [
    `import threading

seats = {}
seats_lock = threading.Lock()

def hold(seat_id):
    with seats_lock:
        if seat_id in seats:
            return False
        seats[seat_id] = SeatState.HELD
        return True

def confirm(seat_id):
    with seats_lock:
        if seats.get(seat_id) != SeatState.HELD:
            return False
        seats[seat_id] = SeatState.BOOKED
        return True`,
  ],

  "design-multithreaded-web-crawler": [
    `import threading
from concurrent.futures import ThreadPoolExecutor

visited = set()
visited_lock = threading.Lock()
pool = ThreadPoolExecutor(max_workers=4)

def crawl(start):
    with visited_lock:
        if start in visited:
            return
        visited.add(start)
    pool.submit(fetch_and_crawl, start)

def fetch_and_crawl(url):
    for link in fetch_links(url):
        crawl(link)`,
  ],

  "design-multithreaded-pub-sub-system": [
    `import threading

class PubSub:
    def __init__(self):
        self._topics = {}
        self._lock = threading.Lock()

    def subscribe(self, topic, handler):
        with self._lock:
            self._topics.setdefault(topic, []).append(handler)

    def publish(self, topic, event):
        with self._lock:
            handlers = list(self._topics.get(topic, []))
        for handler in handlers:
            handler(event)`,
  ],

  "design-task-scheduler-dependencies": [
    `from collections import deque

indegree = {}
ready = deque()

for task in tasks:
    indegree[task.id] = len(task.depends_on)
    if not task.depends_on:
        ready.append(task.id)

# On completion: for each dependent, if (--indegree[dependent]) == 0, ready.append(dependent).`,
  ],

  "design-concurrent-hashmap": [
    `import threading

map = {}
map_lock = threading.Lock()

def put(key, value):
    with map_lock:
        map[key] = value

def compute_if_absent(key, factory):
    with map_lock:
        if key not in map:
            map[key] = factory(key)
        return map[key]

def merge(key, value, combiner):
    with map_lock:
        map[key] = combiner(map[key], value) if key in map else value

put("a", 1)
value = compute_if_absent("b", lambda key: 0)
merge("a", 1, lambda old, new: old + new)`,
  ],

  "design-thread-safe-blocking-queue": [
    `import queue

work = queue.Queue(maxsize=10)
work.put("job")
job = work.get()`,
  ],

  "design-concurrent-bloom-filter": [
    `import threading

words = [0] * 16
words_lock = threading.Lock()

def set_bit(bit):
    word = bit // 64
    mask = 1 << (bit % 64)
    with words_lock:
        words[word] |= mask`,
  ],

  "design-lock-free-queue": [
    `import queue

work = queue.Queue()
work.put("job")
try:
    job = work.get_nowait()
except queue.Empty:
    job = None`,
  ],

  "design-concurrent-priority-queue": [
    `import queue

work = queue.PriorityQueue()
work.put((2, Task(2)))
priority, next_task = work.get()`,
  ],

  "design-thread-safe-trie": [
    `import threading

class TrieNode:
    def __init__(self):
        self.children = {}
        self._lock = threading.Lock()
        self._terminal = False

    @property
    def terminal(self):
        with self._lock:
            return self._terminal

    @terminal.setter
    def terminal(self, value):
        with self._lock:
            self._terminal = value

def insert(root, word):
    node = root
    for ch in word:
        with node._lock:
            node = node.children.setdefault(ch, TrieNode())
    node.terminal = True`,
  ],

  "multithreaded-merge-sort": [
    `from concurrent.futures import ProcessPoolExecutor

def merge_sort(values):
    if len(values) <= 1:
        return values
    mid = len(values) // 2
    with ProcessPoolExecutor(max_workers=2) as pool:
        left = pool.submit(merge_sort, values[:mid])
        right = pool.submit(merge_sort, values[mid:])
        return merge(left.result(), right.result())`,
  ],

  "multithreaded-word-frequency": [
    `import threading
from collections import Counter

counts = Counter()
counts_lock = threading.Lock()

def count(word):
    with counts_lock:
        counts[word] += 1`,
  ],

  "concurrent-bfs-dfs-graph-traversal": [
    `import threading
from concurrent.futures import ThreadPoolExecutor

visited = set()
visited_lock = threading.Lock()
pool = ThreadPoolExecutor(max_workers=4)

def expand(frontier):
    for node in frontier:
        pool.submit(expand_node, node)

def expand_node(node):
    for nxt in neighbors(node):
        with visited_lock:
            if nxt in visited:
                continue
            visited.add(nxt)
        enqueue(nxt)`,
  ],

  "signaling-pattern": [
    `import threading

class Gate:
    def __init__(self):
        self._lock = threading.Lock()
        self._condition = threading.Condition(self._lock)
        self._ready = False

    def wait(self):
        with self._lock:
            while not self._ready:
                self._condition.wait()

    def fire(self):
        with self._lock:
            self._ready = True
            self._condition.notify_all()`,
  ],

  "thread-pool-pattern": [
    `from concurrent.futures import ThreadPoolExecutor

pool = ThreadPoolExecutor(max_workers=4)
try:
    for i in range(100):
        pool.submit(handle, i)
finally:
    pool.shutdown()`,
  ],

  "producer-consumer-pattern": [
    `import queue

work = queue.Queue(maxsize=100)
work.put(job)  # producer waits when full
next_job = work.get()  # consumer waits when empty`,
  ],

  "reader-writer-pattern": [
    `import threading

class ReadWriteLock:
    def __init__(self):
        self._condition = threading.Condition()
        self._readers = 0
        self._writer = False

    def acquire_read(self):
        with self._condition:
            while self._writer:
                self._condition.wait()
            self._readers += 1

    def release_read(self):
        with self._condition:
            self._readers -= 1
            if self._readers == 0:
                self._condition.notify_all()

    def acquire_write(self):
        with self._condition:
            while self._writer or self._readers:
                self._condition.wait()
            self._writer = True

    def release_write(self):
        with self._condition:
            self._writer = False
            self._condition.notify_all()

rw = ReadWriteLock()
state = ""

def read():
    rw.acquire_read()
    try:
        return state
    finally:
        rw.release_read()

def write(next_value):
    global state
    rw.acquire_write()
    try:
        state = next_value
    finally:
        rw.release_write()`,
  ],

  "future-promise-pattern": [
    `import asyncio

async def run():
    future = asyncio.create_task(fetch_config())
    try:
        config = await future
        start(config)
    except Exception as error:
        log(error)`,
  ],

  "fork-join-pattern": [
    `from concurrent.futures import ThreadPoolExecutor

def sum_range(values, lo, hi):
    if hi - lo <= 1000:
        return sum(values[lo:hi])
    mid = (lo + hi) // 2
    with ThreadPoolExecutor(max_workers=2) as pool:
        left = pool.submit(sum_range, values, lo, mid)
        right = sum_range(values, mid, hi)
        return left.result() + right`,
  ],

  "double-checked-locking-pattern": [
    `import threading

class ConfigStore:
    _instance = None
    _lock = threading.Lock()

    @classmethod
    def get_instance(cls):
        local = cls._instance
        if local is None:
            with cls._lock:
                local = cls._instance
                if local is None:
                    local = cls._instance = cls()
        return local`,
  ],

  "print-foobar-alternately": [
    `import threading

foo_turn = threading.Semaphore(1)
bar_turn = threading.Semaphore(0)

def foo(n):
    for _ in range(n):
        foo_turn.acquire()
        print("foo")
        bar_turn.release()

def bar(n):
    for _ in range(n):
        bar_turn.acquire()
        print("bar")
        foo_turn.release()`,
  ],

  "print-zero-even-odd": [
    `import threading

zero = threading.Semaphore(1)
odd = threading.Semaphore(0)
even = threading.Semaphore(0)

def print_zero(n):
    for i in range(1, n + 1):
        zero.acquire()
        print(0)
        (odd if i % 2 == 1 else even).release()`,
  ],

  "fizz-buzz-multithreaded": [
    `import threading

class FizzBuzz:
    def __init__(self, n):
        self._condition = threading.Condition()
        self._n = n
        self.current = 1

    def fizz(self):
        while True:
            with self._condition:
                while self.current <= self._n and self.current % 3 != 0:
                    self._condition.wait()
                if self.current > self._n:
                    return
                if self.current % 5 != 0:
                    print("fizz")
                    self.current += 1
                    self._condition.notify_all()`,
  ],

  "building-h2o": [
    `import threading

h = threading.Semaphore(2)
o = threading.Semaphore(1)

def hydrogen(release):
    h.acquire()
    release()

def oxygen(release):
    o.acquire()
    release()`,
  ],

  "readers-writers-problem": [
    `import threading

class ReadWriteLock:
    def __init__(self):
        self._condition = threading.Condition()
        self._readers = 0
        self._writer = False

    def acquire_read(self):
        with self._condition:
            while self._writer:
                self._condition.wait()
            self._readers += 1

    def release_read(self):
        with self._condition:
            self._readers -= 1
            if self._readers == 0:
                self._condition.notify_all()

    def acquire_write(self):
        with self._condition:
            while self._writer or self._readers:
                self._condition.wait()
            self._writer = True

    def release_write(self):
        with self._condition:
            self._writer = False
            self._condition.notify_all()

rw = ReadWriteLock()

def read():
    rw.acquire_read()
    try:
        read_resource()
    finally:
        rw.release_read()

def write():
    rw.acquire_write()
    try:
        write_resource()
    finally:
        rw.release_write()`,
  ],

  "unisex-bathroom": [
    `import threading

class Bathroom:
    def __init__(self):
        self._condition = threading.Condition()
        self.count = 0
        self.gender = None

    def enter(self, g):
        with self._condition:
            while (self.gender is not None and self.gender != g) or self.count == 3:
                self._condition.wait()
            self.gender = g
            self.count += 1

    def leave(self):
        with self._condition:
            self.count -= 1
            if self.count == 0:
                self.gender = None
            self._condition.notify_all()`,
  ],

  "bounded-buffer": [
    `import queue

buffer = queue.Queue(maxsize=3)
buffer.put(1)         # waits when full
value = buffer.get()  # waits when empty`,
  ],

  "sleeping-barber": [
    `import threading

class BarberShop:
    def __init__(self):
        self._condition = threading.Condition()
        self.waiting = 0
        self.barber_busy = False

    def enter(self):
        with self._condition:
            if self.waiting == 3:
                return False
            self.waiting += 1
            self._condition.notify_all()
            return True

    def barber_loop(self):
        with self._condition:
            while True:
                while self.waiting == 0:
                    self._condition.wait()
                self.waiting -= 1
                self.barber_busy = True
                cut_hair()
                self.barber_busy = False
                self._condition.notify_all()`,
  ],

  "dining-philosophers": [
    `import threading

forks = [threading.Lock() for _ in range(5)]

def eat(index):
    left = index
    right = (index + 1) % 5
    first = forks[min(left, right)]
    second = forks[max(left, right)]
    first.acquire()
    second.acquire()
    try:
        dine()
    finally:
        second.release()
        first.release()`,
  ],

  "cigarette-smokers": [
    `import threading

agent = threading.Semaphore(1)
tobacco = threading.Semaphore(0)
paper = threading.Semaphore(0)
matches = threading.Semaphore(0)

def agent_loop():
    agent.acquire()
    missing = pick_missing()  # 0, 1, or 2
    (tobacco, paper, matches)[missing].release()`,
  ],

  "santa-claus": [
    `import threading

santa = threading.Semaphore(0)
reindeer = 0
reindeer_lock = threading.Lock()

def reindeer_arrives():
    global reindeer
    with reindeer_lock:
        reindeer += 1
        if reindeer == 9:
            reindeer = 0
            santa.release()

def santa_loop():
    santa.acquire()
    deliver_gifts()`,
  ],
};

export const pythonJavaLessonCode: Record<string, string[]> = {
  "abstraction-interfaces": [
    `from typing import Protocol

class NotificationChannel(Protocol):
    def send(self, recipient: str, message: str) -> None:
        ...`,
  ],

  isp: [
    `class Machine:
    def print(self):
        raise NotImplementedError

    def scan(self):
        raise NotImplementedError

    def fax(self):
        raise NotImplementedError

class SimplePrinter(Machine):
    def print(self):
        pass

    def scan(self):
        raise NotImplementedError

    def fax(self):
        raise NotImplementedError`,
    `class Printer:
    def print(self):
        raise NotImplementedError

class Scanner:
    def scan(self):
        raise NotImplementedError

class Fax:
    def fax(self):
        raise NotImplementedError

class SimplePrinter(Printer):
    def print(self):
        pass

class AllInOne(Printer, Scanner, Fax):
    def print(self):
        pass

    def scan(self):
        pass

    def fax(self):
        pass`,
  ],

  "concurrency-clean-code": [
    `import threading

class ParkingLot:
    def __init__(self):
        self._lock = threading.Lock()
        self.active_tickets = {}

    def park(self, vehicle):
        with self._lock:
            if vehicle.plate in self.active_tickets:
                raise RuntimeError("Already parked")
            spot = self.find_available_spot(vehicle.type)
            if spot is None:
                raise RuntimeError("Lot full")
            spot.occupy(vehicle)
            ticket = Ticket(vehicle, spot)
            self.active_tickets[vehicle.plate] = ticket
            return ticket`,
  ],
};
