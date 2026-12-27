import type { Example } from "../../../types";

export const javaExamples: Record<string, Example[]> = {
  "tic-tac-toe": [
    {
      input: "Game game = new Game(alice, bob, 3);\n// X plays (0,0), (0,1), (0,2)",
      output: "GameStatus.WINNER_X, winner Alice",
      note: "Top row completes on move five.",
    },
    {
      input: "// Moves fill the board with no line",
      output: "GameStatus.DRAW, getWinner() == null",
    },
    {
      input: "game.makeMove(occupiedRow, occupiedCol)",
      output: "throws InvalidMoveError",
    },
  ],
  "lru-cache": [
    {
      input:
        "LRUCache c = new LRUCache(2);\nc.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3);",
      output: "c.get(2) == -1, c.get(1) == 1, c.get(3) == 3",
      note: "Key 2 was least recently used.",
    },
    {
      input: "c.put(1, 10); c.put(3, 3);",
      output: "Key 2 evicted; c.get(1) == 10",
    },
  ],
  "rate-limiter": [
    {
      input:
        'SlidingWindowRateLimiter r = new SlidingWindowRateLimiter(2, 1000);\nr.allow("a", 0); r.allow("a", 100); r.allow("a", 200);',
      output: "true, true, false",
    },
    {
      input: 'r.allow("a", 1000); r.allow("a", 1100);',
      output: "true, true",
      note: "At 1000 the request from 0 expires; at 1100 the request from 100 expires.",
    },
    {
      input:
        'SlidingWindowRateLimiter r = new SlidingWindowRateLimiter(1, 100);\nr.allow("a", 0); r.allow("a", 50); r.allow("a", 100);',
      output: "true, false, true",
      note: "The rejected request at 50 was not recorded.",
    },
  ],
  "parking-lot": [
    {
      input:
        "ParkingLot lot = new ParkingLot(spots, new HourlyPricing(20, 1));\nlot.park(new Vehicle(\"KA-01\", \"CAR\"), 0);\nlot.unpark(\"KA-01\", 2).getFee();",
      output: "40",
      note: "2 hours billed at 20.",
    },
    {
      input: "lot.park(new Vehicle(\"KA-01\", \"CAR\"), 0);\nlot.unpark(\"KA-01\", 0.2).getFee();",
      output: "20",
      note: "Minimum one hour applies.",
    },
    {
      input: "lot.park(new Vehicle(\"KA-02\", \"CAR\"), 0); // full car lot",
      output: "throws IllegalStateException",
    },
  ],
  "vending-machine": [
    {
      input:
        "VendingMachine vm = new VendingMachine(products);\nvm.selectItem(\"A1\");\nvm.insertMoney(10); vm.insertMoney(15);\nvm.dispense();",
      output: 'DispenseResult { product: "Cola", change: 0 }',
      note: "State: IDLE -> SELECTING -> PAID -> IDLE.",
    },
    {
      input: "vm.selectItem(\"A1\"); vm.insertMoney(30); vm.dispense();",
      output: 'DispenseResult { product: "Cola", change: 5 }',
    },
    {
      input: "vm.selectItem(\"A1\"); vm.insertMoney(10); vm.cancel();",
      output: "refund 10, state IDLE",
    },
    {
      input: "vm.insertMoney(10); // while IDLE",
      output: "throws IllegalStateException",
    },
  ],
  splitwise: [
    {
      input:
        'Splitwise sw = new Splitwise();\nsw.addUser("Alice"); sw.addUser("Bob"); sw.addUser("Carol");\nsw.addExpense(new Expense("Dinner", "Alice", 300, List.of("Alice", "Bob", "Carol")));\nsw.getBalances();',
      output: "Alice +200, Bob -100, Carol -100",
      note: "settleUp: Bob -> Alice 100, Carol -> Alice 100.",
    },
    {
      input:
        'new Expense("Hotel", "Alice", 500, "EXACT", Map.of("Alice", 100.0, "Bob", 400.0))',
      output: "Alice +400, Bob -400",
    },
    {
      input:
        'new Expense("Trip", "Alice", 400, "PERCENT", Map.of("Alice", 25.0, "Bob", 75.0))',
      output: "Alice +300, Bob -300",
    },
  ],
  "singleton-logger": [
    {
      input: "Logger.getInstance() == Logger.getInstance()",
      output: "true",
    },
    {
      input:
        'Logger.getInstance().log("INFO", "started");\nLogger.getInstance().getLogs().get(0)',
      output: 'LogEntry { level: "INFO", message: "started" }',
    },
  ],
  "builder-pizza": [
    {
      input: 'new PizzaBuilder().addTopping("cheese").build()',
      output: 'Pizza { size: "medium", toppings: ["cheese"] }',
    },
    {
      input:
        'new PizzaBuilder().size("large").addTopping("olives").addTopping("basil").build()',
      output: 'size "large", two toppings',
    },
    {
      input: "new PizzaBuilder().build()",
      output: "throws IllegalStateException",
    },
  ],
  "factory-notification": [
    {
      input: 'NotificationFactory.create("email")',
      output: "EmailNotification instance",
    },
    {
      input: 'NotificationFactory.create("sms").send("+91123", "Hi")',
      output: '"SMS to +91123: Hi"',
    },
    {
      input: 'NotificationFactory.create("fax")',
      output: "throws IllegalArgumentException",
    },
  ],
  "decorator-coffee": [
    {
      input: "new Coffee()",
      output: 'cost() 100, description() "Coffee"',
    },
    {
      input: "new MilkDecorator(new Coffee())",
      output: 'cost() 120, description() "Coffee + Milk"',
    },
    {
      input: "new SugarDecorator(new MilkDecorator(new Coffee()))",
      output: 'cost() 130, description() "Coffee + Milk + Sugar"',
    },
  ],
  "strategy-payment": [
    {
      input: "new Checkout(new CardPayment()).pay(250)",
      output: '"Card paid 250"',
    },
    {
      input: "checkout.setStrategy(new UpiPayment()).pay(99)",
      output: '"UPI paid 99"',
    },
    {
      input: "new WalletPayment(100).pay(40)",
      output: '"Wallet paid 40 (balance 60)"',
    },
  ],
  "observer-event-bus": [
    {
      input:
        'bus.subscribe("order", payload -> seen.add(payload));\nbus.publish("order", "id=1");',
      output: 'seen: ["id=1"]',
    },
    {
      input:
        'Runnable off = bus.subscribe("order", handler); off.run();\nbus.publish("order", null);',
      output: "handler not called",
    },
    {
      input:
        'bus.once("ready", handler); bus.publish("ready", "go"); bus.publish("ready", "again");',
      output: "handler called once",
    },
  ],
};

