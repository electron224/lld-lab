import type { CodeVariant } from "../../../types";

const NOTE =
  "Java follows the same contract with idiomatic getters. Keep classes package-private: the test harness is appended to the same file.";

export const javaLldB: Record<string, CodeVariant> = {
  "parking-lot": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Vehicle {
  private final String plate;
  private final String type;

  Vehicle(String plate, String type) {
    if (plate == null || plate.isEmpty()) throw new IllegalArgumentException("Plate is required");
    if (!"CAR".equals(type) && !"BIKE".equals(type)) {
      throw new IllegalArgumentException("Unsupported vehicle type: " + type);
    }
    this.plate = plate;
    this.type = type;
  }

  String getPlate() { return plate; }
  String getType() { return type; }
}

class ParkingSpot {
  private final String id;
  private final String type;
  private Vehicle vehicle;

  ParkingSpot(String id, String type) {
    if (!"CAR".equals(type) && !"BIKE".equals(type)) {
      throw new IllegalArgumentException("Unsupported spot type: " + type);
    }
    this.id = id;
    this.type = type;
  }

  String getId() { return id; }
  String getType() { return type; }
  Vehicle getVehicle() { return vehicle; }
  boolean isFree() { return vehicle == null; }

  void occupy(Vehicle vehicle) {
    // TODO: reject occupied spots, reject wrong vehicle type, then assign vehicle.
  }

  void release() {
    // TODO: reject if already free, then clear the vehicle.
  }
}

class HourlyPricing {
  private final double rate;
  private final double minimumHours;

  HourlyPricing(double rate, double minimumHours) {
    if (!(rate > 0)) throw new IllegalArgumentException("Rate must be positive");
    if (!(minimumHours > 0)) throw new IllegalArgumentException("Minimum hours must be positive");
    this.rate = rate;
    this.minimumHours = minimumHours;
  }

  double price(double hours) {
    // TODO: reject negative hours; bill max(minimumHours, ceil(hours)) * rate.
    return 0;
  }
}

class Ticket {
  private final Vehicle vehicle;
  private final ParkingSpot spot;
  private final double entryTime;

  Ticket(Vehicle vehicle, ParkingSpot spot, double entryTime) {
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
  }

  Vehicle getVehicle() { return vehicle; }
  ParkingSpot getSpot() { return spot; }
  double getEntryTime() { return entryTime; }
}

class UnparkResult {
  private final Ticket ticket;
  private final double fee;

  UnparkResult(Ticket ticket, double fee) {
    this.ticket = ticket;
    this.fee = fee;
  }

  Ticket getTicket() { return ticket; }
  double getFee() { return fee; }
}

class ParkingLot {
  private final List<ParkingSpot> spots;
  private final HourlyPricing pricing;
  private final Map<String, Ticket> active = new HashMap<>();

  ParkingLot(List<ParkingSpot> spots, HourlyPricing pricing) {
    this.spots = new ArrayList<>(spots);
    this.pricing = pricing;
  }

  Ticket park(Vehicle vehicle) {
    return park(vehicle, 0);
  }

  Ticket park(Vehicle vehicle, double entryTime) {
    // TODO: reject duplicate active plate, find compatible free spot,
    // occupy it, create a ticket, store it, and return the ticket.
    return null;
  }

  UnparkResult unpark(String plate) {
    return unpark(plate, 0);
  }

  UnparkResult unpark(String plate, double exitTime) {
    // TODO: validate active ticket and time, compute fee, release spot,
    // remove active ticket, return { ticket, fee }.
    return null;
  }

  int freeSpots() {
    return freeSpots(null);
  }

  int freeSpots(String type) {
    // TODO: count free spots, optionally filtered by type.
    return 0;
  }

  Ticket getActiveTicket(String plate) {
    return active.get(plate);
  }
}`,
    testCode: `static ParkingLot makeLot() {
  List<ParkingSpot> spots = new ArrayList<>();
  spots.add(new ParkingSpot("C1", "CAR"));
  spots.add(new ParkingSpot("C2", "CAR"));
  spots.add(new ParkingSpot("B1", "BIKE"));
  return new ParkingLot(spots, new HourlyPricing(20, 1));
}

public static void main(String[] args) {
  test("spot guards occupancy and vehicle type", () -> {
    ParkingSpot spot = new ParkingSpot("C1", "CAR");
    Vehicle car = new Vehicle("KA-01", "CAR");
    Vehicle bike = new Vehicle("KA-02", "BIKE");
    assertTrue(spot.isFree());
    assertThrows(() -> spot.occupy(bike));
    spot.occupy(car);
    assertEqual(spot.isFree(), false);
    assertEqual(spot.getVehicle().getPlate(), "KA-01");
    assertThrows(() -> spot.occupy(new Vehicle("KA-03", "CAR")));
    spot.release();
    assertTrue(spot.isFree());
    assertThrows(() -> spot.release());
  });

  test("pricing applies minimum hours and rounds partial hours up", () -> {
    HourlyPricing pricing = new HourlyPricing(20, 1);
    assertClose(pricing.price(0), 20);
    assertClose(pricing.price(0.2), 20);
    assertClose(pricing.price(2), 40);
    assertClose(pricing.price(2.1), 60);
    assertThrows(() -> pricing.price(-1));
  });

  test("parking assigns first compatible spot and issues a ticket", () -> {
    ParkingLot lot = makeLot();
    Vehicle car = new Vehicle("KA-01", "CAR");
    Ticket ticket = lot.park(car, 5);
    assertEqual(ticket.getVehicle().getPlate(), "KA-01");
    assertEqual(ticket.getSpot().getId(), "C1");
    assertEqual(ticket.getEntryTime(), 5.0);
    assertEqual(lot.getActiveTicket("KA-01").getSpot().getId(), "C1");
    assertEqual(lot.freeSpots(), 2);
    assertEqual(lot.freeSpots("CAR"), 1);
    assertEqual(lot.freeSpots("BIKE"), 1);
  });

  test("duplicate plate is rejected while vehicle is parked", () -> {
    ParkingLot lot = makeLot();
    lot.park(new Vehicle("KA-01", "CAR"), 0);
    assertThrows(() -> lot.park(new Vehicle("KA-01", "BIKE"), 1));
    assertEqual(lot.freeSpots(), 2);
  });

  test("vehicle types only use matching spots", () -> {
    List<ParkingSpot> spots = new ArrayList<>();
    spots.add(new ParkingSpot("B1", "BIKE"));
    ParkingLot lot = new ParkingLot(spots, new HourlyPricing(10, 1));
    assertThrows(() -> lot.park(new Vehicle("KA-01", "CAR"), 0));
    Ticket ticket = lot.park(new Vehicle("KA-02", "BIKE"), 0);
    assertEqual(ticket.getSpot().getId(), "B1");
  });

  test("unpark computes fee, frees spot, and closes ticket", () -> {
    ParkingLot lot = makeLot();
    lot.park(new Vehicle("KA-01", "CAR"), 0);
    UnparkResult result = lot.unpark("KA-01", 2);
    assertEqual(result.getTicket().getVehicle().getPlate(), "KA-01");
    assertClose(result.getFee(), 40);
    assertEqual(lot.freeSpots("CAR"), 2);
    assertEqual(lot.getActiveTicket("KA-01"), null);
    assertThrows(() -> lot.unpark("KA-01", 3));
  });

  test("invalid exit time leaves state unchanged", () -> {
    ParkingLot lot = makeLot();
    lot.park(new Vehicle("KA-01", "CAR"), 10);
    assertThrows(() -> lot.unpark("KA-01", 9));
    assertTrue(lot.getActiveTicket("KA-01") != null);
    assertEqual(lot.freeSpots("CAR"), 1);
  });

  test("full lot rejects new vehicle until a spot is released", () -> {
    List<ParkingSpot> spots = new ArrayList<>();
    spots.add(new ParkingSpot("C1", "CAR"));
    ParkingLot lot = new ParkingLot(spots, new HourlyPricing(10, 1));
    Vehicle first = new Vehicle("KA-01", "CAR");
    Vehicle second = new Vehicle("KA-02", "CAR");
    lot.park(first, 0);
    assertThrows(() -> lot.park(second, 0));
    lot.unpark("KA-01", 1);
    Ticket ticket = lot.park(second, 2);
    assertEqual(ticket.getSpot().getId(), "C1");
  });
}`,
    solutionCode: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Vehicle {
  private final String plate;
  private final String type;

  Vehicle(String plate, String type) {
    if (plate == null || plate.isEmpty()) throw new IllegalArgumentException("Plate is required");
    if (!"CAR".equals(type) && !"BIKE".equals(type)) {
      throw new IllegalArgumentException("Unsupported vehicle type: " + type);
    }
    this.plate = plate;
    this.type = type;
  }

  String getPlate() { return plate; }
  String getType() { return type; }
}

class ParkingSpot {
  private final String id;
  private final String type;
  private Vehicle vehicle;

  ParkingSpot(String id, String type) {
    if (!"CAR".equals(type) && !"BIKE".equals(type)) {
      throw new IllegalArgumentException("Unsupported spot type: " + type);
    }
    this.id = id;
    this.type = type;
  }

  String getId() { return id; }
  String getType() { return type; }
  Vehicle getVehicle() { return vehicle; }
  boolean isFree() { return vehicle == null; }

  void occupy(Vehicle vehicle) {
    if (!isFree()) {
      throw new IllegalStateException("Spot " + id + " is already occupied");
    }
    if (vehicle == null || !vehicle.getType().equals(type)) {
      throw new IllegalArgumentException("Vehicle type not allowed for spot " + id);
    }
    this.vehicle = vehicle;
  }

  void release() {
    if (isFree()) {
      throw new IllegalStateException("Spot " + id + " is already free");
    }
    this.vehicle = null;
  }
}

class HourlyPricing {
  private final double rate;
  private final double minimumHours;

  HourlyPricing(double rate, double minimumHours) {
    if (!(rate > 0)) throw new IllegalArgumentException("Rate must be positive");
    if (!(minimumHours > 0)) throw new IllegalArgumentException("Minimum hours must be positive");
    this.rate = rate;
    this.minimumHours = minimumHours;
  }

  double price(double hours) {
    if (Double.isNaN(hours) || Double.isInfinite(hours) || hours < 0) {
      throw new IllegalArgumentException("Hours must be a non-negative number");
    }
    double billableHours = Math.max(minimumHours, Math.ceil(hours));
    return billableHours * rate;
  }
}

class Ticket {
  private final Vehicle vehicle;
  private final ParkingSpot spot;
  private final double entryTime;

  Ticket(Vehicle vehicle, ParkingSpot spot, double entryTime) {
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
  }

  Vehicle getVehicle() { return vehicle; }
  ParkingSpot getSpot() { return spot; }
  double getEntryTime() { return entryTime; }
}

class UnparkResult {
  private final Ticket ticket;
  private final double fee;

  UnparkResult(Ticket ticket, double fee) {
    this.ticket = ticket;
    this.fee = fee;
  }

  Ticket getTicket() { return ticket; }
  double getFee() { return fee; }
}

class ParkingLot {
  private final List<ParkingSpot> spots;
  private final HourlyPricing pricing;
  private final Map<String, Ticket> active = new HashMap<>();

  ParkingLot(List<ParkingSpot> spots, HourlyPricing pricing) {
    this.spots = new ArrayList<>(spots);
    this.pricing = pricing;
  }

  Ticket park(Vehicle vehicle) {
    return park(vehicle, 0);
  }

  Ticket park(Vehicle vehicle, double entryTime) {
    if (active.containsKey(vehicle.getPlate())) {
      throw new IllegalStateException("Vehicle " + vehicle.getPlate() + " is already parked");
    }
    ParkingSpot spot = null;
    for (ParkingSpot candidate : spots) {
      if (candidate.isFree() && candidate.getType().equals(vehicle.getType())) {
        spot = candidate;
        break;
      }
    }
    if (spot == null) {
      throw new IllegalStateException("No available spot for " + vehicle.getType());
    }
    spot.occupy(vehicle);
    Ticket ticket = new Ticket(vehicle, spot, entryTime);
    active.put(vehicle.getPlate(), ticket);
    return ticket;
  }

  UnparkResult unpark(String plate) {
    return unpark(plate, 0);
  }

  UnparkResult unpark(String plate, double exitTime) {
    Ticket ticket = active.get(plate);
    if (ticket == null) {
      throw new IllegalArgumentException("No active ticket for plate " + plate);
    }
    if (exitTime < ticket.getEntryTime()) {
      throw new IllegalArgumentException("Exit time cannot be before entry time");
    }
    double fee = pricing.price(exitTime - ticket.getEntryTime());
    ticket.getSpot().release();
    active.remove(plate);
    return new UnparkResult(ticket, fee);
  }

  int freeSpots() {
    return freeSpots(null);
  }

  int freeSpots(String type) {
    int count = 0;
    for (ParkingSpot spot : spots) {
      if (spot.isFree() && (type == null || spot.getType().equals(type))) {
        count++;
      }
    }
    return count;
  }

  Ticket getActiveTicket(String plate) {
    return active.get(plate);
  }
}`,
  },

  "vending-machine": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

