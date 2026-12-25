import type { CodeVariant } from "../../../types";

const NOTE =
  "C# follows the same contracts with PascalCase methods and properties. The harness appends a Program class to the same file.";

export const csharpLldB: Record<string, CodeVariant> = {
  "parking-lot": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `
using System;
using System.Collections.Generic;

public class Vehicle
{
    public string Plate { get; private set; }
    public string Type { get; private set; }

    public Vehicle(string plate, string type)
    {
        if (string.IsNullOrEmpty(plate)) throw new ArgumentException("Plate is required");
        if (type != "CAR" && type != "BIKE")
            throw new ArgumentException("Unsupported vehicle type: " + type);
        Plate = plate;
        Type = type;
    }
}

public class ParkingSpot
{
    public string Id { get; private set; }
    public string Type { get; private set; }
    public Vehicle Vehicle { get; private set; }

    public ParkingSpot(string id, string type)
    {
        if (type != "CAR" && type != "BIKE")
            throw new ArgumentException("Unsupported spot type: " + type);
        Id = id;
        Type = type;
    }

    public bool IsFree() { return Vehicle == null; }

    public void Occupy(Vehicle vehicle)
    {
        // TODO: reject occupied spots, reject wrong vehicle type, then assign vehicle.
    }

    public void Release()
    {
        // TODO: reject if already free, then clear the vehicle.
    }
}

public class HourlyPricing
{
    private readonly double rate;
    private readonly double minimumHours;

    public HourlyPricing(double rate, double minimumHours)
    {
        if (!(rate > 0)) throw new ArgumentException("Rate must be positive");
        if (!(minimumHours > 0)) throw new ArgumentException("Minimum hours must be positive");
        this.rate = rate;
        this.minimumHours = minimumHours;
    }

    public double Price(double hours)
    {
        // TODO: reject negative hours; bill max(minimumHours, ceil(hours)) * rate.
        return 0;
    }
}

public class Ticket
{
    public Vehicle Vehicle { get; private set; }
    public ParkingSpot Spot { get; private set; }
    public double EntryTime { get; private set; }

    public Ticket(Vehicle vehicle, ParkingSpot spot, double entryTime)
    {
        Vehicle = vehicle;
        Spot = spot;
        EntryTime = entryTime;
    }
}

public class UnparkResult
{
    public Ticket Ticket { get; private set; }
    public double Fee { get; private set; }

    public UnparkResult(Ticket ticket, double fee)
    {
        Ticket = ticket;
        Fee = fee;
    }
}

public class ParkingLot
{
    private readonly List<ParkingSpot> spots;
    private readonly HourlyPricing pricing;
    private readonly Dictionary<string, Ticket> active = new Dictionary<string, Ticket>();

    public ParkingLot(List<ParkingSpot> spots, HourlyPricing pricing)
    {
        this.spots = new List<ParkingSpot>(spots);
        this.pricing = pricing;
    }

    public Ticket Park(Vehicle vehicle)
    {
        return Park(vehicle, 0);
    }

    public Ticket Park(Vehicle vehicle, double entryTime)
    {
        // TODO: reject duplicate active plate, find compatible free spot,
        // occupy it, create a ticket, store it, and return the ticket.
        return null;
    }

    public UnparkResult Unpark(string plate)
    {
        return Unpark(plate, 0);
    }

    public UnparkResult Unpark(string plate, double exitTime)
    {
        // TODO: validate active ticket and time, compute fee, release spot,
        // remove active ticket, return { ticket, fee }.
        return null;
    }

    public int FreeSpots()
    {
        return FreeSpots(null);
    }

    public int FreeSpots(string type)
    {
        // TODO: count free spots, optionally filtered by type.
        return 0;
    }

    public Ticket GetActiveTicket(string plate)
    {
        Ticket ticket;
        return active.TryGetValue(plate, out ticket) ? ticket : null;
    }
}`,
    testCode: `static ParkingLot MakeLot()
{
    List<ParkingSpot> spots = new List<ParkingSpot>();
    spots.Add(new ParkingSpot("C1", "CAR"));
    spots.Add(new ParkingSpot("C2", "CAR"));
    spots.Add(new ParkingSpot("B1", "BIKE"));
    return new ParkingLot(spots, new HourlyPricing(20, 1));
}

static void Main(string[] args)
{
    test("spot guards occupancy and vehicle type", () =>
    {
        ParkingSpot spot = new ParkingSpot("C1", "CAR");
        Vehicle car = new Vehicle("KA-01", "CAR");
        Vehicle bike = new Vehicle("KA-02", "BIKE");
        assertTrue(spot.IsFree());
        assertThrows(() => spot.Occupy(bike));
        spot.Occupy(car);
        assertEqual(spot.IsFree(), false);
        assertEqual(spot.Vehicle.Plate, "KA-01");
        assertThrows(() => spot.Occupy(new Vehicle("KA-03", "CAR")));
        spot.Release();
        assertTrue(spot.IsFree());
        assertThrows(() => spot.Release());
    });

    test("pricing applies minimum hours and rounds partial hours up", () =>
    {
        HourlyPricing pricing = new HourlyPricing(20, 1);
        assertClose(pricing.Price(0), 20);
        assertClose(pricing.Price(0.2), 20);
        assertClose(pricing.Price(2), 40);
        assertClose(pricing.Price(2.1), 60);
        assertThrows(() => pricing.Price(-1));
    });

    test("parking assigns first compatible spot and issues a ticket", () =>
    {
        ParkingLot lot = MakeLot();
        Vehicle car = new Vehicle("KA-01", "CAR");
        Ticket ticket = lot.Park(car, 5);
        assertEqual(ticket.Vehicle.Plate, "KA-01");
        assertEqual(ticket.Spot.Id, "C1");
        assertEqual(ticket.EntryTime, 5.0);
        assertEqual(lot.GetActiveTicket("KA-01").Spot.Id, "C1");
        assertEqual(lot.FreeSpots(), 2);
        assertEqual(lot.FreeSpots("CAR"), 1);
        assertEqual(lot.FreeSpots("BIKE"), 1);
    });

    test("duplicate plate is rejected while vehicle is parked", () =>
    {
        ParkingLot lot = MakeLot();
        lot.Park(new Vehicle("KA-01", "CAR"), 0);
        assertThrows(() => lot.Park(new Vehicle("KA-01", "BIKE"), 1));
        assertEqual(lot.FreeSpots(), 2);
    });

    test("vehicle types only use matching spots", () =>
    {
        List<ParkingSpot> spots = new List<ParkingSpot>();
        spots.Add(new ParkingSpot("B1", "BIKE"));
        ParkingLot lot = new ParkingLot(spots, new HourlyPricing(10, 1));
        assertThrows(() => lot.Park(new Vehicle("KA-01", "CAR"), 0));
        Ticket ticket = lot.Park(new Vehicle("KA-02", "BIKE"), 0);
        assertEqual(ticket.Spot.Id, "B1");
    });

    test("unpark computes fee, frees spot, and closes ticket", () =>
    {
        ParkingLot lot = MakeLot();
        lot.Park(new Vehicle("KA-01", "CAR"), 0);
        UnparkResult result = lot.Unpark("KA-01", 2);
        assertEqual(result.Ticket.Vehicle.Plate, "KA-01");
        assertClose(result.Fee, 40);
        assertEqual(lot.FreeSpots("CAR"), 2);
        assertEqual(lot.GetActiveTicket("KA-01"), null);
        assertThrows(() => lot.Unpark("KA-01", 3));
    });

    test("invalid exit time leaves state unchanged", () =>
    {
        ParkingLot lot = MakeLot();
        lot.Park(new Vehicle("KA-01", "CAR"), 10);
        assertThrows(() => lot.Unpark("KA-01", 9));
        assertTrue(lot.GetActiveTicket("KA-01") != null);
        assertEqual(lot.FreeSpots("CAR"), 1);
    });

    test("full lot rejects new vehicle until a spot is released", () =>
    {
        List<ParkingSpot> spots = new List<ParkingSpot>();
        spots.Add(new ParkingSpot("C1", "CAR"));
        ParkingLot lot = new ParkingLot(spots, new HourlyPricing(10, 1));
        Vehicle first = new Vehicle("KA-01", "CAR");
        Vehicle second = new Vehicle("KA-02", "CAR");
        lot.Park(first, 0);
        assertThrows(() => lot.Park(second, 0));
        lot.Unpark("KA-01", 1);
        Ticket ticket = lot.Park(second, 2);
        assertEqual(ticket.Spot.Id, "C1");
    });
}`,
    solutionCode: `
using System;
using System.Collections.Generic;

public class Vehicle
{
    public string Plate { get; private set; }
    public string Type { get; private set; }

    public Vehicle(string plate, string type)
    {
        if (string.IsNullOrEmpty(plate)) throw new ArgumentException("Plate is required");
        if (type != "CAR" && type != "BIKE")
            throw new ArgumentException("Unsupported vehicle type: " + type);
        Plate = plate;
        Type = type;
    }
}

public class ParkingSpot
{
    public string Id { get; private set; }
    public string Type { get; private set; }
    public Vehicle Vehicle { get; private set; }

    public ParkingSpot(string id, string type)
    {
        if (type != "CAR" && type != "BIKE")
            throw new ArgumentException("Unsupported spot type: " + type);
        Id = id;
        Type = type;
    }

    public bool IsFree() { return Vehicle == null; }

    public void Occupy(Vehicle vehicle)
    {
        if (!IsFree()) throw new InvalidOperationException("Spot " + Id + " is already occupied");
        if (vehicle == null || vehicle.Type != Type)
            throw new ArgumentException("Vehicle type not allowed for spot " + Id);
        Vehicle = vehicle;
    }

    public void Release()
    {
        if (IsFree()) throw new InvalidOperationException("Spot " + Id + " is already free");
        Vehicle = null;
    }
}

public class HourlyPricing
{
    private readonly double rate;
    private readonly double minimumHours;

    public HourlyPricing(double rate, double minimumHours)
    {
        if (!(rate > 0)) throw new ArgumentException("Rate must be positive");
        if (!(minimumHours > 0)) throw new ArgumentException("Minimum hours must be positive");
        this.rate = rate;
        this.minimumHours = minimumHours;
    }

    public double Price(double hours)
    {
        if (double.IsNaN(hours) || double.IsInfinity(hours) || hours < 0)
            throw new ArgumentException("Hours must be a non-negative number");
        double billableHours = Math.Max(minimumHours, Math.Ceiling(hours));
        return billableHours * rate;
    }
}

public class Ticket
{
    public Vehicle Vehicle { get; private set; }
    public ParkingSpot Spot { get; private set; }
    public double EntryTime { get; private set; }

    public Ticket(Vehicle vehicle, ParkingSpot spot, double entryTime)
    {
        Vehicle = vehicle;
        Spot = spot;
        EntryTime = entryTime;
    }
}

public class UnparkResult
{
    public Ticket Ticket { get; private set; }
    public double Fee { get; private set; }

    public UnparkResult(Ticket ticket, double fee)
    {
        Ticket = ticket;
        Fee = fee;
    }
}

public class ParkingLot
{
    private readonly List<ParkingSpot> spots;
    private readonly HourlyPricing pricing;
    private readonly Dictionary<string, Ticket> active = new Dictionary<string, Ticket>();

    public ParkingLot(List<ParkingSpot> spots, HourlyPricing pricing)
    {
        this.spots = new List<ParkingSpot>(spots);
        this.pricing = pricing;
    }

    public Ticket Park(Vehicle vehicle)
    {
        return Park(vehicle, 0);
    }

    public Ticket Park(Vehicle vehicle, double entryTime)
    {
        if (active.ContainsKey(vehicle.Plate))
            throw new InvalidOperationException("Vehicle " + vehicle.Plate + " is already parked");
        ParkingSpot spot = null;
        foreach (ParkingSpot candidate in spots)
        {
            if (candidate.IsFree() && candidate.Type == vehicle.Type)
            {
                spot = candidate;
                break;
            }
        }
        if (spot == null)
            throw new InvalidOperationException("No available spot for " + vehicle.Type);
        spot.Occupy(vehicle);
        Ticket ticket = new Ticket(vehicle, spot, entryTime);
        active[vehicle.Plate] = ticket;
        return ticket;
    }

    public UnparkResult Unpark(string plate)
    {
        return Unpark(plate, 0);
    }

    public UnparkResult Unpark(string plate, double exitTime)
    {
        Ticket ticket;
        if (!active.TryGetValue(plate, out ticket))
            throw new ArgumentException("No active ticket for plate " + plate);
        if (exitTime < ticket.EntryTime)
            throw new ArgumentException("Exit time cannot be before entry time");
        double fee = pricing.Price(exitTime - ticket.EntryTime);
        ticket.Spot.Release();
        active.Remove(plate);
        return new UnparkResult(ticket, fee);
    }

    public int FreeSpots()
    {
        return FreeSpots(null);
    }

    public int FreeSpots(string type)
    {
        int count = 0;
        foreach (ParkingSpot spot in spots)
        {
            if (spot.IsFree() && (type == null || spot.Type == type)) count++;
        }
        return count;
    }

    public Ticket GetActiveTicket(string plate)
    {
        Ticket ticket;
        return active.TryGetValue(plate, out ticket) ? ticket : null;
    }
}`,
  },

  "vending-machine": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `
using System;
using System.Collections.Generic;

public enum State { Idle, Selecting, Paid, Dispensing }

public class Product
{
    public string Code { get; private set; }
    public string Name { get; private set; }
    public double Price { get; private set; }
    public int Quantity { get; set; }

    public Product(string code, string name, double price, int quantity)
    {
        Code = code;
        Name = name;
        Price = price;
        Quantity = quantity;
    }
}

public class DispenseResult
{
    public string Product { get; private set; }
    public double Change { get; private set; }

    public DispenseResult(string product, double change)
    {
        Product = product;
        Change = change;
    }
}

public class VendingMachine
{
    private readonly Dictionary<string, Product> products = new Dictionary<string, Product>();
    private State state = State.Idle;
    private string selectedCode = null;
    private double balance = 0;

    public VendingMachine(List<Product> products)
    {
        foreach (Product product in products)
        {
            if (string.IsNullOrEmpty(product.Code))
                throw new ArgumentException("Product code required");
            if (!(product.Price > 0))
                throw new ArgumentException("Price must be positive");
            if (product.Quantity < 0)
                throw new ArgumentException("Quantity must be a non-negative integer");
            this.products[product.Code] = new Product(product.Code, product.Name, product.Price, product.Quantity);
        }
    }

    public State State { get { return state; } }
    public double Balance { get { return balance; } }

    public Product GetProduct(string code)
    {
        Product product;
        if (!products.TryGetValue(code, out product)) return null;
        return new Product(product.Code, product.Name, product.Price, product.Quantity);
    }

    public void SelectItem(string code)
    {
        // TODO: only in Idle; validate code exists and quantity > 0;
        // select product and move to Selecting.
    }

    public void InsertMoney(double amount)
    {
        // TODO: validate amount; allowed in Selecting or Paid;
        // accumulate balance and move to Paid once enough.
    }

    public DispenseResult Dispense()
    {
        // TODO: only in Paid; decrement quantity, reset machine,
        // return { product: name, change }.
        return null;
    }

    public double Cancel()
    {
        // TODO: allowed in Selecting or Paid; refund balance, reset,
        // return refund amount.
        return 0;
    }
}`,
    testCode: `static VendingMachine MakeMachine()
{
    return new VendingMachine(new List<Product>
    {
        new Product("A1", "Cola", 25, 2),
        new Product("B1", "Chips", 15, 1),
        new Product("C1", "Water", 10, 0)
    });
}

static void Main(string[] args)
{
    test("initial state, balance, and product copy", () =>
    {
        VendingMachine machine = MakeMachine();
        assertEqual(machine.State, State.Idle);
        assertClose(machine.Balance, 0);
        Product cola = machine.GetProduct("A1");
        assertEqual(cola.Name, "Cola");
        cola.Quantity = 99;
        assertEqual(machine.GetProduct("A1").Quantity, 2);
        assertEqual(machine.GetProduct("missing"), null);
    });

    test("happy path: select, pay, dispense with change", () =>
    {
        VendingMachine machine = MakeMachine();
        machine.SelectItem("A1");
        assertEqual(machine.State, State.Selecting);
        machine.InsertMoney(10);
        assertEqual(machine.State, State.Selecting);
        assertClose(machine.Balance, 10);
        assertThrows(() => machine.Dispense());
        machine.InsertMoney(15);
        assertEqual(machine.State, State.Paid);
        machine.InsertMoney(5);
        assertClose(machine.Balance, 30);
        DispenseResult result = machine.Dispense();
        assertEqual(result.Product, "Cola");
        assertClose(result.Change, 5);
        assertEqual(machine.State, State.Idle);
        assertClose(machine.Balance, 0);
        assertEqual(machine.GetProduct("A1").Quantity, 1);
    });

    test("dispense resets selection so another dispense needs a new selection", () =>
    {
        VendingMachine machine = MakeMachine();
        machine.SelectItem("A1");
        machine.InsertMoney(25);
        machine.Dispense();
        assertThrows(() => machine.Dispense());
        assertThrows(() => machine.InsertMoney(5));
    });

    test("unknown and out-of-stock products are rejected", () =>
    {
        VendingMachine machine = MakeMachine();
        assertThrows(() => machine.SelectItem("ZZ"));
        assertEqual(machine.State, State.Idle);
        assertThrows(() => machine.SelectItem("C1"));
        assertEqual(machine.State, State.Idle);
    });

    test("run out of stock after last unit is dispensed", () =>
    {
        VendingMachine machine = MakeMachine();
        machine.SelectItem("B1");
        machine.InsertMoney(15);
        machine.Dispense();
        assertEqual(machine.GetProduct("B1").Quantity, 0);
        assertThrows(() => machine.SelectItem("B1"));
    });

    test("cancel refunds partial or full payment and resets state", () =>
    {
        VendingMachine machine = MakeMachine();
        machine.SelectItem("A1");
        machine.InsertMoney(10);
        assertClose(machine.Cancel(), 10);
        assertEqual(machine.State, State.Idle);
        assertClose(machine.Balance, 0);
        assertThrows(() => machine.Cancel());

        machine.SelectItem("A1");
        machine.InsertMoney(30);
        assertClose(machine.Cancel(), 30);
        assertEqual(machine.State, State.Idle);
        assertEqual(machine.GetProduct("A1").Quantity, 2);
    });

    test("invalid operations by state and invalid amounts are rejected", () =>
    {
        VendingMachine machine = MakeMachine();
        assertThrows(() => machine.InsertMoney(10));
        assertThrows(() => machine.Dispense());
        assertThrows(() => machine.Cancel());
        machine.SelectItem("A1");
        assertThrows(() => machine.SelectItem("B1"));
        assertThrows(() => machine.InsertMoney(0));
        assertThrows(() => machine.InsertMoney(-5));
        assertThrows(() => machine.InsertMoney(double.NaN));
        assertEqual(machine.State, State.Selecting);
    });
}`,
    solutionCode: `
using System;
using System.Collections.Generic;

public enum State { Idle, Selecting, Paid, Dispensing }

public class Product
{
    public string Code { get; private set; }
    public string Name { get; private set; }
    public double Price { get; private set; }
    public int Quantity { get; set; }

    public Product(string code, string name, double price, int quantity)
    {
        Code = code;
        Name = name;
        Price = price;
        Quantity = quantity;
    }
}

public class DispenseResult
{
    public string Product { get; private set; }
    public double Change { get; private set; }

    public DispenseResult(string product, double change)
    {
        Product = product;
        Change = change;
    }
}

public class VendingMachine
{
    private readonly Dictionary<string, Product> products = new Dictionary<string, Product>();
    private State state = State.Idle;
    private string selectedCode = null;
    private double balance = 0;

    public VendingMachine(List<Product> products)
    {
        foreach (Product product in products)
        {
            if (string.IsNullOrEmpty(product.Code))
                throw new ArgumentException("Product code required");
            if (!(product.Price > 0))
                throw new ArgumentException("Price must be positive");
            if (product.Quantity < 0)
                throw new ArgumentException("Quantity must be a non-negative integer");
            this.products[product.Code] = new Product(product.Code, product.Name, product.Price, product.Quantity);
        }
    }

    public State State { get { return state; } }
    public double Balance { get { return balance; } }

    public Product GetProduct(string code)
    {
        Product product;
        if (!products.TryGetValue(code, out product)) return null;
        return new Product(product.Code, product.Name, product.Price, product.Quantity);
    }

    public void SelectItem(string code)
    {
        if (state != State.Idle) throw new InvalidOperationException("An item is already selected");
        Product product;
        if (!products.TryGetValue(code, out product))
            throw new ArgumentException("Unknown product code: " + code);
        if (product.Quantity <= 0)
            throw new InvalidOperationException(product.Name + " is out of stock");
        selectedCode = code;
        state = State.Selecting;
    }

    public void InsertMoney(double amount)
    {
        if (double.IsNaN(amount) || double.IsInfinity(amount) || amount <= 0)
            throw new ArgumentException("Amount must be a positive number");
        if (state == State.Idle)
            throw new InvalidOperationException("Select an item before inserting money");
        if (state != State.Selecting && state != State.Paid)
            throw new InvalidOperationException("Cannot accept money now");
        balance += amount;
        Product product = products[selectedCode];
        if (balance >= product.Price) state = State.Paid;
    }

    public DispenseResult Dispense()
    {
        if (state == State.Selecting)
        {
            Product product = products[selectedCode];
            throw new InvalidOperationException("Insufficient funds: need " + (product.Price - balance) + " more");
        }
        if (state != State.Paid) throw new InvalidOperationException("No item selected");
        Product selected = products[selectedCode];
        double change = balance - selected.Price;
        selected.Quantity = selected.Quantity - 1;
        string name = selected.Name;
        state = State.Dispensing;
        Reset();
        return new DispenseResult(name, change);
    }

    public double Cancel()
    {
        if (state != State.Selecting && state != State.Paid)
            throw new InvalidOperationException("Nothing to cancel");
        double refund = balance;
        Reset();
        return refund;
    }

    private void Reset()
    {
        selectedCode = null;
        balance = 0;
        state = State.Idle;
    }
}`,
  },

  splitwise: {
    file: "Program.cs",
    note: NOTE,
    starterCode: `
using System;
using System.Collections.Generic;

public class User
{
    public string Name { get; private set; }

    public User(string name)
    {
        if (name == null || name.Trim().Length == 0)
            throw new ArgumentException("User name is required");
        Name = name.Trim();
    }
}

public class Expense
{
    public string Description { get; private set; }
    public string PaidBy { get; private set; }
    public double Amount { get; private set; }
    public List<string> Participants { get; private set; }
    public string SplitType { get; private set; }
    public Dictionary<string, double> Shares { get; private set; }

    public Expense(string description, string paidBy, double amount, List<string> participants)
        : this(description, paidBy, amount, participants, "EQUAL", null) { }

    public Expense(string description, string paidBy, double amount, string splitType, Dictionary<string, double> shares)
        : this(description, paidBy, amount, null, splitType, shares) { }

    public Expense(string description, string paidBy, double amount, List<string> participants, string splitType, Dictionary<string, double> shares)
    {
        Description = description;
        PaidBy = paidBy;
        Amount = amount;
        Participants = participants == null ? null : new List<string>(participants);
        SplitType = splitType == null ? "EQUAL" : splitType;
        Shares = shares == null ? null : new Dictionary<string, double>(shares);
    }
}

public class Transaction
{
    public string From { get; private set; }
    public string To { get; private set; }
    public double Amount { get; private set; }

    public Transaction(string from, string to, double amount)
    {
        From = from;
        To = to;
        Amount = amount;
    }
}

public class Splitwise
{
    private readonly Dictionary<string, User> users = new Dictionary<string, User>();
    private readonly Dictionary<string, long> balancesCents = new Dictionary<string, long>();
    private readonly List<Expense> expenses = new List<Expense>();

    public User AddUser(string name)
    {
        // TODO: validate uniqueness, store user with zero balance, return user.
        return null;
    }

    public void AddExpense(Expense expense)
    {
        // TODO: validate description, paidBy, amount, participants/shares, splitType.
        // Compute owed cents per participant, update balances, store expense.
    }

    public Dictionary<string, double> GetBalances()
    {
        // TODO: return a map with every user's balance in currency units.
        return new Dictionary<string, double>();
    }

    public List<Transaction> SettleUp()
    {
        // TODO: greedily match debtors and creditors into minimal transactions.
        return new List<Transaction>();
    }
}`,
    testCode: `static Splitwise MakeGroup()
{
    Splitwise sw = new Splitwise();
    sw.AddUser("Alice");
    sw.AddUser("Bob");
    sw.AddUser("Carol");
    return sw;
}

static Dictionary<string, double> Balances(params object[] pairs)
{
    Dictionary<string, double> result = new Dictionary<string, double>();
    for (int i = 0; i < pairs.Length; i += 2)
        result[(string)pairs[i]] = (double)pairs[i + 1];
    return result;
}

static void Main(string[] args)
{
    test("addUser validates names and initializes zero balances", () =>
    {
        Splitwise sw = new Splitwise();
        User alice = sw.AddUser("Alice");
        assertEqual(alice.Name, "Alice");
        assertThrows(() => sw.AddUser("Alice"));
        assertThrows(() => sw.AddUser("  "));
        assertDeepEqual(sw.GetBalances(), Balances("Alice", 0.0));
    });

    test("equal split updates balances correctly", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Dinner", "Alice", 300, new List<string> { "Alice", "Bob", "Carol" }, "EQUAL", null));
        assertDeepEqual(sw.GetBalances(), Balances("Alice", 200.0, "Bob", -100.0, "Carol", -100.0));
    });

    test("multiple expenses accumulate and stay zero-sum", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Cab", "Alice", 200, new List<string> { "Alice", "Bob" }));
        sw.AddExpense(new Expense("Snacks", "Bob", 90, new List<string> { "Alice", "Bob", "Carol" }, "EQUAL", null));
        Dictionary<string, double> b = sw.GetBalances();
        assertDeepEqual(b, Balances("Alice", 70.0, "Bob", -40.0, "Carol", -30.0));
        assertClose(b["Alice"] + b["Bob"] + b["Carol"], 0);
    });

    test("exact split uses shares and validates total", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Hotel", "Alice", 500, "EXACT", new Dictionary<string, double> { { "Alice", 100.0 }, { "Bob", 400.0 } }));
        assertDeepEqual(sw.GetBalances(), Balances("Alice", 400.0, "Bob", -400.0, "Carol", 0.0));
        Dictionary<string, double> before = sw.GetBalances();
        assertThrows(() => sw.AddExpense(new Expense("Bad exact", "Alice", 500, "EXACT", new Dictionary<string, double> { { "Alice", 100.0 }, { "Bob", 300.0 } })));
        assertDeepEqual(sw.GetBalances(), before);
    });

    test("percent split uses shares and validates total 100", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Trip", "Alice", 400, "PERCENT", new Dictionary<string, double> { { "Alice", 25.0 }, { "Bob", 75.0 } }));
        assertDeepEqual(sw.GetBalances(), Balances("Alice", 300.0, "Bob", -300.0, "Carol", 0.0));
        assertThrows(() => sw.AddExpense(new Expense("Bad percent", "Alice", 400, "PERCENT", new Dictionary<string, double> { { "Alice", 20.0 }, { "Bob", 70.0 } })));
    });

    test("invalid expenses throw and do not mutate state", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Dinner", "Alice", 300, new List<string> { "Alice", "Bob", "Carol" }));
        Dictionary<string, double> before = sw.GetBalances();
        assertThrows(() => sw.AddExpense(new Expense("Unknown payer", "Zed", 10, new List<string> { "Alice", "Bob" })));
        assertThrows(() => sw.AddExpense(new Expense("Unknown participant", "Alice", 10, new List<string> { "Alice", "Zed" })));
        assertThrows(() => sw.AddExpense(new Expense("Negative", "Alice", -10, new List<string> { "Alice", "Bob" })));
        assertThrows(() => sw.AddExpense(new Expense("Empty participants", "Alice", 10, new List<string>())));
        assertThrows(() => sw.AddExpense(new Expense("Bad type", "Alice", 10, new List<string> { "Alice", "Bob" }, "MAGIC", null)));
        assertDeepEqual(sw.GetBalances(), before);
    });

    test("equal split distributes cents with no drift", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Coffee", "Alice", 1, new List<string> { "Alice", "Bob", "Carol" }));
        Dictionary<string, double> b = sw.GetBalances();
        assertClose(b["Alice"] + b["Bob"] + b["Carol"], 0, 1e-9);
        assertClose(b["Alice"], 0.66);
        assertClose(b["Bob"], -0.33);
        assertClose(b["Carol"], -0.33);
    });

    test("settleUp clears all balances with minimal transfers", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddExpense(new Expense("Dinner", "Alice", 300, new List<string> { "Alice", "Bob", "Carol" }));
        List<Transaction> transactions = sw.SettleUp();
        assertEqual(transactions.Count, 2);
        Dictionary<string, double> balances = sw.GetBalances();
        foreach (Transaction t in transactions)
        {
            assertTrue(t.Amount > 0);
            assertTrue(balances.ContainsKey(t.From));
            assertTrue(balances.ContainsKey(t.To));
            balances[t.From] = balances[t.From] + t.Amount;
            balances[t.To] = balances[t.To] - t.Amount;
        }
        foreach (string key in balances.Keys) assertClose(balances[key], 0);
    });

    test("settleUp handles mixed balances and multiple expenses", () =>
    {
        Splitwise sw = MakeGroup();
        sw.AddUser("Dave");
        sw.AddExpense(new Expense("Cab", "Alice", 200, new List<string> { "Alice", "Bob" }));
        sw.AddExpense(new Expense("Snacks", "Bob", 90, new List<string> { "Alice", "Bob", "Carol" }));
        sw.AddExpense(new Expense("Ticket", "Dave", 40, new List<string> { "Carol", "Dave" }));
        List<Transaction> transactions = sw.SettleUp();
        Dictionary<string, double> balances = sw.GetBalances();
        foreach (Transaction t in transactions)
        {
            balances[t.From] = balances[t.From] + t.Amount;
            balances[t.To] = balances[t.To] - t.Amount;
        }
        foreach (string key in balances.Keys) assertClose(balances[key], 0);
        assertTrue(transactions.Count <= 3);
    });
}`,
    solutionCode: `
using System;
using System.Collections.Generic;

public class User
{
    public string Name { get; private set; }

    public User(string name)
    {
        if (name == null || name.Trim().Length == 0)
            throw new ArgumentException("User name is required");
        Name = name.Trim();
    }
}

public class Expense
{
    public string Description { get; private set; }
    public string PaidBy { get; private set; }
    public double Amount { get; private set; }
    public List<string> Participants { get; private set; }
    public string SplitType { get; private set; }
    public Dictionary<string, double> Shares { get; private set; }

    public Expense(string description, string paidBy, double amount, List<string> participants)
        : this(description, paidBy, amount, participants, "EQUAL", null) { }

    public Expense(string description, string paidBy, double amount, string splitType, Dictionary<string, double> shares)
        : this(description, paidBy, amount, null, splitType, shares) { }

    public Expense(string description, string paidBy, double amount, List<string> participants, string splitType, Dictionary<string, double> shares)
    {
        Description = description;
        PaidBy = paidBy;
        Amount = amount;
        Participants = participants == null ? null : new List<string>(participants);
        SplitType = splitType == null ? "EQUAL" : splitType;
        Shares = shares == null ? null : new Dictionary<string, double>(shares);
    }
}

public class Transaction
{
    public string From { get; private set; }
    public string To { get; private set; }
    public double Amount { get; private set; }

    public Transaction(string from, string to, double amount)
    {
        From = from;
        To = to;
        Amount = amount;
    }
}

public class Splitwise
{
    private readonly Dictionary<string, User> users = new Dictionary<string, User>();
    private readonly Dictionary<string, long> balancesCents = new Dictionary<string, long>();
    private readonly List<Expense> expenses = new List<Expense>();

    public User AddUser(string name)
    {
        User user = new User(name);
        if (users.ContainsKey(user.Name))
            throw new ArgumentException("User already exists: " + user.Name);
        users[user.Name] = user;
        balancesCents[user.Name] = 0L;
        return user;
    }

    private void RequireUser(string name)
    {
        if (!users.ContainsKey(name)) throw new ArgumentException("Unknown user: " + name);
    }

    private static long ToCents(double value)
    {
        return (long)Math.Round(value * 100, MidpointRounding.AwayFromZero);
    }

    private Dictionary<string, long> ComputeShares(Expense expense, long amountCents)
    {
        string splitType = expense.SplitType == null ? "EQUAL" : expense.SplitType;

        if (splitType == "EQUAL")
        {
            List<string> participants = expense.Participants;
            if (participants == null || participants.Count == 0)
                throw new ArgumentException("EQUAL split requires at least one participant");
            HashSet<string> seen = new HashSet<string>();
            foreach (string name in participants)
            {
                if (!seen.Add(name)) throw new ArgumentException("Duplicate participants are not allowed");
                RequireUser(name);
            }
            long baseShare = amountCents / participants.Count;
            long remainder = amountCents - baseShare * participants.Count;
            Dictionary<string, long> result = new Dictionary<string, long>();
            for (int i = 0; i < participants.Count; i++)
                result[participants[i]] = baseShare + (i < remainder ? 1 : 0);
            return result;
        }

        if (splitType == "EXACT" || splitType == "PERCENT")
        {
            Dictionary<string, double> shares = expense.Shares;
            if (shares == null || shares.Count == 0)
                throw new ArgumentException(splitType + " split requires a non-empty shares map");
            List<string> names = new List<string>(shares.Keys);
            foreach (string name in names) RequireUser(name);
            if (expense.Participants != null)
            {
                List<string> provided = new List<string>(expense.Participants);
                List<string> expected = new List<string>(names);
                if (provided.Count != expected.Count)
                    throw new ArgumentException("participants must match shares keys");
                provided.Sort();
                expected.Sort();
                for (int i = 0; i < provided.Count; i++)
                    if (provided[i] != expected[i])
                        throw new ArgumentException("participants must match shares keys");
            }

            Dictionary<string, long> result = new Dictionary<string, long>();
            if (splitType == "EXACT")
            {
                long total = 0;
                foreach (string name in names)
                {
                    double value = shares[name];
                    if (double.IsNaN(value) || double.IsInfinity(value) || value < 0)
                        throw new ArgumentException("Invalid exact share for " + name);
                    long cents = ToCents(value);
                    total += cents;
                    result[name] = cents;
                }
                if (total != amountCents)
                    throw new ArgumentException("Exact shares must add up to the expense amount");
                return result;
            }

            double totalPercent = 0;
            foreach (string name in names)
            {
                double value = shares[name];
                if (double.IsNaN(value) || double.IsInfinity(value) || value < 0)
                    throw new ArgumentException("Invalid percent share for " + name);
                totalPercent += value;
            }
            if (Math.Abs(totalPercent - 100) > 1e-9)
                throw new ArgumentException("Percent shares must add up to 100");
            long distributed = 0;
            foreach (string name in names)
            {
                long owed = (long)Math.Round(amountCents * shares[name] / 100.0, MidpointRounding.AwayFromZero);
                distributed += owed;
                result[name] = owed;
            }
            long diff = amountCents - distributed;
            if (diff != 0)
            {
                string first = names[0];
                result[first] = result[first] + diff;
            }
            return result;
        }

        throw new ArgumentException("Unsupported split type: " + splitType);
    }

    public void AddExpense(Expense expense)
    {
        if (expense == null) throw new ArgumentException("Expense object required");
        if (expense.Description == null || expense.Description.Trim().Length == 0)
            throw new ArgumentException("Expense description is required");
        RequireUser(expense.PaidBy);
        if (double.IsNaN(expense.Amount) || double.IsInfinity(expense.Amount) || expense.Amount <= 0)
            throw new ArgumentException("Expense amount must be a positive number");
        long amountCents = ToCents(expense.Amount);
        Dictionary<string, long> shares = ComputeShares(expense, amountCents);

        balancesCents[expense.PaidBy] = balancesCents[expense.PaidBy] + amountCents;
        foreach (KeyValuePair<string, long> share in shares)
            balancesCents[share.Key] = balancesCents[share.Key] - share.Value;
        expenses.Add(expense);
    }

    public Dictionary<string, double> GetBalances()
    {
        Dictionary<string, double> result = new Dictionary<string, double>();
        foreach (KeyValuePair<string, long> entry in balancesCents)
            result[entry.Key] = entry.Value / 100.0;
        return result;
    }

    public List<Transaction> SettleUp()
    {
        List<string> debtorNames = new List<string>();
        List<string> creditorNames = new List<string>();
        Dictionary<string, long> debtorAmounts = new Dictionary<string, long>();
        Dictionary<string, long> creditorAmounts = new Dictionary<string, long>();

        foreach (KeyValuePair<string, long> entry in balancesCents)
        {
            if (entry.Value < 0)
            {
                debtorNames.Add(entry.Key);
                debtorAmounts[entry.Key] = -entry.Value;
            }
            else if (entry.Value > 0)
            {
                creditorNames.Add(entry.Key);
                creditorAmounts[entry.Key] = entry.Value;
            }
        }

        Comparison<string> byAmountThenName = delegate(string a, string b)
        {
            long amountA = debtorAmounts.ContainsKey(a) ? debtorAmounts[a] : creditorAmounts[a];
            long amountB = debtorAmounts.ContainsKey(b) ? debtorAmounts[b] : creditorAmounts[b];
            int byAmount = amountB.CompareTo(amountA);
            return byAmount != 0 ? byAmount : string.CompareOrdinal(a, b);
        };
        debtorNames.Sort(byAmountThenName);
        creditorNames.Sort(byAmountThenName);

        List<Transaction> transactions = new List<Transaction>();
        int d = 0;
        int c = 0;
        while (d < debtorNames.Count && c < creditorNames.Count)
        {
            string debtor = debtorNames[d];
            string creditor = creditorNames[c];
            long debtorAmount = debtorAmounts[debtor];
            long creditorAmount = creditorAmounts[creditor];
            long transfer = Math.Min(debtorAmount, creditorAmount);
            if (transfer > 0)
                transactions.Add(new Transaction(debtor, creditor, transfer / 100.0));
            debtorAmounts[debtor] = debtorAmount - transfer;
            creditorAmounts[creditor] = creditorAmount - transfer;
            if (debtorAmounts[debtor] == 0) d++;
            if (creditorAmounts[creditor] == 0) c++;
        }
        return transactions;
    }
}`,
  },
};