export const csharpExamples: Record<string, Example[]> = {
  "tic-tac-toe": [
    {
      input: "Game game = new Game(alice, bob, 3);\n// X plays (0,0), (0,1), (0,2)",
      output: "GameStatus.WinnerX, GetWinner().Name == \"Alice\"",
      note: "Top row completes on move five.",
    },
    {
      input: "// Moves fill the board with no line",
      output: "GameStatus.Draw, GetWinner() == null",
    },
    {
      input: "game.MakeMove(occupiedRow, occupiedCol)",
      output: "throws InvalidMoveException",
    },
  ],
  "lru-cache": [
    {
      input:
        "LRUCache c = new LRUCache(2);\nc.Put(1, 1); c.Put(2, 2); c.Get(1); c.Put(3, 3);",
      output: "c.Get(2) == -1, c.Get(1) == 1, c.Get(3) == 3",
      note: "Key 2 was least recently used.",
    },
    {
      input: "c.Put(1, 10); c.Put(3, 3);",
      output: "Key 2 evicted; c.Get(1) == 10",
    },
  ],
  "rate-limiter": [
    {
      input:
        'SlidingWindowRateLimiter r = new SlidingWindowRateLimiter(2, 1000);\nr.Allow("a", 0); r.Allow("a", 100); r.Allow("a", 200);',
      output: "true, true, false",
    },
    {
      input: 'r.Allow("a", 1000); r.Allow("a", 1100);',
      output: "true, true",
      note: "At 1000 the request from 0 expires; at 1100 the request from 100 expires.",
    },
    {
      input:
        'SlidingWindowRateLimiter r = new SlidingWindowRateLimiter(1, 100);\nr.Allow("a", 0); r.Allow("a", 50); r.Allow("a", 100);',
      output: "true, false, true",
      note: "The rejected request at 50 was not recorded.",
    },
  ],
  "parking-lot": [
    {
      input:
        "ParkingLot lot = new ParkingLot(spots, new HourlyPricing(20, 1));\nlot.Park(new Vehicle(\"KA-01\", \"CAR\"), 0);\nlot.Unpark(\"KA-01\", 2).Fee;",
      output: "40",
      note: "2 hours billed at 20.",
    },
    {
      input: "lot.Park(new Vehicle(\"KA-01\", \"CAR\"), 0);\nlot.Unpark(\"KA-01\", 0.2).Fee;",
      output: "20",
      note: "Minimum one hour applies.",
    },
    {
      input: "lot.Park(new Vehicle(\"KA-02\", \"CAR\"), 0); // full car lot",
      output: "throws InvalidOperationException",
    },
  ],
  "vending-machine": [
    {
      input:
        "VendingMachine vm = new VendingMachine(products);\nvm.SelectItem(\"A1\");\nvm.InsertMoney(10); vm.InsertMoney(15);\nvm.Dispense();",
      output: 'DispenseResult { Product: "Cola", Change: 0 }',
      note: "State: Idle -> Selecting -> Paid -> Idle.",
    },
    {
      input: "vm.SelectItem(\"A1\"); vm.InsertMoney(30); vm.Dispense();",
      output: 'DispenseResult { Product: "Cola", Change: 5 }',
    },
    {
      input: "vm.SelectItem(\"A1\"); vm.InsertMoney(10); vm.Cancel();",
      output: "refund 10, State.Idle",
    },
    {
      input: "vm.InsertMoney(10); // while Idle",
      output: "throws InvalidOperationException",
    },
  ],
  splitwise: [
    {
      input:
        'Splitwise sw = new Splitwise();\nsw.AddUser("Alice"); sw.AddUser("Bob"); sw.AddUser("Carol");\nsw.AddExpense(new Expense("Dinner", "Alice", 300, new List<string> { "Alice", "Bob", "Carol" }));\nsw.GetBalances();',
      output: "Alice +200, Bob -100, Carol -100",
      note: "SettleUp: Bob -> Alice 100, Carol -> Alice 100.",
    },
    {
      input:
        'new Expense("Hotel", "Alice", 500, "EXACT", new Dictionary<string, double> { { "Alice", 100.0 }, { "Bob", 400.0 } })',
      output: "Alice +400, Bob -400",
    },
    {
      input:
        'new Expense("Trip", "Alice", 400, "PERCENT", new Dictionary<string, double> { { "Alice", 25.0 }, { "Bob", 75.0 } })',
      output: "Alice +300, Bob -300",
    },
  ],
  "singleton-logger": [
    {
      input: "object.ReferenceEquals(Logger.GetInstance(), Logger.GetInstance())",
      output: "true",
    },
    {
      input:
        'Logger.GetInstance().Log("INFO", "started");\nLogger.GetInstance().GetLogs()[0]',
      output: 'LogEntry { Level: "INFO", Message: "started" }',
    },
  ],
  "builder-pizza": [
    {
      input: 'new PizzaBuilder().AddTopping("cheese").Build()',
      output: 'Pizza { Size: "medium", Toppings: ["cheese"] }',
    },
    {
      input:
        'new PizzaBuilder().Size("large").AddTopping("olives").AddTopping("basil").Build()',
      output: '"large", two toppings',
    },
    {
      input: "new PizzaBuilder().Build()",
      output: "throws InvalidOperationException",
    },
  ],
  "factory-notification": [
    {
      input: 'NotificationFactory.Create("email")',
      output: "EmailNotification instance",
    },
    {
      input: 'NotificationFactory.Create("sms").Send("+91123", "Hi")',
      output: '"SMS to +91123: Hi"',
    },
    {
      input: 'NotificationFactory.Create("fax")',
      output: "throws ArgumentException",
    },
  ],
  "decorator-coffee": [
    {
      input: "new Coffee()",
      output: 'Cost() 100, Description() "Coffee"',
    },
    {
      input: "new MilkDecorator(new Coffee())",
      output: 'Cost() 120, Description() "Coffee + Milk"',
    },
    {
      input: "new SugarDecorator(new MilkDecorator(new Coffee()))",
      output: 'Cost() 130, Description() "Coffee + Milk + Sugar"',
    },
  ],
  "strategy-payment": [
    {
      input: "new Checkout(new CardPayment()).Pay(250)",
      output: '"Card paid 250"',
    },
    {
      input: "checkout.SetStrategy(new UpiPayment()).Pay(99)",
      output: '"UPI paid 99"',
    },
    {
      input: "new WalletPayment(100).Pay(40)",
      output: '"Wallet paid 40 (balance 60)"',
    },
  ],
  "observer-event-bus": [
    {
      input:
        'bus.Subscribe("order", payload => seen.Add(payload));\nbus.Publish("order", "id=1");',
      output: 'seen: ["id=1"]',
    },
    {
      input:
        'Action off = bus.Subscribe("order", handler); off();\nbus.Publish("order", null);',
      output: "handler not called",
    },
    {
      input:
        'bus.Once("ready", handler); bus.Publish("ready", "go"); bus.Publish("ready", "again");',
      output: "handler called once",
    },
  ],
};