enum State { IDLE, SELECTING, PAID, DISPENSING }

class Product {
  private final String code;
  private final String name;
  private final double price;
  private int quantity;

  Product(String code, String name, double price, int quantity) {
    this.code = code;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }

  String getCode() { return code; }
  String getName() { return name; }
  double getPrice() { return price; }
  int getQuantity() { return quantity; }
  void setQuantity(int quantity) { this.quantity = quantity; }
}

class DispenseResult {
  private final String product;
  private final double change;

  DispenseResult(String product, double change) {
    this.product = product;
    this.change = change;
  }

  String getProduct() { return product; }
  double getChange() { return change; }
}

class VendingMachine {
  private final Map<String, Product> products = new HashMap<>();
  private State state = State.IDLE;
  private String selectedCode = null;
  private double balance = 0;

  VendingMachine(List<Product> products) {
    for (Product product : products) {
      if (product.getCode() == null || product.getCode().isEmpty()) {
        throw new IllegalArgumentException("Product code required");
      }
      if (!(product.getPrice() > 0)) {
        throw new IllegalArgumentException("Price must be positive");
      }
      if (product.getQuantity() < 0) {
        throw new IllegalArgumentException("Quantity must be a non-negative integer");
      }
      this.products.put(product.getCode(), new Product(
        product.getCode(), product.getName(), product.getPrice(), product.getQuantity()
      ));
    }
  }

