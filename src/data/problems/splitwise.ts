import type { ProblemSource } from "../../types";

export const splitwise: ProblemSource = {
  id: "splitwise",
  title: "Design Splitwise",
  kind: "LLD Problem",
  category: "Financial Systems",
  difficulty: "Advanced",
  priority: "High",
  minutes: 45,
  summary: "Track group expenses with equal, exact, and percentage splits, then settle debts minimally.",
  description:
    "Implement the core of a Splitwise-style expense sharing system. Users pay for expenses, participants owe shares, balances track who is owed and who owes, and `settleUp()` proposes transfers that clear all balances with few transactions.",
  requirements: [
    "`addUser(name)` creates a user, rejects empty or duplicate names, and returns the user.",
    "`addExpense({ description, paidBy, amount, participants, splitType = 'EQUAL', shares })` validates all users and amounts before mutating state.",
    "EQUAL: split `amount` across `participants` (all must exist, no duplicates). Use cents so the result is exact.",
    "EXACT: `shares` maps user to owed amount; total must equal `amount`. PERCENT: `shares` maps user to percent; total must equal 100.",
    "For EXACT and PERCENT, participant names are the keys of `shares`; if `participants` is also supplied it must match those keys.",
    "Balances follow: positive means other users owe this user, negative means this user owes others. Sum of balances is always zero.",
    "`getBalances()` returns a plain object containing every user with rounded currency values.",
    "`settleUp()` returns `[{ from, to, amount }]` transactions that clear every balance; greedy matching should produce at most (debtors + creditors - 1) transfers.",
  ],
  examples: [
    { input: "Alice pays 300 equally for Alice, Bob, Carol", output: "Alice +200, Bob -100, Carol -100", note: "settleUp: Bob -> Alice 100, Carol -> Alice 100." },
    { input: "Alice pays 500, EXACT shares {Alice:100, Bob:400}", output: "Alice +400, Bob -400" },
    { input: "Alice pays 400, PERCENT shares {Alice:25, Bob:75}", output: "Alice +300, Bob -300" },
  ],
  hints: [
    "Store balances internally in cents to avoid floating point drift.",
    "Validate the entire expense first, then apply mutations so a failed call changes nothing.",
    "For EQUAL, divide cents with floor and give the remainder one cent at a time to the earliest participants.",
    "For settlement, repeatedly match the largest debtor with the largest creditor; one side reaches zero each step.",
  ],
  concepts: ["Invariants", "Money handling", "Splitting policies", "Greedy settlement"],
  relatedLesson: "design-process",
  starterCode: `class User {
  constructor(name) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("User name is required");
    }
    this.name = name.trim();
  }
}

class Splitwise {
  constructor() {
    this._users = new Map();
    this._balancesCents = new Map();
    this._expenses = [];
  }

  addUser(name) {
    // TODO: validate uniqueness, store user with zero balance, return user.
  }

  addExpense(expense) {
    // TODO: validate description, paidBy, amount, participants/shares, splitType.
    // Compute owed cents per participant, update balances, store expense.
  }

  getBalances() {
    // TODO: return a plain object with every user's balance in currency units.
    return {};
  }

  settleUp() {
    // TODO: greedily match debtors and creditors into minimal transactions.
    return [];
  }
}`,
  testCode: `function makeGroup() {
  const sw = new Splitwise();
  sw.addUser("Alice");
  sw.addUser("Bob");
  sw.addUser("Carol");
  return sw;
}

function balancesEqual(actual, expected) {
  const keys = Object.keys(expected);
  assertEqual(Object.keys(actual).sort().join(","), keys.slice().sort().join(","));
  for (const key of keys) assertClose(actual[key], expected[key]);
}

test("addUser validates names and initializes zero balances", () => {
  const sw = new Splitwise();
  const alice = sw.addUser("Alice");
  assertEqual(alice.name, "Alice");
  assertThrows(() => sw.addUser("Alice"));
  assertThrows(() => sw.addUser("  "));
  balancesEqual(sw.getBalances(), { Alice: 0 });
});

test("equal split updates balances correctly", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Dinner",
    paidBy: "Alice",
    amount: 300,
    participants: ["Alice", "Bob", "Carol"],
    splitType: "EQUAL",
  });
  balancesEqual(sw.getBalances(), { Alice: 200, Bob: -100, Carol: -100 });
});

test("multiple expenses accumulate and stay zero-sum", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Cab",
    paidBy: "Alice",
    amount: 200,
    participants: ["Alice", "Bob"],
  });
  sw.addExpense({
    description: "Snacks",
    paidBy: "Bob",
    amount: 90,
    participants: ["Alice", "Bob", "Carol"],
    splitType: "EQUAL",
  });
  const b = sw.getBalances();
  balancesEqual(b, { Alice: 70, Bob: -40, Carol: -30 });
  assertClose(b.Alice + b.Bob + b.Carol, 0);
});

test("exact split uses shares and validates total", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Hotel",
    paidBy: "Alice",
    amount: 500,
    participants: ["Alice", "Bob"],
    splitType: "EXACT",
    shares: { Alice: 100, Bob: 400 },
  });
  balancesEqual(sw.getBalances(), { Alice: 400, Bob: -400, Carol: 0 });
  const before = sw.getBalances();
  assertThrows(() => sw.addExpense({
    description: "Bad exact",
    paidBy: "Alice",
    amount: 500,
    splitType: "EXACT",
    shares: { Alice: 100, Bob: 300 },
  }));
  balancesEqual(sw.getBalances(), before);
});

test("percent split uses shares and validates total 100", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Trip",
    paidBy: "Alice",
    amount: 400,
    splitType: "PERCENT",
    shares: { Alice: 25, Bob: 75 },
  });
  balancesEqual(sw.getBalances(), { Alice: 300, Bob: -300, Carol: 0 });
  assertThrows(() => sw.addExpense({
    description: "Bad percent",
    paidBy: "Alice",
    amount: 400,
    splitType: "PERCENT",
    shares: { Alice: 20, Bob: 70 },
  }));
});

test("invalid expenses throw and do not mutate state", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Dinner",
    paidBy: "Alice",
    amount: 300,
    participants: ["Alice", "Bob", "Carol"],
  });
  const before = sw.getBalances();
  assertThrows(() => sw.addExpense({
    description: "Unknown payer",
    paidBy: "Zed",
    amount: 10,
    participants: ["Alice", "Bob"],
  }));
  assertThrows(() => sw.addExpense({
    description: "Unknown participant",
    paidBy: "Alice",
    amount: 10,
    participants: ["Alice", "Zed"],
  }));
  assertThrows(() => sw.addExpense({
    description: "Negative",
    paidBy: "Alice",
    amount: -10,
    participants: ["Alice", "Bob"],
  }));
  assertThrows(() => sw.addExpense({
    description: "Empty participants",
    paidBy: "Alice",
    amount: 10,
    participants: [],
  }));
  assertThrows(() => sw.addExpense({
    description: "Bad type",
    paidBy: "Alice",
    amount: 10,
    participants: ["Alice", "Bob"],
    splitType: "MAGIC",
  }));
  balancesEqual(sw.getBalances(), before);
});

test("equal split distributes cents with no drift", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Coffee",
    paidBy: "Alice",
    amount: 1,
    participants: ["Alice", "Bob", "Carol"],
  });
  const b = sw.getBalances();
  assertClose(b.Alice + b.Bob + b.Carol, 0, 1e-9);
  assertClose(b.Alice, 0.66);
  assertClose(b.Bob, -0.33);
  assertClose(b.Carol, -0.33);
});

test("settleUp clears all balances with minimal transfers", () => {
  const sw = makeGroup();
  sw.addExpense({
    description: "Dinner",
    paidBy: "Alice",
    amount: 300,
    participants: ["Alice", "Bob", "Carol"],
  });
  const transactions = sw.settleUp();
  assertEqual(transactions.length, 2);
  const balances = sw.getBalances();
  for (const t of transactions) {
    assertTrue(t.amount > 0);
    assertTrue(balances[t.from] !== undefined);
    assertTrue(balances[t.to] !== undefined);
    balances[t.from] += t.amount;
    balances[t.to] -= t.amount;
  }
  for (const key of Object.keys(balances)) assertClose(balances[key], 0);
});

test("settleUp handles mixed balances and multiple expenses", () => {
  const sw = makeGroup();
  sw.addUser("Dave");
  sw.addExpense({
    description: "Cab",
    paidBy: "Alice",
    amount: 200,
    participants: ["Alice", "Bob"],
  });
  sw.addExpense({
    description: "Snacks",
    paidBy: "Bob",
    amount: 90,
    participants: ["Alice", "Bob", "Carol"],
  });
  sw.addExpense({
    description: "Ticket",
    paidBy: "Dave",
    amount: 40,
    participants: ["Carol", "Dave"],
  });
  const transactions = sw.settleUp();
  const balances = sw.getBalances();
  for (const t of transactions) {
    balances[t.from] += t.amount;
    balances[t.to] -= t.amount;
  }
  for (const key of Object.keys(balances)) assertClose(balances[key], 0);
  assertTrue(transactions.length <= 3);
});`,
  solutionCode: `class User {
  constructor(name) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("User name is required");
    }
    this.name = name.trim();
  }
}

class Splitwise {
  constructor() {
    this._users = new Map();
    this._balancesCents = new Map();
    this._expenses = [];
  }

  addUser(name) {
    const user = new User(name);
    if (this._users.has(user.name)) {
      throw new Error("User already exists: " + user.name);
    }
    this._users.set(user.name, user);
    this._balancesCents.set(user.name, 0);
    return user;
  }

  _requireUser(name) {
    if (!this._users.has(name)) {
      throw new Error("Unknown user: " + name);
    }
  }

  _computeShares(expense, amountCents) {
    const splitType = expense.splitType ?? "EQUAL";

    if (splitType === "EQUAL") {
      const participants = expense.participants;
      if (!Array.isArray(participants) || participants.length === 0) {
        throw new Error("EQUAL split requires at least one participant");
      }
      if (new Set(participants).size !== participants.length) {
        throw new Error("Duplicate participants are not allowed");
      }
      for (const name of participants) this._requireUser(name);
      const base = Math.floor(amountCents / participants.length);
      const remainder = amountCents - base * participants.length;
      return participants.map((name, index) => ({
        name,
        owed: base + (index < remainder ? 1 : 0),
      }));
    }

    if (splitType === "EXACT" || splitType === "PERCENT") {
      const shares = expense.shares;
      if (!shares || typeof shares !== "object" || Object.keys(shares).length === 0) {
        throw new Error(splitType + " split requires a non-empty shares object");
      }
      const names = Object.keys(shares);
      for (const name of names) this._requireUser(name);
      if (expense.participants !== undefined) {
        const provided = [...expense.participants].sort().join("|");
        const expected = [...names].sort().join("|");
        if (provided !== expected) {
          throw new Error("participants must match shares keys");
        }
      }

      if (splitType === "EXACT") {
        let total = 0;
        const result = names.map((name) => {
          const value = shares[name];
          if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
            throw new Error("Invalid exact share for " + name);
          }
          const cents = Math.round(value * 100);
          total += cents;
          return { name, owed: cents };
        });
        if (total !== amountCents) {
          throw new Error("Exact shares must add up to the expense amount");
        }
        return result;
      }

      let totalPercent = 0;
      for (const name of names) {
        const value = shares[name];
        if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
          throw new Error("Invalid percent share for " + name);
        }
        totalPercent += value;
      }
      if (Math.abs(totalPercent - 100) > 1e-9) {
        throw new Error("Percent shares must add up to 100");
      }
      const result = names.map((name) => ({
        name,
        owed: Math.round((amountCents * shares[name]) / 100),
      }));
      const distributed = result.reduce((sum, item) => sum + item.owed, 0);
      const diff = amountCents - distributed;
      if (diff !== 0) result[0].owed += diff;
      return result;
    }

    throw new Error("Unsupported split type: " + splitType);
  }

  addExpense(expense) {
    if (!expense || typeof expense !== "object") {
      throw new Error("Expense object required");
    }
    if (typeof expense.description !== "string" || expense.description.trim() === "") {
      throw new Error("Expense description is required");
    }
    this._requireUser(expense.paidBy);
    if (
      typeof expense.amount !== "number" ||
      !Number.isFinite(expense.amount) ||
      expense.amount <= 0
    ) {
      throw new Error("Expense amount must be a positive number");
    }
    const amountCents = Math.round(expense.amount * 100);
    const shares = this._computeShares(expense, amountCents);

    this._balancesCents.set(
      expense.paidBy,
      this._balancesCents.get(expense.paidBy) + amountCents
    );
    for (const share of shares) {
      this._balancesCents.set(
        share.name,
        this._balancesCents.get(share.name) - share.owed
      );
    }
    this._expenses.push({
      ...expense,
      splitType: expense.splitType ?? "EQUAL",
    });
  }

  getBalances() {
    const result = {};
    for (const [name, cents] of this._balancesCents.entries()) {
      result[name] = Number((cents / 100).toFixed(2));
    }
    return result;
  }

  settleUp() {
    const debtors = [];
    const creditors = [];
    for (const [name, cents] of this._balancesCents.entries()) {
      if (cents < 0) debtors.push({ name, amount: -cents });
      else if (cents > 0) creditors.push({ name, amount: cents });
    }
    debtors.sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
    creditors.sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

    const transactions = [];
    let d = 0;
    let c = 0;
    while (d < debtors.length && c < creditors.length) {
      const debtor = debtors[d];
      const creditor = creditors[c];
      const transfer = Math.min(debtor.amount, creditor.amount);
      if (transfer > 0) {
        transactions.push({
          from: debtor.name,
          to: creditor.name,
          amount: Number((transfer / 100).toFixed(2)),
        });
      }
      debtor.amount -= transfer;
      creditor.amount -= transfer;
      if (debtor.amount === 0) d++;
      if (creditor.amount === 0) c++;
    }
    return transactions;
  }
}`,
};
