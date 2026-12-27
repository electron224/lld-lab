import type { CodeVariant } from "../../../types";

const NOTE =
  "Python uses snake_case methods and dictionaries for product and expense records. The test harness is appended to the same file.";

export const pythonLldB: Record<string, CodeVariant> = {
  "vending-machine": {
    file: "solution.py",
    note: NOTE,
    starterCode: `import math
from enum import Enum


class State(str, Enum):
    IDLE = "IDLE"
    SELECTING = "SELECTING"
    PAID = "PAID"
    DISPENSING = "DISPENSING"


class VendingMachine:
    def __init__(self, products):
        self._products = {}
        for product in products:
            code = product.get("code")
            if not code:
                raise ValueError("Product code required")
            if not (product.get("price", 0) > 0):
                raise ValueError("Price must be positive")
            quantity = product.get("quantity")
            if not isinstance(quantity, int) or isinstance(quantity, bool) or quantity < 0:
                raise ValueError("Quantity must be a non-negative integer")
            self._products[code] = dict(product)
        self._state = State.IDLE
        self._selected_code = None
        self._balance = 0

    def get_state(self):
        return self._state

    def get_balance(self):
        return self._balance

    def get_product(self, code):
        product = self._products.get(code)
        return dict(product) if product is not None else None

    def select_item(self, code):
        # TODO: only in IDLE; validate code exists and quantity > 0;
        # select product and move to SELECTING.
        pass

    def insert_money(self, amount):
        # TODO: validate amount; allowed in SELECTING or PAID;
        # accumulate balance and move to PAID once enough.
        pass

    def dispense(self):
        # TODO: only in PAID; decrement quantity, reset machine,
        # return {"product": name, "change": change}.
        pass

    def cancel(self):
        # TODO: allowed in SELECTING or PAID; refund balance, reset,
        # return refund amount.
        pass`,
    testCode: `def make_machine():
    return VendingMachine([
        {"code": "A1", "name": "Cola", "price": 25, "quantity": 2},
        {"code": "B1", "name": "Chips", "price": 15, "quantity": 1},
        {"code": "C1", "name": "Water", "price": 10, "quantity": 0},
    ])


@test("initial state, balance, and product copy")
def _():
    machine = make_machine()
    assert_equal(machine.get_state(), State.IDLE)
    assert_equal(machine.get_balance(), 0)
    cola = machine.get_product("A1")
    assert_equal(cola["name"], "Cola")
    cola["quantity"] = 99
    assert_equal(machine.get_product("A1")["quantity"], 2)
    assert_equal(machine.get_product("missing"), None)


@test("happy path: select, pay, dispense with change")
def _():
    machine = make_machine()
    machine.select_item("A1")
    assert_equal(machine.get_state(), State.SELECTING)
    machine.insert_money(10)
    assert_equal(machine.get_state(), State.SELECTING)
    assert_equal(machine.get_balance(), 10)
    assert_throws(lambda: machine.dispense())
    machine.insert_money(15)
    assert_equal(machine.get_state(), State.PAID)
    machine.insert_money(5)
    assert_equal(machine.get_balance(), 30)
    result = machine.dispense()
    assert_equal(result["product"], "Cola")
    assert_equal(result["change"], 5)
    assert_equal(machine.get_state(), State.IDLE)
    assert_equal(machine.get_balance(), 0)
    assert_equal(machine.get_product("A1")["quantity"], 1)


@test("dispense resets selection so another dispense needs a new selection")
def _():
    machine = make_machine()
    machine.select_item("A1")
    machine.insert_money(25)
    machine.dispense()
    assert_throws(lambda: machine.dispense())
    assert_throws(lambda: machine.insert_money(5))


@test("unknown and out-of-stock products are rejected")
def _():
    machine = make_machine()
    assert_throws(lambda: machine.select_item("ZZ"))
    assert_equal(machine.get_state(), State.IDLE)
    assert_throws(lambda: machine.select_item("C1"))
    assert_equal(machine.get_state(), State.IDLE)


@test("run out of stock after last unit is dispensed")
def _():
    machine = make_machine()
    machine.select_item("B1")
    machine.insert_money(15)
    machine.dispense()
    assert_equal(machine.get_product("B1")["quantity"], 0)
    assert_throws(lambda: machine.select_item("B1"))


@test("cancel refunds partial or full payment and resets state")
def _():
    machine = make_machine()
    machine.select_item("A1")
    machine.insert_money(10)
    assert_equal(machine.cancel(), 10)
    assert_equal(machine.get_state(), State.IDLE)
    assert_equal(machine.get_balance(), 0)
    assert_throws(lambda: machine.cancel())

    machine.select_item("A1")
    machine.insert_money(30)
    assert_equal(machine.cancel(), 30)
    assert_equal(machine.get_state(), State.IDLE)
    assert_equal(machine.get_product("A1")["quantity"], 2)


@test("invalid operations by state and invalid amounts are rejected")
def _():
    machine = make_machine()
    assert_throws(lambda: machine.insert_money(10))
    assert_throws(lambda: machine.dispense())
    assert_throws(lambda: machine.cancel())
    machine.select_item("A1")
    assert_throws(lambda: machine.select_item("B1"))
    assert_throws(lambda: machine.insert_money(0))
    assert_throws(lambda: machine.insert_money(-5))
    assert_throws(lambda: machine.insert_money(float("nan")))
    assert_equal(machine.get_state(), State.SELECTING)`,
    solutionCode: `import math
from enum import Enum


class State(str, Enum):
    IDLE = "IDLE"
    SELECTING = "SELECTING"
    PAID = "PAID"
    DISPENSING = "DISPENSING"


class IdleState:
    def select_item(self, machine, code):
        product = machine._products.get(code)
        if product is None:
            raise ValueError(f"Unknown product code: {code}")
        if product["quantity"] <= 0:
            raise ValueError(f"{product['name']} is out of stock")
        machine._selected_code = code
        machine._set_state(State.SELECTING)

    def insert_money(self, machine, amount):
        raise ValueError("Select an item before inserting money")

    def dispense(self, machine):
        raise ValueError("No item selected")

    def cancel(self, machine):
        raise ValueError("Nothing to cancel")


class SelectingState:
    def select_item(self, machine, code):
        raise ValueError("An item is already selected")

    def insert_money(self, machine, amount):
        machine._balance += amount
        product = machine._products[machine._selected_code]
        if machine._balance >= product["price"]:
            machine._set_state(State.PAID)

    def dispense(self, machine):
        product = machine._products[machine._selected_code]
        missing = product["price"] - machine._balance
        raise ValueError(f"Insufficient funds: need {missing} more")

    def cancel(self, machine):
        refund = machine._balance
        machine._reset()
        return refund


class PaidState:
    def select_item(self, machine, code):
        raise ValueError("An item is already selected")

    def insert_money(self, machine, amount):
        machine._balance += amount

    def dispense(self, machine):
        product = machine._products[machine._selected_code]
        change = machine._balance - product["price"]
        product["quantity"] -= 1
        name = product["name"]
        machine._set_state(State.DISPENSING)
        machine._reset()
        return {"product": name, "change": change}

    def cancel(self, machine):
        refund = machine._balance
        machine._reset()
        return refund


STATE_OBJECTS = {
    State.IDLE: IdleState(),
    State.SELECTING: SelectingState(),
    State.PAID: PaidState(),
}


class VendingMachine:
    def __init__(self, products):
        self._products = {}
        for product in products:
            code = product.get("code")
            if not code:
                raise ValueError("Product code required")
            if not (product.get("price", 0) > 0):
                raise ValueError("Price must be positive")
            quantity = product.get("quantity")
            if not isinstance(quantity, int) or isinstance(quantity, bool) or quantity < 0:
                raise ValueError("Quantity must be a non-negative integer")
            self._products[code] = dict(product)
        self._state = State.IDLE
        self._selected_code = None
        self._balance = 0

    def get_state(self):
        return self._state

    def get_balance(self):
        return self._balance

    def get_product(self, code):
        product = self._products.get(code)
        return dict(product) if product is not None else None

    def _set_state(self, state):
        self._state = state

    def _reset(self):
        self._selected_code = None
        self._balance = 0
        self._state = State.IDLE

    def select_item(self, code):
        STATE_OBJECTS[self._state].select_item(self, code)

    def insert_money(self, amount):
        if (
            not isinstance(amount, (int, float))
            or isinstance(amount, bool)
            or not math.isfinite(amount)
            or amount <= 0
        ):
            raise ValueError("Amount must be a positive number")
        STATE_OBJECTS[self._state].insert_money(self, amount)

    def dispense(self):
        return STATE_OBJECTS[self._state].dispense(self)

    def cancel(self):
        return STATE_OBJECTS[self._state].cancel(self)`,
  },

  splitwise: {
    file: "solution.py",
    note: NOTE,
    starterCode: `import math


class User:
    def __init__(self, name):
        if not isinstance(name, str) or name.strip() == "":
            raise ValueError("User name is required")
        self.name = name.strip()


class Splitwise:
    def __init__(self):
        self._users = {}
        self._balances_cents = {}
        self._expenses = []

    def add_user(self, name):
        # TODO: validate uniqueness, store user with zero balance, return user.
        pass

    def add_expense(self, expense):
        # TODO: validate description, paidBy, amount, participants/shares, splitType.
        # Compute owed cents per participant, update balances, store expense.
        pass

    def get_balances(self):
        # TODO: return a dictionary with every user's balance in currency units.
        return {}

    def settle_up(self):
        # TODO: greedily match debtors and creditors into minimal transactions.
        return []`,
    testCode: `def make_group():
    sw = Splitwise()
    sw.add_user("Alice")
    sw.add_user("Bob")
    sw.add_user("Carol")
    return sw


def balances_equal(actual, expected):
    assert_equal(sorted(actual.keys()), sorted(expected.keys()))
    for key in expected:
        assert_close(actual[key], expected[key])


@test("addUser validates names and initializes zero balances")
def _():
    sw = Splitwise()
    alice = sw.add_user("Alice")
    assert_equal(alice.name, "Alice")
    assert_throws(lambda: sw.add_user("Alice"))
    assert_throws(lambda: sw.add_user("  "))
    balances_equal(sw.get_balances(), {"Alice": 0})


@test("equal split updates balances correctly")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Dinner",
        "paidBy": "Alice",
        "amount": 300,
        "participants": ["Alice", "Bob", "Carol"],
        "splitType": "EQUAL",
    })
    balances_equal(sw.get_balances(), {"Alice": 200, "Bob": -100, "Carol": -100})


@test("multiple expenses accumulate and stay zero-sum")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Cab",
        "paidBy": "Alice",
        "amount": 200,
        "participants": ["Alice", "Bob"],
    })
    sw.add_expense({
        "description": "Snacks",
        "paidBy": "Bob",
        "amount": 90,
        "participants": ["Alice", "Bob", "Carol"],
        "splitType": "EQUAL",
    })
    b = sw.get_balances()
    balances_equal(b, {"Alice": 70, "Bob": -40, "Carol": -30})
    assert_close(b["Alice"] + b["Bob"] + b["Carol"], 0)


@test("exact split uses shares and validates total")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Hotel",
        "paidBy": "Alice",
        "amount": 500,
        "participants": ["Alice", "Bob"],
        "splitType": "EXACT",
        "shares": {"Alice": 100, "Bob": 400},
    })
    balances_equal(sw.get_balances(), {"Alice": 400, "Bob": -400, "Carol": 0})
    before = sw.get_balances()
    assert_throws(lambda: sw.add_expense({
        "description": "Bad exact",
        "paidBy": "Alice",
        "amount": 500,
        "splitType": "EXACT",
        "shares": {"Alice": 100, "Bob": 300},
    }))
    balances_equal(sw.get_balances(), before)


@test("percent split uses shares and validates total 100")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Trip",
        "paidBy": "Alice",
        "amount": 400,
        "splitType": "PERCENT",
        "shares": {"Alice": 25, "Bob": 75},
    })
    balances_equal(sw.get_balances(), {"Alice": 300, "Bob": -300, "Carol": 0})
    assert_throws(lambda: sw.add_expense({
        "description": "Bad percent",
        "paidBy": "Alice",
        "amount": 400,
        "splitType": "PERCENT",
        "shares": {"Alice": 20, "Bob": 70},
    }))


@test("invalid expenses throw and do not mutate state")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Dinner",
        "paidBy": "Alice",
        "amount": 300,
        "participants": ["Alice", "Bob", "Carol"],
    })
    before = sw.get_balances()
    assert_throws(lambda: sw.add_expense({
        "description": "Unknown payer",
        "paidBy": "Zed",
        "amount": 10,
        "participants": ["Alice", "Bob"],
    }))
    assert_throws(lambda: sw.add_expense({
        "description": "Unknown participant",
        "paidBy": "Alice",
        "amount": 10,
        "participants": ["Alice", "Zed"],
    }))
    assert_throws(lambda: sw.add_expense({
        "description": "Negative",
        "paidBy": "Alice",
        "amount": -10,
        "participants": ["Alice", "Bob"],
    }))
    assert_throws(lambda: sw.add_expense({
        "description": "Empty participants",
        "paidBy": "Alice",
        "amount": 10,
        "participants": [],
    }))
    assert_throws(lambda: sw.add_expense({
        "description": "Bad type",
        "paidBy": "Alice",
        "amount": 10,
        "participants": ["Alice", "Bob"],
        "splitType": "MAGIC",
    }))
    balances_equal(sw.get_balances(), before)


@test("equal split distributes cents with no drift")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Coffee",
        "paidBy": "Alice",
        "amount": 1,
        "participants": ["Alice", "Bob", "Carol"],
    })
    b = sw.get_balances()
    assert_close(b["Alice"] + b["Bob"] + b["Carol"], 0, 1e-9)
    assert_close(b["Alice"], 0.66)
    assert_close(b["Bob"], -0.33)
    assert_close(b["Carol"], -0.33)


@test("settleUp clears all balances with minimal transfers")
def _():
    sw = make_group()
    sw.add_expense({
        "description": "Dinner",
        "paidBy": "Alice",
        "amount": 300,
        "participants": ["Alice", "Bob", "Carol"],
    })
    transactions = sw.settle_up()
    assert_equal(len(transactions), 2)
    balances = sw.get_balances()
    for transaction in transactions:
        assert_true(transaction["amount"] > 0)
        assert_true(transaction["from"] in balances)
        assert_true(transaction["to"] in balances)
        balances[transaction["from"]] += transaction["amount"]
        balances[transaction["to"]] -= transaction["amount"]
    for key in balances:
        assert_close(balances[key], 0)


@test("settleUp handles mixed balances and multiple expenses")
def _():
    sw = make_group()
    sw.add_user("Dave")
    sw.add_expense({
        "description": "Cab",
        "paidBy": "Alice",
        "amount": 200,
        "participants": ["Alice", "Bob"],
    })
    sw.add_expense({
        "description": "Snacks",
        "paidBy": "Bob",
        "amount": 90,
        "participants": ["Alice", "Bob", "Carol"],
        "splitType": "EQUAL",
    })
    sw.add_expense({
        "description": "Ticket",
        "paidBy": "Dave",
        "amount": 40,
        "participants": ["Carol", "Dave"],
    })
    transactions = sw.settle_up()
    balances = sw.get_balances()
    for transaction in transactions:
        balances[transaction["from"]] += transaction["amount"]
        balances[transaction["to"]] -= transaction["amount"]
    for key in balances:
        assert_close(balances[key], 0)
    assert_true(len(transactions) <= 3)`,
    solutionCode: `import math


class User:
    def __init__(self, name):
        if not isinstance(name, str) or name.strip() == "":
            raise ValueError("User name is required")
        self.name = name.strip()


class Splitwise:
    def __init__(self):
        self._users = {}
        self._balances_cents = {}
        self._expenses = []

    def add_user(self, name):
        user = User(name)
        if user.name in self._users:
            raise ValueError(f"User already exists: {user.name}")
        self._users[user.name] = user
        self._balances_cents[user.name] = 0
        return user

    def _require_user(self, name):
        if name not in self._users:
            raise ValueError(f"Unknown user: {name}")

    def _compute_shares(self, expense, amount_cents):
        split_type = expense.get("splitType", "EQUAL")

        if split_type == "EQUAL":
            participants = expense.get("participants")
            if not isinstance(participants, list) or len(participants) == 0:
                raise ValueError("EQUAL split requires at least one participant")
            if len(set(participants)) != len(participants):
                raise ValueError("Duplicate participants are not allowed")
            for name in participants:
                self._require_user(name)
            base = amount_cents // len(participants)
            remainder = amount_cents - base * len(participants)
            return [
                {"name": name, "owed": base + (1 if index < remainder else 0)}
                for index, name in enumerate(participants)
            ]

        if split_type in ("EXACT", "PERCENT"):
            shares = expense.get("shares")
            if not isinstance(shares, dict) or len(shares) == 0:
                raise ValueError(f"{split_type} split requires a non-empty shares dictionary")
            names = list(shares.keys())
            for name in names:
                self._require_user(name)
            if "participants" in expense:
                if sorted(expense["participants"]) != sorted(names):
                    raise ValueError("participants must match shares keys")

            if split_type == "EXACT":
                total = 0
                result = []
                for name in names:
                    value = shares[name]
                    if (
                        not isinstance(value, (int, float))
                        or isinstance(value, bool)
                        or not math.isfinite(value)
                        or value < 0
                    ):
                        raise ValueError(f"Invalid exact share for {name}")
                    cents = round(value * 100)
                    total += cents
                    result.append({"name": name, "owed": cents})
                if total != amount_cents:
                    raise ValueError("Exact shares must add up to the expense amount")
                return result

            total_percent = 0
            for name in names:
                value = shares[name]
                if (
                    not isinstance(value, (int, float))
                    or isinstance(value, bool)
                    or not math.isfinite(value)
                    or value < 0
                ):
                    raise ValueError(f"Invalid percent share for {name}")
                total_percent += value
            if abs(total_percent - 100) > 1e-9:
                raise ValueError("Percent shares must add up to 100")
            result = [
                {"name": name, "owed": round(amount_cents * shares[name] / 100)}
                for name in names
            ]
            difference = amount_cents - sum(item["owed"] for item in result)
            if difference != 0:
                result[0]["owed"] += difference
            return result

        raise ValueError(f"Unsupported split type: {split_type}")

    def add_expense(self, expense):
        if not isinstance(expense, dict):
            raise ValueError("Expense dictionary required")
        description = expense.get("description")
        if not isinstance(description, str) or description.strip() == "":
            raise ValueError("Expense description is required")
        self._require_user(expense.get("paidBy"))
        amount = expense.get("amount")
        if (
            not isinstance(amount, (int, float))
            or isinstance(amount, bool)
            or not math.isfinite(amount)
            or amount <= 0
        ):
            raise ValueError("Expense amount must be a positive number")
        amount_cents = round(amount * 100)
        shares = self._compute_shares(expense, amount_cents)

        payer = expense["paidBy"]
        self._balances_cents[payer] = self._balances_cents[payer] + amount_cents
        for share in shares:
            self._balances_cents[share["name"]] = (
                self._balances_cents[share["name"]] - share["owed"]
            )
        stored = dict(expense)
        stored.setdefault("splitType", "EQUAL")
        self._expenses.append(stored)

    def get_balances(self):
        return {
            name: round(cents / 100, 2)
            for name, cents in self._balances_cents.items()
        }

    def settle_up(self):
        debtors = []
        creditors = []
        for name, cents in self._balances_cents.items():
            if cents < 0:
                debtors.append({"name": name, "amount": -cents})
            elif cents > 0:
                creditors.append({"name": name, "amount": cents})
        debtors.sort(key=lambda item: (-item["amount"], item["name"]))
        creditors.sort(key=lambda item: (-item["amount"], item["name"]))

        transactions = []
        debtor_index = 0
        creditor_index = 0
        while debtor_index < len(debtors) and creditor_index < len(creditors):
            debtor = debtors[debtor_index]
            creditor = creditors[creditor_index]
            transfer = min(debtor["amount"], creditor["amount"])
            if transfer > 0:
                transactions.append({
                    "from": debtor["name"],
                    "to": creditor["name"],
                    "amount": round(transfer / 100, 2),
                })
            debtor["amount"] -= transfer
            creditor["amount"] -= transfer
            if debtor["amount"] == 0:
                debtor_index += 1
            if creditor["amount"] == 0:
                creditor_index += 1
        return transactions`,
  },
};