  State getState() { return state; }
  double getBalance() { return balance; }

  Product getProduct(String code) {
    Product product = products.get(code);
    return product == null ? null : new Product(
      product.getCode(), product.getName(), product.getPrice(), product.getQuantity()
    );
  }

  void selectItem(String code) {
    // TODO: only in IDLE; validate code exists and quantity > 0;
    // select product and move to SELECTING.
  }

  void insertMoney(double amount) {
    // TODO: validate amount; allowed in SELECTING or PAID;
    // accumulate balance and move to PAID once enough.
  }

  DispenseResult dispense() {
    // TODO: only in PAID; decrement quantity, reset machine,
    // return { product: name, change }.
    return null;
  }

  double cancel() {
    // TODO: allowed in SELECTING or PAID; refund balance, reset,
    // return refund amount.
    return 0;
  }
}`,
    testCode: `static VendingMachine makeMachine() {
  return new VendingMachine(List.of(
    new Product("A1", "Cola", 25, 2),
    new Product("B1", "Chips", 15, 1),
    new Product("C1", "Water", 10, 0)
  ));
}

public static void main(String[] args) {
  test("initial state, balance, and product copy", () -> {
    VendingMachine machine = makeMachine();
    assertEqual(machine.getState(), State.IDLE);
    assertClose(machine.getBalance(), 0);
    Product cola = machine.getProduct("A1");
    assertEqual(cola.getName(), "Cola");
    cola.setQuantity(99);
    assertEqual(machine.getProduct("A1").getQuantity(), 2);
    assertEqual(machine.getProduct("missing"), null);
  });

  test("happy path: select, pay, dispense with change", () -> {
    VendingMachine machine = makeMachine();
    machine.selectItem("A1");
    assertEqual(machine.getState(), State.SELECTING);
    machine.insertMoney(10);
    assertEqual(machine.getState(), State.SELECTING);
    assertClose(machine.getBalance(), 10);
    assertThrows(() -> machine.dispense());
    machine.insertMoney(15);
    assertEqual(machine.getState(), State.PAID);
    machine.insertMoney(5);
    assertClose(machine.getBalance(), 30);
    DispenseResult result = machine.dispense();
    assertEqual(result.getProduct(), "Cola");
    assertClose(result.getChange(), 5);
    assertEqual(machine.getState(), State.IDLE);
    assertClose(machine.getBalance(), 0);
    assertEqual(machine.getProduct("A1").getQuantity(), 1);
  });

  test("dispense resets selection so another dispense needs a new selection", () -> {
    VendingMachine machine = makeMachine();
    machine.selectItem("A1");
    machine.insertMoney(25);
    machine.dispense();
    assertThrows(() -> machine.dispense());
    assertThrows(() -> machine.insertMoney(5));
  });

  test("unknown and out-of-stock products are rejected", () -> {
    VendingMachine machine = makeMachine();
    assertThrows(() -> machine.selectItem("ZZ"));
    assertEqual(machine.getState(), State.IDLE);
    assertThrows(() -> machine.selectItem("C1"));
    assertEqual(machine.getState(), State.IDLE);
  });

  test("run out of stock after last unit is dispensed", () -> {
    VendingMachine machine = makeMachine();
    machine.selectItem("B1");
    machine.insertMoney(15);
    machine.dispense();
    assertEqual(machine.getProduct("B1").getQuantity(), 0);
    assertThrows(() -> machine.selectItem("B1"));
  });

  test("cancel refunds partial or full payment and resets state", () -> {
    VendingMachine machine = makeMachine();
    machine.selectItem("A1");
    machine.insertMoney(10);
    assertClose(machine.cancel(), 10);
    assertEqual(machine.getState(), State.IDLE);
    assertClose(machine.getBalance(), 0);
    assertThrows(() -> machine.cancel());

    machine.selectItem("A1");
    machine.insertMoney(30);
    assertClose(machine.cancel(), 30);
    assertEqual(machine.getState(), State.IDLE);
    assertEqual(machine.getProduct("A1").getQuantity(), 2);
  });

  test("invalid operations by state and invalid amounts are rejected", () -> {
    VendingMachine machine = makeMachine();
    assertThrows(() -> machine.insertMoney(10));
    assertThrows(() -> machine.dispense());
    assertThrows(() -> machine.cancel());
    machine.selectItem("A1");
    assertThrows(() -> machine.selectItem("B1"));
    assertThrows(() -> machine.insertMoney(0));
    assertThrows(() -> machine.insertMoney(-5));
    assertThrows(() -> machine.insertMoney(Double.NaN));
    assertEqual(machine.getState(), State.SELECTING);
  });
}`,
    solutionCode: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

enum State { IDLE, SELECTING, PAID, DISPENSING }

class Product {
  private final String code;
  private final String name;
  private final double price;
  private int quantity;

  Product(String code, String name, double price, int quantity) {
    this.code = code;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }

  String getCode() { return code; }
  String getName() { return name; }
  double getPrice() { return price; }
  int getQuantity() { return quantity; }
  void setQuantity(int quantity) { this.quantity = quantity; }
}

class DispenseResult {
  private final String product;
  private final double change;

  DispenseResult(String product, double change) {
    this.product = product;
    this.change = change;
  }

  String getProduct() { return product; }
  double getChange() { return change; }
}

class VendingMachine {
  private final Map<String, Product> products = new HashMap<>();
  private State state = State.IDLE;
  private String selectedCode = null;
  private double balance = 0;

  VendingMachine(List<Product> products) {
    for (Product product : products) {
      if (product.getCode() == null || product.getCode().isEmpty()) {
        throw new IllegalArgumentException("Product code required");
      }
      if (!(product.getPrice() > 0)) {
        throw new IllegalArgumentException("Price must be positive");
      }
      if (product.getQuantity() < 0) {
        throw new IllegalArgumentException("Quantity must be a non-negative integer");
      }
      this.products.put(product.getCode(), new Product(
        product.getCode(), product.getName(), product.getPrice(), product.getQuantity()
      ));
    }
  }

  State getState() { return state; }
  double getBalance() { return balance; }

  Product getProduct(String code) {
    Product product = products.get(code);
    return product == null ? null : new Product(
      product.getCode(), product.getName(), product.getPrice(), product.getQuantity()
    );
  }

  void selectItem(String code) {
    if (state != State.IDLE) throw new IllegalStateException("An item is already selected");
    Product product = products.get(code);
    if (product == null) throw new IllegalArgumentException("Unknown product code: " + code);
    if (product.getQuantity() <= 0) throw new IllegalStateException(product.getName() + " is out of stock");
    selectedCode = code;
    state = State.SELECTING;
  }

  void insertMoney(double amount) {
    if (Double.isNaN(amount) || Double.isInfinite(amount) || amount <= 0) {
      throw new IllegalArgumentException("Amount must be a positive number");
    }
    if (state == State.IDLE) throw new IllegalStateException("Select an item before inserting money");
    if (state != State.SELECTING && state != State.PAID) {
      throw new IllegalStateException("Cannot accept money now");
    }
    balance += amount;
    Product product = products.get(selectedCode);
    if (balance >= product.getPrice()) {
      state = State.PAID;
    }
  }

  DispenseResult dispense() {
    if (state == State.SELECTING) {
      Product product = products.get(selectedCode);
      throw new IllegalStateException("Insufficient funds: need " + (product.getPrice() - balance) + " more");
    }
    if (state != State.PAID) throw new IllegalStateException("No item selected");
    Product product = products.get(selectedCode);
    double change = balance - product.getPrice();
    product.setQuantity(product.getQuantity() - 1);
    String name = product.getName();
    state = State.DISPENSING;
    reset();
    return new DispenseResult(name, change);
  }

  double cancel() {
    if (state != State.SELECTING && state != State.PAID) {
      throw new IllegalStateException("Nothing to cancel");
    }
    double refund = balance;
    reset();
    return refund;
  }

  private void reset() {
    selectedCode = null;
    balance = 0;
    state = State.IDLE;
  }
}`,
  },

  splitwise: {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

class User {
  private final String name;

  User(String name) {
    if (name == null || name.trim().isEmpty()) {
      throw new IllegalArgumentException("User name is required");
    }
    this.name = name.trim();
  }

  String getName() { return name; }
}

class Expense {
  private final String description;
  private final String paidBy;
  private final double amount;
  private final List<String> participants;
  private final String splitType;
  private final Map<String, Double> shares;

  Expense(String description, String paidBy, double amount, List<String> participants) {
    this(description, paidBy, amount, participants, "EQUAL", null);
  }

  Expense(String description, String paidBy, double amount, String splitType, Map<String, Double> shares) {
    this(description, paidBy, amount, null, splitType, shares);
  }

  Expense(String description, String paidBy, double amount, List<String> participants, String splitType, Map<String, Double> shares) {
    this.description = description;
    this.paidBy = paidBy;
    this.amount = amount;
    this.participants = participants == null ? null : new ArrayList<>(participants);
    this.splitType = splitType == null ? "EQUAL" : splitType;
    this.shares = shares == null ? null : new LinkedHashMap<>(shares);
  }

  String getDescription() { return description; }
  String getPaidBy() { return paidBy; }
  double getAmount() { return amount; }
  List<String> getParticipants() { return participants; }
  String getSplitType() { return splitType; }
  Map<String, Double> getShares() { return shares; }
}

class Transaction {
  private final String from;
  private final String to;
  private final double amount;

  Transaction(String from, String to, double amount) {
    this.from = from;
    this.to = to;
    this.amount = amount;
  }

  String getFrom() { return from; }
  String getTo() { return to; }
  double getAmount() { return amount; }
}

class Splitwise {
  private final Map<String, User> users = new LinkedHashMap<>();
  private final Map<String, Long> balancesCents = new LinkedHashMap<>();
  private final List<Expense> expenses = new ArrayList<>();

  User addUser(String name) {
    // TODO: validate uniqueness, store user with zero balance, return user.
    return null;
  }

  void addExpense(Expense expense) {
    // TODO: validate description, paidBy, amount, participants/shares, splitType.
    // Compute owed cents per participant, update balances, store expense.
  }

  Map<String, Double> getBalances() {
    // TODO: return a map with every user's balance in currency units.
    return new LinkedHashMap<>();
  }

  List<Transaction> settleUp() {
    // TODO: greedily match debtors and creditors into minimal transactions.
    return new ArrayList<>();
  }
}`,
    testCode: `static Splitwise makeGroup() {
  Splitwise sw = new Splitwise();
  sw.addUser("Alice");
  sw.addUser("Bob");
  sw.addUser("Carol");
  return sw;
}

static void assertBalances(Map<String, Double> actual, Map<String, Double> expected) {
  assertEqual(new java.util.TreeSet<>(actual.keySet()), new java.util.TreeSet<>(expected.keySet()));
  for (String key : expected.keySet()) {
    assertClose(actual.get(key), expected.get(key));
  }
}

public static void main(String[] args) {
  test("addUser validates names and initializes zero balances", () -> {
    Splitwise sw = new Splitwise();
    User alice = sw.addUser("Alice");
    assertEqual(alice.getName(), "Alice");
    assertThrows(() -> { sw.addUser("Alice"); });
    assertThrows(() -> { sw.addUser("  "); });
    assertBalances(sw.getBalances(), Map.of("Alice", 0.0));
  });

  test("equal split updates balances correctly", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Dinner", "Alice", 300, List.of("Alice", "Bob", "Carol"), "EQUAL", null));
    assertBalances(sw.getBalances(), Map.of("Alice", 200.0, "Bob", -100.0, "Carol", -100.0));
  });

  test("multiple expenses accumulate and stay zero-sum", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Cab", "Alice", 200, List.of("Alice", "Bob")));
    sw.addExpense(new Expense("Snacks", "Bob", 90, List.of("Alice", "Bob", "Carol"), "EQUAL", null));
    Map<String, Double> b = sw.getBalances();
    assertBalances(b, Map.of("Alice", 70.0, "Bob", -40.0, "Carol", -30.0));
    assertClose(b.get("Alice") + b.get("Bob") + b.get("Carol"), 0);
  });

  test("exact split uses shares and validates total", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Hotel", "Alice", 500, List.of("Alice", "Bob"), "EXACT", Map.of("Alice", 100.0, "Bob", 400.0)));
    assertBalances(sw.getBalances(), Map.of("Alice", 400.0, "Bob", -400.0, "Carol", 0.0));
    Map<String, Double> before = sw.getBalances();
    assertThrows(() -> sw.addExpense(new Expense("Bad exact", "Alice", 500, "EXACT", Map.of("Alice", 100.0, "Bob", 300.0))));
    assertBalances(sw.getBalances(), before);
  });

  test("percent split uses shares and validates total 100", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Trip", "Alice", 400, "PERCENT", Map.of("Alice", 25.0, "Bob", 75.0)));
    assertBalances(sw.getBalances(), Map.of("Alice", 300.0, "Bob", -300.0, "Carol", 0.0));
    assertThrows(() -> sw.addExpense(new Expense("Bad percent", "Alice", 400, "PERCENT", Map.of("Alice", 20.0, "Bob", 70.0))));
  });

  test("invalid expenses throw and do not mutate state", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Dinner", "Alice", 300, List.of("Alice", "Bob", "Carol")));
    Map<String, Double> before = sw.getBalances();
    assertThrows(() -> sw.addExpense(new Expense("Unknown payer", "Zed", 10, List.of("Alice", "Bob"))));
    assertThrows(() -> sw.addExpense(new Expense("Unknown participant", "Alice", 10, List.of("Alice", "Zed"))));
    assertThrows(() -> sw.addExpense(new Expense("Negative", "Alice", -10, List.of("Alice", "Bob"))));
    assertThrows(() -> sw.addExpense(new Expense("Empty participants", "Alice", 10, new ArrayList<>())));
    assertThrows(() -> sw.addExpense(new Expense("Bad type", "Alice", 10, List.of("Alice", "Bob"), "MAGIC", null)));
    assertBalances(sw.getBalances(), before);
  });

  test("equal split distributes cents with no drift", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Coffee", "Alice", 1, List.of("Alice", "Bob", "Carol")));
    Map<String, Double> b = sw.getBalances();
    assertClose(b.get("Alice") + b.get("Bob") + b.get("Carol"), 0, 1e-9);
    assertClose(b.get("Alice"), 0.66);
    assertClose(b.get("Bob"), -0.33);
    assertClose(b.get("Carol"), -0.33);
  });

  test("settleUp clears all balances with minimal transfers", () -> {
    Splitwise sw = makeGroup();
    sw.addExpense(new Expense("Dinner", "Alice", 300, List.of("Alice", "Bob", "Carol")));
    List<Transaction> transactions = sw.settleUp();
    assertEqual(transactions.size(), 2);
    Map<String, Double> balances = sw.getBalances();
    for (Transaction t : transactions) {
      assertTrue(t.getAmount() > 0);
      assertTrue(balances.containsKey(t.getFrom()));
      assertTrue(balances.containsKey(t.getTo()));
      balances.put(t.getFrom(), balances.get(t.getFrom()) + t.getAmount());
      balances.put(t.getTo(), balances.get(t.getTo()) - t.getAmount());
    }
    for (String key : balances.keySet()) assertClose(balances.get(key), 0);
  });

  test("settleUp handles mixed balances and multiple expenses", () -> {
    Splitwise sw = makeGroup();
    sw.addUser("Dave");
    sw.addExpense(new Expense("Cab", "Alice", 200, List.of("Alice", "Bob")));
    sw.addExpense(new Expense("Snacks", "Bob", 90, List.of("Alice", "Bob", "Carol")));
    sw.addExpense(new Expense("Ticket", "Dave", 40, List.of("Carol", "Dave")));
    List<Transaction> transactions = sw.settleUp();
    Map<String, Double> balances = sw.getBalances();
    for (Transaction t : transactions) {
      balances.put(t.getFrom(), balances.get(t.getFrom()) + t.getAmount());
      balances.put(t.getTo(), balances.get(t.getTo()) - t.getAmount());
    }
    for (String key : balances.keySet()) assertClose(balances.get(key), 0);
    assertTrue(transactions.size() <= 3);
  });
}`,
    solutionCode: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

class User {
  private final String name;

  User(String name) {
    if (name == null || name.trim().isEmpty()) {
      throw new IllegalArgumentException("User name is required");
    }
    this.name = name.trim();
  }

  String getName() { return name; }
}

class Expense {
  private final String description;
  private final String paidBy;
  private final double amount;
  private final List<String> participants;
  private final String splitType;
  private final Map<String, Double> shares;

  Expense(String description, String paidBy, double amount, List<String> participants) {
    this(description, paidBy, amount, participants, "EQUAL", null);
  }

  Expense(String description, String paidBy, double amount, String splitType, Map<String, Double> shares) {
    this(description, paidBy, amount, null, splitType, shares);
  }

  Expense(String description, String paidBy, double amount, List<String> participants, String splitType, Map<String, Double> shares) {
    this.description = description;
    this.paidBy = paidBy;
    this.amount = amount;
    this.participants = participants == null ? null : new ArrayList<>(participants);
    this.splitType = splitType == null ? "EQUAL" : splitType;
    this.shares = shares == null ? null : new LinkedHashMap<>(shares);
  }

  String getDescription() { return description; }
  String getPaidBy() { return paidBy; }
  double getAmount() { return amount; }
  List<String> getParticipants() { return participants; }
  String getSplitType() { return splitType; }
  Map<String, Double> getShares() { return shares; }
}

class Transaction {
  private final String from;
  private final String to;
  private final double amount;

  Transaction(String from, String to, double amount) {
    this.from = from;
    this.to = to;
    this.amount = amount;
  }

  String getFrom() { return from; }
  String getTo() { return to; }
  double getAmount() { return amount; }
}

class Splitwise {
  private final Map<String, User> users = new LinkedHashMap<>();
  private final Map<String, Long> balancesCents = new LinkedHashMap<>();
  private final List<Expense> expenses = new ArrayList<>();

  User addUser(String name) {
    User user = new User(name);
    if (users.containsKey(user.getName())) {
      throw new IllegalArgumentException("User already exists: " + user.getName());
    }
    users.put(user.getName(), user);
    balancesCents.put(user.getName(), 0L);
    return user;
  }

  private void requireUser(String name) {
    if (!users.containsKey(name)) {
      throw new IllegalArgumentException("Unknown user: " + name);
    }
  }

  private Map<String, Long> computeShares(Expense expense, long amountCents) {
    String splitType = expense.getSplitType() == null ? "EQUAL" : expense.getSplitType();

    if ("EQUAL".equals(splitType)) {
      List<String> participants = expense.getParticipants();
      if (participants == null || participants.isEmpty()) {
        throw new IllegalArgumentException("EQUAL split requires at least one participant");
      }
      if (new HashSet<>(participants).size() != participants.size()) {
        throw new IllegalArgumentException("Duplicate participants are not allowed");
      }
      for (String name : participants) requireUser(name);
      long base = amountCents / participants.size();
      long remainder = amountCents - base * participants.size();
      Map<String, Long> result = new LinkedHashMap<>();
      for (int i = 0; i < participants.size(); i++) {
        result.put(participants.get(i), base + (i < remainder ? 1 : 0));
      }
      return result;
    }

    if ("EXACT".equals(splitType) || "PERCENT".equals(splitType)) {
      Map<String, Double> shares = expense.getShares();
      if (shares == null || shares.isEmpty()) {
        throw new IllegalArgumentException(splitType + " split requires a non-empty shares map");
      }
      List<String> names = new ArrayList<>(shares.keySet());
      for (String name : names) requireUser(name);
      if (expense.getParticipants() != null) {
        List<String> provided = new ArrayList<>(expense.getParticipants());
        List<String> expected = new ArrayList<>(names);
        java.util.Collections.sort(provided);
        java.util.Collections.sort(expected);
        if (!provided.equals(expected)) {
          throw new IllegalArgumentException("participants must match shares keys");
        }
      }

      Map<String, Long> result = new LinkedHashMap<>();
      if ("EXACT".equals(splitType)) {
        long total = 0;
        for (String name : names) {
          Double value = shares.get(name);
          if (value == null || Double.isNaN(value) || Double.isInfinite(value) || value < 0) {
            throw new IllegalArgumentException("Invalid exact share for " + name);
          }
          long cents = Math.round(value * 100);
          total += cents;
          result.put(name, cents);
        }
        if (total != amountCents) {
          throw new IllegalArgumentException("Exact shares must add up to the expense amount");
        }
        return result;
      }

      double totalPercent = 0;
      for (String name : names) {
        Double value = shares.get(name);
        if (value == null || Double.isNaN(value) || Double.isInfinite(value) || value < 0) {
          throw new IllegalArgumentException("Invalid percent share for " + name);
        }
        totalPercent += value;
      }
      if (Math.abs(totalPercent - 100) > 1e-9) {
        throw new IllegalArgumentException("Percent shares must add up to 100");
      }
      long distributed = 0;
      for (String name : names) {
        long owed = Math.round((amountCents * shares.get(name)) / 100.0);
        distributed += owed;
        result.put(name, owed);
      }
      long diff = amountCents - distributed;
      if (diff != 0) {
        String first = names.get(0);
        result.put(first, result.get(first) + diff);
      }
      return result;
    }

    throw new IllegalArgumentException("Unsupported split type: " + splitType);
  }

  void addExpense(Expense expense) {
    if (expense == null) throw new IllegalArgumentException("Expense object required");
    if (expense.getDescription() == null || expense.getDescription().trim().isEmpty()) {
      throw new IllegalArgumentException("Expense description is required");
    }
    requireUser(expense.getPaidBy());
    if (Double.isNaN(expense.getAmount()) || Double.isInfinite(expense.getAmount()) || expense.getAmount() <= 0) {
      throw new IllegalArgumentException("Expense amount must be a positive number");
    }
    long amountCents = Math.round(expense.getAmount() * 100);
    Map<String, Long> shares = computeShares(expense, amountCents);

    balancesCents.put(expense.getPaidBy(), balancesCents.get(expense.getPaidBy()) + amountCents);
    for (Map.Entry<String, Long> share : shares.entrySet()) {
      balancesCents.put(share.getKey(), balancesCents.get(share.getKey()) - share.getValue());
    }
    expenses.add(expense);
  }

  Map<String, Double> getBalances() {
    Map<String, Double> result = new LinkedHashMap<>();
    for (Map.Entry<String, Long> entry : balancesCents.entrySet()) {
      result.put(entry.getKey(), entry.getValue() / 100.0);
    }
    return result;
  }

  List<Transaction> settleUp() {
    List<String> debtorNames = new ArrayList<>();
    List<String> creditorNames = new ArrayList<>();
    Map<String, Long> debtorAmounts = new HashMap<>();
    Map<String, Long> creditorAmounts = new HashMap<>();

    for (Map.Entry<String, Long> entry : balancesCents.entrySet()) {
      if (entry.getValue() < 0) {
        debtorNames.add(entry.getKey());
        debtorAmounts.put(entry.getKey(), -entry.getValue());
      } else if (entry.getValue() > 0) {
        creditorNames.add(entry.getKey());
        creditorAmounts.put(entry.getKey(), entry.getValue());
      }
    }

    Comparator<String> byAmountThenName = (a, b) -> {
      long amountA = debtorAmounts.containsKey(a) ? debtorAmounts.get(a) : creditorAmounts.get(a);
      long amountB = debtorAmounts.containsKey(b) ? debtorAmounts.get(b) : creditorAmounts.get(b);
      int byAmount = Long.compare(amountB, amountA);
      return byAmount != 0 ? byAmount : a.compareTo(b);
    };
    debtorNames.sort(byAmountThenName);
    creditorNames.sort(byAmountThenName);

    List<Transaction> transactions = new ArrayList<>();
    int d = 0;
    int c = 0;
    while (d < debtorNames.size() && c < creditorNames.size()) {
      String debtor = debtorNames.get(d);
      String creditor = creditorNames.get(c);
      long debtorAmount = debtorAmounts.get(debtor);
      long creditorAmount = creditorAmounts.get(creditor);
      long transfer = Math.min(debtorAmount, creditorAmount);
      if (transfer > 0) {
        transactions.add(new Transaction(debtor, creditor, transfer / 100.0));
      }
      debtorAmounts.put(debtor, debtorAmount - transfer);
      creditorAmounts.put(creditor, creditorAmount - transfer);
      if (debtorAmounts.get(debtor) == 0) d++;
      if (creditorAmounts.get(creditor) == 0) c++;
    }
    return transactions;
  }
}`,
  },
};
