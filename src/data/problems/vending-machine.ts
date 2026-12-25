import type { ProblemSource } from "../../types";

export const vendingMachine: ProblemSource = {
  id: "vending-machine",
  title: "Design Vending Machine",
  kind: "LLD Problem",
  category: "Managing States",
  difficulty: "Intermediate",
  priority: "High",
  minutes: 35,
  summary: "Model explicit states, product inventory, payment accumulation, refunds, and change.",
  description:
    "Build a vending machine whose behavior depends on an explicit state: `IDLE`, `SELECTING`, `PAID`, and `DISPENSING`. A customer selects a product, inserts money until the price is covered, then dispenses or cancels. The machine must reject operations that are invalid in the current state.",
  requirements: [
    "Products have `code`, `name`, positive `price`, and non-negative integer `quantity`.",
    "`selectItem(code)` is allowed only in `IDLE`; unknown or out-of-stock products throw; success stores the selection and moves to `SELECTING`.",
    "`insertMoney(amount)` requires a positive finite number and is allowed only in `SELECTING` or `PAID`; when `balance >= price`, state becomes `PAID`.",
    "`dispense()` is allowed only in `PAID`; it decrements stock, resets the machine, and returns `{ product, change }`.",
    "`cancel()` is allowed in `SELECTING` or `PAID`; it refunds the full balance, resets the machine, and returns the refund amount.",
    "`getState()`, `getBalance()`, and `getProduct(code)` expose safe read access. `getProduct` returns a copy or `null`.",
    "Out-of-stock products cannot be selected even if quantity reaches zero after earlier sales.",
  ],
  examples: [
    { input: "select('A1') price 25, insert 10, insert 15, dispense", output: "{ product: 'Cola', change: 0 }", note: "State: IDLE -> SELECTING -> PAID -> IDLE." },
    { input: "select('A1'), insert 30, dispense", output: "{ product: 'Cola', change: 5 }" },
    { input: "select('A1'), insert 10, cancel", output: "refund 10, state IDLE" },
    { input: "insertMoney(10) in IDLE", output: "throws error" },
  ],
  hints: [
    "Represent each state as an object or validate the current state first in every public method.",
    "Keep selected product code and balance as machine fields so they reset cleanly.",
    "A partial payment stays in SELECTING until balance reaches the price.",
    "Cancel must restore IDLE, clear selection, reset balance, and not change stock.",
    "After dispensing the last unit, a later selectItem must throw out-of-stock.",
  ],
  concepts: ["State pattern", "State machine", "Encapsulation", "Inventory"],
  starterCode: `const State = Object.freeze({
  IDLE: "IDLE",
  SELECTING: "SELECTING",
  PAID: "PAID",
  DISPENSING: "DISPENSING",
});

class VendingMachine {
  constructor(products) {
    this._products = new Map();
    for (const product of products) {
      if (!product.code) throw new Error("Product code required");
      if (!(product.price > 0)) throw new Error("Price must be positive");
      if (!Number.isInteger(product.quantity) || product.quantity < 0) {
        throw new Error("Quantity must be a non-negative integer");
      }
      this._products.set(product.code, { ...product });
    }
    this._state = State.IDLE;
    this._selectedCode = null;
    this._balance = 0;
  }

  getState() { return this._state; }
  getBalance() { return this._balance; }

  getProduct(code) {
    const product = this._products.get(code);
    return product ? { ...product } : null;
  }

  selectItem(code) {
    // TODO: only in IDLE; validate code exists and quantity > 0;
    // select product and move to SELECTING.
  }

  insertMoney(amount) {
    // TODO: validate amount; allowed in SELECTING or PAID;
    // accumulate balance and move to PAID once enough.
  }

  dispense() {
    // TODO: only in PAID; decrement quantity, reset machine,
    // return { product: name, change }.
  }

  cancel() {
    // TODO: allowed in SELECTING or PAID; refund balance, reset,
    // return refund amount.
  }
}`,
  testCode: `function makeMachine() {
  return new VendingMachine([
    { code: "A1", name: "Cola", price: 25, quantity: 2 },
    { code: "B1", name: "Chips", price: 15, quantity: 1 },
    { code: "C1", name: "Water", price: 10, quantity: 0 },
  ]);
}

test("initial state, balance, and product copy", () => {
  const machine = makeMachine();
  assertEqual(machine.getState(), State.IDLE);
  assertEqual(machine.getBalance(), 0);
  const cola = machine.getProduct("A1");
  assertEqual(cola.name, "Cola");
  cola.quantity = 99;
  assertEqual(machine.getProduct("A1").quantity, 2);
  assertEqual(machine.getProduct("missing"), null);
});

test("happy path: select, pay, dispense with change", () => {
  const machine = makeMachine();
  machine.selectItem("A1");
  assertEqual(machine.getState(), State.SELECTING);
  machine.insertMoney(10);
  assertEqual(machine.getState(), State.SELECTING);
  assertEqual(machine.getBalance(), 10);
  assertThrows(() => machine.dispense());
  machine.insertMoney(15);
  assertEqual(machine.getState(), State.PAID);
  machine.insertMoney(5);
  assertEqual(machine.getBalance(), 30);
  const result = machine.dispense();
  assertEqual(result.product, "Cola");
  assertEqual(result.change, 5);
  assertEqual(machine.getState(), State.IDLE);
  assertEqual(machine.getBalance(), 0);
  assertEqual(machine.getProduct("A1").quantity, 1);
});

test("dispense resets selection so another dispense needs a new selection", () => {
  const machine = makeMachine();
  machine.selectItem("A1");
  machine.insertMoney(25);
  machine.dispense();
  assertThrows(() => machine.dispense());
  assertThrows(() => machine.insertMoney(5));
});

test("unknown and out-of-stock products are rejected", () => {
  const machine = makeMachine();
  assertThrows(() => machine.selectItem("ZZ"));
  assertEqual(machine.getState(), State.IDLE);
  assertThrows(() => machine.selectItem("C1"));
  assertEqual(machine.getState(), State.IDLE);
});

test("run out of stock after last unit is dispensed", () => {
  const machine = makeMachine();
  machine.selectItem("B1");
  machine.insertMoney(15);
  machine.dispense();
  assertEqual(machine.getProduct("B1").quantity, 0);
  assertThrows(() => machine.selectItem("B1"));
});

test("cancel refunds partial or full payment and resets state", () => {
  const machine = makeMachine();
  machine.selectItem("A1");
  machine.insertMoney(10);
  assertEqual(machine.cancel(), 10);
  assertEqual(machine.getState(), State.IDLE);
  assertEqual(machine.getBalance(), 0);
  assertThrows(() => machine.cancel());

  machine.selectItem("A1");
  machine.insertMoney(30);
  assertEqual(machine.cancel(), 30);
  assertEqual(machine.getState(), State.IDLE);
  assertEqual(machine.getProduct("A1").quantity, 2);
});

test("invalid operations by state and invalid amounts are rejected", () => {
  const machine = makeMachine();
  assertThrows(() => machine.insertMoney(10));
  assertThrows(() => machine.dispense());
  assertThrows(() => machine.cancel());
  machine.selectItem("A1");
  assertThrows(() => machine.selectItem("B1"));
  assertThrows(() => machine.insertMoney(0));
  assertThrows(() => machine.insertMoney(-5));
  assertThrows(() => machine.insertMoney(NaN));
  assertEqual(machine.getState(), State.SELECTING);
});`,
  solutionCode: `const State = Object.freeze({
  IDLE: "IDLE",
  SELECTING: "SELECTING",
  PAID: "PAID",
  DISPENSING: "DISPENSING",
});

class IdleState {
  selectItem(machine, code) {
    const product = machine._products.get(code);
    if (!product) throw new Error("Unknown product code: " + code);
    if (product.quantity <= 0) throw new Error(product.name + " is out of stock");
    machine._selectedCode = code;
    machine._setState(State.SELECTING);
  }
  insertMoney() { throw new Error("Select an item before inserting money"); }
  dispense() { throw new Error("No item selected"); }
  cancel() { throw new Error("Nothing to cancel"); }
}

class SelectingState {
  selectItem() { throw new Error("An item is already selected"); }
  insertMoney(machine, amount) {
    machine._balance += amount;
    const product = machine._products.get(machine._selectedCode);
    if (machine._balance >= product.price) {
      machine._setState(State.PAID);
    }
  }
  dispense(machine) {
    const product = machine._products.get(machine._selectedCode);
    const missing = product.price - machine._balance;
    throw new Error("Insufficient funds: need " + missing + " more");
  }
  cancel(machine) {
    const refund = machine._balance;
    machine._reset();
    return refund;
  }
}

class PaidState {
  selectItem() { throw new Error("An item is already selected"); }
  insertMoney(machine, amount) {
    machine._balance += amount;
  }
  dispense(machine) {
    const product = machine._products.get(machine._selectedCode);
    const change = machine._balance - product.price;
    product.quantity -= 1;
    const name = product.name;
    machine._setState(State.DISPENSING);
    machine._reset();
    return { product: name, change };
  }
  cancel(machine) {
    const refund = machine._balance;
    machine._reset();
    return refund;
  }
}

const STATE_OBJECTS = {
  [State.IDLE]: new IdleState(),
  [State.SELECTING]: new SelectingState(),
  [State.PAID]: new PaidState(),
};

class VendingMachine {
  constructor(products) {
    this._products = new Map();
    for (const product of products) {
      if (!product.code) throw new Error("Product code required");
      if (!(product.price > 0)) throw new Error("Price must be positive");
      if (!Number.isInteger(product.quantity) || product.quantity < 0) {
        throw new Error("Quantity must be a non-negative integer");
      }
      this._products.set(product.code, { ...product });
    }
    this._state = State.IDLE;
    this._selectedCode = null;
    this._balance = 0;
  }

  getState() { return this._state; }
  getBalance() { return this._balance; }

  getProduct(code) {
    const product = this._products.get(code);
    return product ? { ...product } : null;
  }

  _setState(state) { this._state = state; }

  _reset() {
    this._selectedCode = null;
    this._balance = 0;
    this._state = State.IDLE;
  }

  selectItem(code) {
    STATE_OBJECTS[this._state].selectItem(this, code);
  }

  insertMoney(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a positive number");
    }
    STATE_OBJECTS[this._state].insertMoney(this, amount);
  }

  dispense() {
    return STATE_OBJECTS[this._state].dispense(this);
  }

  cancel() {
    return STATE_OBJECTS[this._state].cancel(this);
  }
}`,
};