export const pythonExamples: Record<string, Example[]> = {
  "tic-tac-toe": [
    {
      input:
        "alice = Player(\"Alice\", Symbol.X)\nbob = Player(\"Bob\", Symbol.O)\ngame = Game(alice, bob, 3)\n# X plays (0,0), (0,1), (0,2)",
      output: "GameStatus.WINNER_X, game.get_winner().name == \"Alice\"",
      note: "Top row completes on move five.",
    },
    {
      input: "# Moves fill the board with no line",
      output: "GameStatus.DRAW, game.get_winner() is None",
    },
    {
      input: "game.make_move(occupied_row, occupied_col)",
      output: "raises InvalidMoveError",
    },
  ],
  "lru-cache": [
    {
      input:
        "cache = LRUCache(2)\ncache.put(1, 1); cache.put(2, 2); cache.get(1); cache.put(3, 3)",
      output: "cache.get(2) == -1, cache.get(1) == 1, cache.get(3) == 3",
      note: "Key 2 was least recently used.",
    },
    {
      input: "cache.put(1, 10); cache.put(3, 3)",
      output: "Key 2 evicted; cache.get(1) == 10",
    },
  ],
  "rate-limiter": [
    {
      input:
        'limiter = SlidingWindowRateLimiter(2, 1000)\nlimiter.allow("a", 0); limiter.allow("a", 100); limiter.allow("a", 200)',
      output: "True, True, False",
    },
    {
      input: 'limiter.allow("a", 1000); limiter.allow("a", 1100)',
      output: "True, True",
      note: "At 1000 the request from 0 expires; at 1100 the request from 100 expires.",
    },
    {
      input:
        'limiter = SlidingWindowRateLimiter(1, 100)\nlimiter.allow("a", 0); limiter.allow("a", 50); limiter.allow("a", 100)',
      output: "True, False, True",
      note: "The rejected request at 50 was not recorded.",
    },
  ],
  "parking-lot": [
    {
      input:
        'lot = ParkingLot(spots, HourlyPricing(20, 1))\nlot.park(Vehicle("KA-01", "CAR"), 0)\nlot.unpark("KA-01", 2).fee',
      output: "40",
      note: "2 hours billed at 20.",
    },
    {
      input:
        'lot.park(Vehicle("KA-01", "CAR"), 0)\nlot.unpark("KA-01", 0.2).fee',
      output: "20",
      note: "Minimum one hour applies.",
    },
    {
      input: 'lot.park(Vehicle("KA-02", "CAR"), 0)  # full car lot',
      output: "raises ValueError",
    },
  ],
  "vending-machine": [
    {
      input:
        'vm = VendingMachine(products)\nvm.select_item("A1")\nvm.insert_money(10); vm.insert_money(15)\nvm.dispense()',
      output: '{"product": "Cola", "change": 0}',
      note: "State: IDLE -> SELECTING -> PAID -> IDLE.",
    },
    {
      input: 'vm.select_item("A1"); vm.insert_money(30); vm.dispense()',
      output: '{"product": "Cola", "change": 5}',
    },
    {
      input: 'vm.select_item("A1"); vm.insert_money(10); vm.cancel()',
      output: "refund 10, state IDLE",
    },
    {
      input: "vm.insert_money(10)  # while IDLE",
      output: "raises ValueError",
    },
  ],
  splitwise: [
    {
      input:
        'sw = Splitwise()\nsw.add_user("Alice"); sw.add_user("Bob"); sw.add_user("Carol")\nsw.add_expense({\n    "description": "Dinner",\n    "paidBy": "Alice",\n    "amount": 300,\n    "participants": ["Alice", "Bob", "Carol"],\n})\nsw.get_balances()',
      output: "{'Alice': 200, 'Bob': -100, 'Carol': -100}",
      note: "settle_up: Bob -> Alice 100, Carol -> Alice 100.",
    },
    {
      input:
        'sw.add_expense({\n    "description": "Hotel",\n    "paidBy": "Alice",\n    "amount": 500,\n    "splitType": "EXACT",\n    "shares": {"Alice": 100, "Bob": 400},\n})',
      output: "Alice +400, Bob -400",
    },
    {
      input:
        'sw.add_expense({\n    "description": "Trip",\n    "paidBy": "Alice",\n    "amount": 400,\n    "splitType": "PERCENT",\n    "shares": {"Alice": 25, "Bob": 75},\n})',
      output: "Alice +300, Bob -300",
    },
  ],
  "singleton-logger": [
    {
      input: "Logger.get_instance() is Logger.get_instance()",
      output: "True",
    },
    {
      input:
        'Logger.get_instance().log("INFO", "started")\nLogger.get_instance().get_logs()[0]',
      output: '{"level": "INFO", "message": "started"}',
    },
  ],
  "builder-pizza": [
    {
      input: 'PizzaBuilder().add_topping("cheese").build()',
      output: 'Pizza { size: "medium", toppings: ("cheese",) }',
    },
    {
      input:
        'PizzaBuilder().size("large").add_topping("olives").add_topping("basil").build()',
      output: 'size "large", two toppings',
    },
    {
      input: "PizzaBuilder().build()",
      output: "raises ValueError",
    },
  ],
  "factory-notification": [
    {
      input: 'NotificationFactory.create("email")',
      output: "EmailNotification instance",
    },
    {
      input: 'NotificationFactory.create("sms").send("+91123", "Hi")',
      output: '"SMS to +91123: Hi"',
    },
    {
      input: 'NotificationFactory.create("fax")',
      output: "raises ValueError",
    },
  ],
  "decorator-coffee": [
    {
      input: "Coffee()",
      output: 'cost() 100, description() "Coffee"',
    },
    {
      input: "MilkDecorator(Coffee())",
      output: 'cost() 120, description() "Coffee + Milk"',
    },
    {
      input: "SugarDecorator(MilkDecorator(Coffee()))",
      output: 'cost() 130, description() "Coffee + Milk + Sugar"',
    },
  ],
  "strategy-payment": [
    {
      input: "Checkout(CardPayment()).pay(250)",
      output: '"Card paid 250"',
    },
    {
      input: "checkout.set_strategy(UpiPayment()).pay(99)",
      output: '"UPI paid 99"',
    },
    {
      input: "WalletPayment(100).pay(40)",
      output: '"Wallet paid 40 (balance 60)"',
    },
  ],
  "observer-event-bus": [
    {
      input:
        'bus.subscribe("order", lambda payload: seen.append(payload))\nbus.publish("order", "id=1")',
      output: 'seen: ["id=1"]',
    },
    {
      input:
        'off = bus.subscribe("order", handler)\noff()\nbus.publish("order", None)',
      output: "handler not called",
    },
    {
      input:
        'bus.once("ready", handler)\nbus.publish("ready", "go")\nbus.publish("ready", "again")',
      output: "handler called once",
    },
  ],
};
