import type { LanguageId } from "../types";
import { pythonLessonCode, pythonJavaLessonCode } from "./pythonLessonCode";
import { concurrencyPart1 } from "./concurrencyPart1";
import { concurrencyPart2 } from "./concurrencyPart2";
import { concurrencyPatterns } from "./concurrencyPatterns";
import { concurrencySyncProblems } from "./concurrencySyncProblems";
import { concurrencyPart5 } from "./concurrencyPart5";

export interface LessonCodeVariants {
  java: string[];
  csharp: string[];
  python: string[];
  javaToCsharp?: string[];
  javaToPython?: string[];
}

const rawLessonCodeVariants: Record<string, Omit<LessonCodeVariants, "python">> = {
  ...concurrencyPart1.code,
  ...concurrencyPart2.code,
  ...concurrencyPatterns.code,
  ...concurrencySyncProblems.code,
  ...concurrencyPart5.code,
  "design-process": {
    java: [
      `class ParkingLot {
  private final List<Level> levels;
  private final Map<String, Ticket> activeTickets = new HashMap<>();

  ParkingLot(List<Level> levels) {
    this.levels = levels;
  }

  Ticket park(Vehicle vehicle) {
    if (activeTickets.containsKey(vehicle.getPlate())) {
      throw new IllegalStateException("Vehicle already parked");
    }
    ParkingSpot spot = findAvailableSpot(vehicle.getType());
    if (spot == null) throw new IllegalStateException("Lot full for this vehicle type");
    spot.occupy(vehicle);
    Ticket ticket = new Ticket(vehicle, spot);
    activeTickets.put(vehicle.getPlate(), ticket);
    return ticket;
  }
}`,
    ],
    csharp: [
      `class ParkingLot
{
    private readonly List<Level> levels;
    private readonly Dictionary<string, Ticket> activeTickets = new Dictionary<string, Ticket>();

    public ParkingLot(List<Level> levels)
    {
        this.levels = levels;
    }

    public Ticket Park(Vehicle vehicle)
    {
        if (activeTickets.ContainsKey(vehicle.Plate))
        {
            throw new InvalidOperationException("Vehicle already parked");
        }
        ParkingSpot spot = FindAvailableSpot(vehicle.Type);
        if (spot == null) throw new InvalidOperationException("Lot full for this vehicle type");
        spot.Occupy(vehicle);
        Ticket ticket = new Ticket(vehicle, spot);
        activeTickets[vehicle.Plate] = ticket;
        return ticket;
    }
}`,
    ],
  },

  "abstraction-interfaces": {
    java: [
      `interface NotificationChannel {
  String send(String recipient, String message);
}

class EmailChannel implements NotificationChannel {
  public String send(String recipient, String message) {
    return "EMAIL to " + recipient + ": " + message;
  }
}

class SmsChannel implements NotificationChannel {
  public String send(String recipient, String message) {
    return "SMS to " + recipient + ": " + message;
  }
}

class NotificationService {
  private final NotificationChannel channel;

  NotificationService(NotificationChannel channel) {
    this.channel = channel;
  }

  String notify(String user, String message) {
    return this.channel.send(user, message);
  }
}`,
      `class Checkout {
  void payWithPaypal(double amount) {
    new PaypalGateway().charge(amount);
  }
}`,
      `class Checkout {
  private final PaymentGateway paymentGateway;

  Checkout(PaymentGateway paymentGateway) {
    this.paymentGateway = paymentGateway;
  }

  double pay(double amount) {
    return this.paymentGateway.charge(amount);
  }
}`,
    ],
    csharp: [
      `interface INotificationChannel
{
    string Send(string recipient, string message);
}

class EmailChannel : INotificationChannel
{
    public string Send(string recipient, string message)
    {
        return "EMAIL to " + recipient + ": " + message;
    }
}

class SmsChannel : INotificationChannel
{
    public string Send(string recipient, string message)
    {
        return "SMS to " + recipient + ": " + message;
    }
}

class NotificationService
{
    private readonly INotificationChannel channel;

    public NotificationService(INotificationChannel channel)
    {
        this.channel = channel;
    }

    public string Notify(string user, string message)
    {
        return this.channel.Send(user, message);
    }
}`,
      `class Checkout
{
    public void PayWithPaypal(double amount)
    {
        new PaypalGateway().Charge(amount);
    }
}`,
      `class Checkout
{
    private readonly IPaymentGateway paymentGateway;

    public Checkout(IPaymentGateway paymentGateway)
    {
        this.paymentGateway = paymentGateway;
    }

    public double Pay(double amount)
    {
        return this.paymentGateway.Charge(amount);
    }
}`,
    ],
    javaToCsharp: [
      `interface INotificationChannel
{
    void Send(string recipient, string message);
}`,
    ],
  },

  "classes-objects": {
    java: [
      `class BankAccount {
  private final String accountNumber;
  private final String owner;
  private double balance = 0;

  BankAccount(String accountNumber, String owner) {
    this.accountNumber = accountNumber;
    this.owner = owner;
  }

  void deposit(double amount) {
    if (amount <= 0) throw new IllegalArgumentException("Deposit must be positive");
    this.balance += amount;
  }

  void withdraw(double amount) {
    if (amount > this.balance) throw new IllegalStateException("Insufficient funds");
    this.balance -= amount;
  }

  double getBalance() {
    return this.balance;
  }
}`,
      `enum GameStatus {
  IN_PROGRESS,
  WINNER_X,
  WINNER_O,
  DRAW
}`,
    ],
    csharp: [
      `class BankAccount
{
    private readonly string accountNumber;
    private readonly string owner;
    private double balance = 0;

    public BankAccount(string accountNumber, string owner)
    {
        this.accountNumber = accountNumber;
        this.owner = owner;
    }

    public void Deposit(double amount)
    {
        if (amount <= 0) throw new ArgumentException("Deposit must be positive");
        this.balance += amount;
    }

    public void Withdraw(double amount)
    {
        if (amount > this.balance) throw new InvalidOperationException("Insufficient funds");
        this.balance -= amount;
    }

    public double GetBalance()
    {
        return this.balance;
    }
}`,
      `enum GameStatus
{
    InProgress,
    WinnerX,
    WinnerO,
    Draw
}`,
    ],
  },

  encapsulation: {
    java: [
      `class BankAccount {
  public double balance = 0;
}

class Demo {
  public static void main(String[] args) {
    BankAccount account = new BankAccount();
    account.balance = -500; // invariant broken
  }
}`,
      `class BankAccount {
  private double balance = 0;

  void deposit(double amount) {
    if (!(amount > 0)) throw new IllegalArgumentException("Amount must be positive");
    this.balance += amount;
  }

  void withdraw(double amount) {
    if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
    if (amount > this.balance) throw new IllegalStateException("Insufficient funds");
    this.balance -= amount;
  }

  double getBalance() {
    return this.balance;
  }
}`,
    ],
    csharp: [
      `class BankAccount
{
    public double balance = 0;
}

class Demo
{
    static void Main()
    {
        BankAccount account = new BankAccount();
        account.balance = -500; // invariant broken
    }
}`,
      `class BankAccount
{
    private double balance = 0;

    public void Deposit(double amount)
    {
        if (!(amount > 0)) throw new ArgumentException("Amount must be positive");
        this.balance += amount;
    }

    public void Withdraw(double amount)
    {
        if (amount <= 0) throw new ArgumentException("Amount must be positive");
        if (amount > this.balance) throw new InvalidOperationException("Insufficient funds");
        this.balance -= amount;
    }

    public double GetBalance()
    {
        return this.balance;
    }
}`,
    ],
  },

  inheritance: {
    java: [
      `class Account {
  private double balance = 0;

  void deposit(double amount) {
    this.balance += amount;
  }

  double getBalance() {
    return this.balance;
  }

  void withdraw(double amount) {
    if (amount > this.balance) throw new IllegalStateException("Insufficient funds");
    this.balance -= amount;
  }
}

class SavingsAccount extends Account {
  void withdraw(double amount) {
    if (amount > getBalance()) throw new IllegalStateException("Insufficient funds");
    super.withdraw(amount);
    recordWithdrawal();
  }

  private void recordWithdrawal() {
    // hook for withdrawal limits, statements, etc.
  }
}`,
      `class Bird {
  String fly() { return "flying"; }
}

class Penguin extends Bird {}
// Penguin inherits fly(), but penguins cannot fly.`,
      `class Car {
  private final Engine engine;

  Car(Engine engine) {
    this.engine = engine;
  }

  String start() {
    return this.engine.ignite();
  }
}`,
    ],
    csharp: [
      `class Account
{
    private double balance = 0;

    public void Deposit(double amount)
    {
        this.balance += amount;
    }

    public double GetBalance()
    {
        return this.balance;
    }

    public void Withdraw(double amount)
    {
        if (amount > this.balance) throw new InvalidOperationException("Insufficient funds");
        this.balance -= amount;
    }
}

class SavingsAccount : Account
{
    public void Withdraw(double amount)
    {
        if (amount > GetBalance()) throw new InvalidOperationException("Insufficient funds");
        base.Withdraw(amount);
        RecordWithdrawal();
    }

    private void RecordWithdrawal()
    {
        // hook for withdrawal limits, statements, etc.
    }
}`,
      `class Bird
{
    public string Fly() { return "flying"; }
}

class Penguin : Bird {}
// Penguin inherits Fly(), but penguins cannot fly.`,
      `class Car
{
    private readonly Engine engine;

    public Car(Engine engine)
    {
        this.engine = engine;
    }

    public string Start()
    {
        return this.engine.Ignite();
    }
}`,
    ],
  },

  polymorphism: {
    java: [
      `abstract class Shape {
  abstract double area();
}

class Rectangle extends Shape {
  private final double width;
  private final double height;

  Rectangle(double width, double height) {
    this.width = width;
    this.height = height;
  }

  double area() { return this.width * this.height; }
}

class Circle extends Shape {
  private final double radius;

  Circle(double radius) {
    this.radius = radius;
  }

  double area() { return Math.PI * this.radius * this.radius; }
}

class AreaCalculator {
  static double totalArea(List<Shape> shapes) {
    double sum = 0;
    for (Shape shape : shapes) sum += shape.area();
    return sum;
  }
}`,
      `class Pricing {
  // brittle: every new type edits this method
  static double price(Vehicle vehicle) {
    if ("CAR".equals(vehicle.getType())) return 20;
    if ("BIKE".equals(vehicle.getType())) return 10;
    throw new IllegalArgumentException("Unknown vehicle");
  }
}`,
    ],
    csharp: [
      `abstract class Shape
{
    public abstract double Area();
}

class Rectangle : Shape
{
    private readonly double width;
    private readonly double height;

    public Rectangle(double width, double height)
    {
        this.width = width;
        this.height = height;
    }

    public override double Area() { return this.width * this.height; }
}

class Circle : Shape
{
    private readonly double radius;

    public Circle(double radius)
    {
        this.radius = radius;
    }

    public override double Area() { return Math.PI * this.radius * this.radius; }
}

class AreaCalculator
{
    public static double TotalArea(List<Shape> shapes)
    {
        double sum = 0;
        foreach (Shape shape in shapes) sum += shape.Area();
        return sum;
    }
}`,
      `class Pricing
{
    // brittle: every new type edits this method
    public static double Price(Vehicle vehicle)
    {
        if (vehicle.Type == "CAR") return 20;
        if (vehicle.Type == "BIKE") return 10;
        throw new ArgumentException("Unknown vehicle");
    }
}`,
    ],
  },

  "behavioral-patterns": {
    java: [
      `class CardPayment {
  String pay(double amount) { return "paid " + amount + " with card"; }
}

class UpiPayment {
  String pay(double amount) { return "paid " + amount + " with UPI"; }
}

class Checkout {
  private PaymentStrategy strategy;

  Checkout(PaymentStrategy strategy) { this.strategy = strategy; }
  void setStrategy(PaymentStrategy strategy) { this.strategy = strategy; }
  String pay(double amount) { return this.strategy.pay(amount); }
}`,
      `class EventBus {
  private final Map<String, Set<Consumer<Object>>> subscribers = new HashMap<>();

  Runnable subscribe(String event, Consumer<Object> handler) {
    subscribers.computeIfAbsent(event, key -> new HashSet<>()).add(handler);
    return () -> subscribers.get(event).remove(handler);
  }

  void publish(String event, Object payload) {
    for (Consumer<Object> handler : subscribers.getOrDefault(event, Set.of())) {
      handler.accept(payload);
    }
  }
}`,
      `interface Command {
  void execute();
  void undo();
}

class AddItemCommand implements Command {
  private final Cart cart;
  private final Item item;

  AddItemCommand(Cart cart, Item item) {
    this.cart = cart;
    this.item = item;
  }

  public void execute() { cart.add(item); }
  public void undo() { cart.remove(item.getId()); }
}

class CommandInvoker {
  private final List<Command> history = new ArrayList<>();

  void run(Command command) {
    command.execute();
    history.add(command);
  }

  void undo() {
    if (!history.isEmpty()) {
      history.remove(history.size() - 1).undo();
    }
  }
}`,
      `class IdleState {
  void insertMoney(VendingMachine machine) { machine.setState(new PaidState()); }
  void selectItem() { throw new IllegalStateException("Insert money first"); }
}

class PaidState {
  String selectItem(VendingMachine machine) { return "dispensed"; }
  void insertMoney() { throw new IllegalStateException("Already paid"); }
}`,
    ],
    csharp: [
      `class CardPayment
{
    public string Pay(double amount) { return "paid " + amount + " with card"; }
}

class UpiPayment
{
    public string Pay(double amount) { return "paid " + amount + " with UPI"; }
}

class Checkout
{
    private IPaymentStrategy strategy;

    public Checkout(IPaymentStrategy strategy) { this.strategy = strategy; }
    public void SetStrategy(IPaymentStrategy strategy) { this.strategy = strategy; }
    public string Pay(double amount) { return this.strategy.Pay(amount); }
}`,
      `class EventBus
{
    private readonly Dictionary<string, List<Action<object>>> subscribers = new Dictionary<string, List<Action<object>>>();

    public Action Subscribe(string eventName, Action<object> handler)
    {
        if (!subscribers.ContainsKey(eventName)) subscribers[eventName] = new List<Action<object>>();
        subscribers[eventName].Add(handler);
        return () => subscribers[eventName].Remove(handler);
    }

    public void Publish(string eventName, object payload)
    {
        List<Action<object>> handlers;
        if (subscribers.TryGetValue(eventName, out handlers))
        {
            foreach (Action<object> handler in handlers) handler(payload);
        }
    }
}`,
      `interface ICommand
{
    void Execute();
    void Undo();
}

class AddItemCommand : ICommand
{
    private readonly Cart cart;
    private readonly Item item;

    public AddItemCommand(Cart cart, Item item)
    {
        this.cart = cart;
        this.item = item;
    }

    public void Execute() { cart.Add(item); }
    public void Undo() { cart.Remove(item.Id); }
}

class CommandInvoker
{
    private readonly List<ICommand> history = new List<ICommand>();

    public void Run(ICommand command)
    {
        command.Execute();
        history.Add(command);
    }

    public void Undo()
    {
        if (history.Count > 0)
        {
            ICommand command = history[history.Count - 1];
            history.RemoveAt(history.Count - 1);
            command.Undo();
        }
    }
}`,
      `class IdleState
{
    public void InsertMoney(VendingMachine machine) { machine.SetState(new PaidState()); }
    public void SelectItem() { throw new InvalidOperationException("Insert money first"); }
}

class PaidState
{
    public string SelectItem(VendingMachine machine) { return "dispensed"; }
    public void InsertMoney() { throw new InvalidOperationException("Already paid"); }
}`,
    ],
  },

  "creational-patterns": {
    java: [
      `interface Notification {
  String send(String to, String message);
}

class NotificationFactory {
  static Notification create(String channel) {
    if ("email".equals(channel)) return new EmailNotification();
    if ("sms".equals(channel)) return new SmsNotification();
    throw new IllegalArgumentException("Unsupported channel: " + channel);
  }
}

class EmailNotification implements Notification {
  public String send(String to, String message) {
    return "Email to " + to + ": " + message;
  }
}

class SmsNotification implements Notification {
  public String send(String to, String message) {
    return "SMS to " + to + ": " + message;
  }
}`,
      `class PizzaBuilder {
  private final List<String> toppings = new ArrayList<>();
  private String size = "medium";

  PizzaBuilder size(String value) {
    this.size = value;
    return this;
  }

  PizzaBuilder addTopping(String t) {
    this.toppings.add(t);
    return this;
  }

  Pizza build() {
    if (this.toppings.isEmpty()) throw new IllegalStateException("Add at least one topping");
    return new Pizza(this.size, new ArrayList<>(this.toppings));
  }
}`,
      `EmailTemplate baseTemplate = new EmailTemplate("Welcome", "Hello {name}");
EmailTemplate personalised = baseTemplate.clone();
personalised.setBody("Hello Asha");`,
      `class Logger {
  private static Logger instance;

  private Logger() {}

  static Logger getInstance() {
    if (instance == null) instance = new Logger();
    return instance;
  }

  void log(String message) {
    System.out.println(message);
  }
}`,
    ],
    csharp: [
      `interface INotification
{
    string Send(string to, string message);
}

class NotificationFactory
{
    public static INotification Create(string channel)
    {
        if (channel == "email") return new EmailNotification();
        if (channel == "sms") return new SmsNotification();
        throw new ArgumentException("Unsupported channel: " + channel);
    }
}

class EmailNotification : INotification
{
    public string Send(string to, string message)
    {
        return "Email to " + to + ": " + message;
    }
}

class SmsNotification : INotification
{
    public string Send(string to, string message)
    {
        return "SMS to " + to + ": " + message;
    }
}`,
      `class PizzaBuilder
{
    private readonly List<string> toppings = new List<string>();
    private string size = "medium";

    public PizzaBuilder Size(string value)
    {
        this.size = value;
        return this;
    }

    public PizzaBuilder AddTopping(string t)
    {
        this.toppings.Add(t);
        return this;
    }

    public Pizza Build()
    {
        if (this.toppings.Count == 0) throw new InvalidOperationException("Add at least one topping");
        return new Pizza(this.size, new List<string>(this.toppings));
    }
}`,
      `EmailTemplate baseTemplate = new EmailTemplate("Welcome", "Hello {name}");
EmailTemplate personalised = baseTemplate.Clone();
personalised.Body = "Hello Asha";`,
      `class Logger
{
    private static Logger instance;

    private Logger() { }

    public static Logger GetInstance()
    {
        if (instance == null) instance = new Logger();
        return instance;
    }

    public void Log(string message)
    {
        Console.WriteLine(message);
    }
}`,
    ],
  },

  "structural-patterns": {
    java: [
      `class LegacyPaypal {
  String makePayment(double cents) { return "paid " + cents + " cents via legacy paypal"; }
}

class PaypalAdapter {
  private final LegacyPaypal legacy;

  PaypalAdapter(LegacyPaypal legacy) { this.legacy = legacy; }
  String charge(double amount) { return this.legacy.makePayment(amount * 100); }
}`,
      `interface Drink {
  int cost();
  String description();
}

class Coffee implements Drink {
  public int cost() { return 100; }
  public String description() { return "Coffee"; }
}

class MilkDecorator implements Drink {
  private final Drink coffee;

  MilkDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { return this.coffee.cost() + 20; }
  public String description() { return this.coffee.description() + " + Milk"; }
}

class SugarDecorator implements Drink {
  private final Drink coffee;

  SugarDecorator(Drink coffee) { this.coffee = coffee; }
  public int cost() { return this.coffee.cost() + 10; }
  public String description() { return this.coffee.description() + " + Sugar"; }
}`,
      `class HomeTheaterFacade {
  private final Screen screen;
  private final Projector projector;
  private final Lights lights;

  HomeTheaterFacade(Screen screen, Projector projector, Lights lights) {
    this.screen = screen;
    this.projector = projector;
    this.lights = lights;
  }

  void watchMovie() {
    this.lights.dim();
    this.screen.lower();
    this.projector.on();
  }
}`,
      `interface Node {
  int totalSize();
}

class File implements Node {
  private final String name;
  private final int size;

  File(String name, int size) {
    this.name = name;
    this.size = size;
  }

  public int totalSize() { return this.size; }
}

class Folder implements Node {
  private final String name;
  private final List<Node> children = new ArrayList<>();

  Folder(String name, List<Node> children) {
    this.name = name;
    this.children.addAll(children);
  }

  void add(Node child) { this.children.add(child); }

  public int totalSize() {
    int sum = 0;
    for (Node child : this.children) sum += child.totalSize();
    return sum;
  }
}`,
      `class RealImage {
  private final String url;
  private boolean loaded = false;

  RealImage(String url) { this.url = url; }

  String load() {
    this.loaded = true;
    return "loaded " + this.url;
  }

  String display() { return "displaying " + this.url; }
}

class ImageProxy {
  private final String url;
  private RealImage real = null;

  ImageProxy(String url) { this.url = url; }

  String display() {
    if (this.real == null) this.real = new RealImage(this.url);
    this.real.load();
    return this.real.display();
  }
}`,
    ],
    csharp: [
      `class LegacyPaypal
{
    public string MakePayment(double cents) { return "paid " + cents + " cents via legacy paypal"; }
}

class PaypalAdapter
{
    private readonly LegacyPaypal legacy;

    public PaypalAdapter(LegacyPaypal legacy) { this.legacy = legacy; }
    public string Charge(double amount) { return this.legacy.MakePayment(amount * 100); }
}`,
      `interface IDrink
{
    int Cost();
    string Description();
}

class Coffee : IDrink
{
    public int Cost() { return 100; }
    public string Description() { return "Coffee"; }
}

class MilkDecorator : IDrink
{
    private readonly IDrink coffee;

    public MilkDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { return this.coffee.Cost() + 20; }
    public string Description() { return this.coffee.Description() + " + Milk"; }
}

class SugarDecorator : IDrink
{
    private readonly IDrink coffee;

    public SugarDecorator(IDrink coffee) { this.coffee = coffee; }
    public int Cost() { return this.coffee.Cost() + 10; }
    public string Description() { return this.coffee.Description() + " + Sugar"; }
}`,
      `class HomeTheaterFacade
{
    private readonly Screen screen;
    private readonly Projector projector;
    private readonly Lights lights;

    public HomeTheaterFacade(Screen screen, Projector projector, Lights lights)
    {
        this.screen = screen;
        this.projector = projector;
        this.lights = lights;
    }

    public void WatchMovie()
    {
        this.lights.Dim();
        this.screen.Lower();
        this.projector.On();
    }
}`,
      `interface INode
{
    int TotalSize();
}

class File : INode
{
    private readonly string name;
    private readonly int size;

    public File(string name, int size)
    {
        this.name = name;
        this.size = size;
    }

    public int TotalSize() { return this.size; }
}

class Folder : INode
{
    private readonly string name;
    private readonly List<INode> children = new List<INode>();

    public Folder(string name, List<INode> children)
    {
        this.name = name;
        this.children.AddRange(children);
    }

    public void Add(INode child) { this.children.Add(child); }

    public int TotalSize()
    {
        int sum = 0;
        foreach (INode child in this.children) sum += child.TotalSize();
        return sum;
    }
}`,
      `class RealImage
{
    private readonly string url;
    private bool loaded = false;

    public RealImage(string url) { this.url = url; }

    public string Load()
    {
        this.loaded = true;
        return "loaded " + this.url;
    }

    public string Display() { return "displaying " + this.url; }
}

class ImageProxy
{
    private readonly string url;
    private RealImage real = null;

    public ImageProxy(string url) { this.url = url; }

    public string Display()
    {
        if (this.real == null) this.real = new RealImage(this.url);
        this.real.Load();
        return this.real.Display();
    }
}`,
    ],
  },

  "coupling-cohesion-composition": {
    java: [
      `// low cohesion, high coupling
class ParkingManager {
  void park(Car car) {
    // find spot, update database, calculate fee, print receipt
  }
}`,
      `class ParkingSpot {
  private Vehicle vehicle = null;

  boolean isFree() { return this.vehicle == null; }

  void occupy(Vehicle vehicle) {
    if (!isFree()) throw new IllegalStateException("Spot occupied");
    this.vehicle = vehicle;
  }
}

class PricingStrategy {
  double price(Ticket ticket) { /* ... */ return 0; }
}

class ParkingLot {
  private List<ParkingSpot> spots;
  private PricingStrategy pricing;

  void park(Vehicle vehicle) { /* find and occupy a spot */ }
  void exit(Ticket ticket) { /* release spot, calculate price */ }
}`,
      `// inheritance explosion: 4 classes for 2 dimensions of variation
class Car {}
class ElectricCar extends Car {}
class SportsCar extends Car {}
class ElectricSportsCar extends ElectricCar {}

// composition: 2 engines + 2 bodies, combined freely
class Engine {}
class ElectricEngine extends Engine {}
class PetrolEngine extends Engine {}

class ComposedCar {
  private final Engine engine;

  ComposedCar(Engine engine) { this.engine = engine; }
}`,
    ],
    csharp: [
      `// low cohesion, high coupling
class ParkingManager
{
    public void Park(Car car)
    {
        // find spot, update database, calculate fee, print receipt
    }
}`,
      `class ParkingSpot
{
    private Vehicle vehicle = null;

    public bool IsFree() { return this.vehicle == null; }

    public void Occupy(Vehicle vehicle)
    {
        if (!IsFree()) throw new InvalidOperationException("Spot occupied");
        this.vehicle = vehicle;
    }
}

class PricingStrategy
{
    public double Price(Ticket ticket) { /* ... */ return 0; }
}

class ParkingLot
{
    private List<ParkingSpot> spots;
    private PricingStrategy pricing;

    public void Park(Vehicle vehicle) { /* find and occupy a spot */ }
    public void Exit(Ticket ticket) { /* release spot, calculate price */ }
}`,
      `// inheritance explosion: 4 classes for 2 dimensions of variation
class Car {}
class ElectricCar : Car {}
class SportsCar : Car {}
class ElectricSportsCar : ElectricCar {}

// composition: 2 engines + 2 bodies, combined freely
class Engine {}
class ElectricEngine : Engine {}
class PetrolEngine : Engine {}

class ComposedCar
{
    private readonly Engine engine;

    public ComposedCar(Engine engine) { this.engine = engine; }
}`,
    ],
  },

  "demeter-soc": {
    java: [
      `// reaches through: Order -> Customer -> Address -> city
String city = order.getCustomer().getAddress().getCity();`,
      `String city = order.getShippingCity();
// Order delegates internally, or callers receive an Address object explicitly`,
    ],
    csharp: [
      `// reaches through: Order -> Customer -> Address -> city
string city = order.GetCustomer().GetAddress().GetCity();`,
      `string city = order.GetShippingCity();
// Order delegates internally, or callers receive an Address object explicitly`,
    ],
  },

  "dry-kiss-yagni": {
    java: [
      `// duplication of pricing knowledge
double weekdayPrice = hours * 20;
double weekendPrice = Math.max(1, hours) * 20;`,
      `class Pricing {
  static final double BASE_RATE = 20;

  static double calculatePrice(double hours) {
    return Math.max(1, hours) * BASE_RATE;
  }
}`,
    ],
    csharp: [
      `// duplication of pricing knowledge
double weekdayPrice = hours * 20;
double weekendPrice = Math.Max(1, hours) * 20;`,
      `class Pricing
{
    const double BASE_RATE = 20;

    public static double CalculatePrice(double hours)
    {
        return Math.Max(1, hours) * BASE_RATE;
    }
}`,
    ],
  },

  "association-aggregation-composition": {
    java: [
      `class Driver {
  private final String name;

  Driver(String name) { this.name = name; }
}

class Car {
  private final Driver owner;

  Car(Driver owner) { this.owner = owner; } // association: owner exists independently
}`,
      `class Team {
  private final List<Developer> members;

  Team(List<Developer> members) {
    this.members = members; // members exist before and after the team
  }
}

class Developer {
  private final String name;

  Developer(String name) { this.name = name; }
}

class Demo {
  public static void main(String[] args) {
    Developer dev = new Developer("Asha");
    Team team = new Team(List.of(dev));
  }
}`,
      `class Engine {
  String start() { return "vroom"; }
}

class Car {
  private final Engine engine = new Engine(); // Car creates and owns its engine

  String start() { return this.engine.start(); }
}`,
    ],
    csharp: [
      `class Driver
{
    private readonly string name;

    public Driver(string name) { this.name = name; }
}

class Car
{
    private readonly Driver owner;

    public Car(Driver owner) { this.owner = owner; } // association: owner exists independently
}`,
      `class Team
{
    private readonly List<Developer> members;

    public Team(List<Developer> members)
    {
        this.members = members; // members exist before and after the team
    }
}

class Developer
{
    private readonly string name;

    public Developer(string name) { this.name = name; }
}

class Demo
{
    static void Main()
    {
        Developer dev = new Developer("Asha");
        Team team = new Team(new List<Developer> { dev });
    }
}`,
      `class Engine
{
    public string Start() { return "vroom"; }
}

class Car
{
    private readonly Engine engine = new Engine(); // Car creates and owns its engine

    public string Start() { return this.engine.Start(); }
}`,
    ],
  },

  "dependency-realization": {
    java: [
      `class Order {
  double applyCoupon(Coupon coupon) { // dependency: coupon is passed in
    return coupon.apply(this.total);
  }
}`,
      `interface PaymentGateway {
  Map<String, Object> charge(double amount);
}

class StripeGateway implements PaymentGateway {
  public Map<String, Object> charge(double amount) {
    return Map.of("provider", "stripe", "amount", amount);
  }
}

class FakeGateway implements PaymentGateway {
  public Map<String, Object> charge(double amount) {
    return Map.of("provider", "fake", "amount", amount);
  }
}`,
    ],
    csharp: [
      `class Order
{
    public double ApplyCoupon(Coupon coupon) // dependency: coupon is passed in
    {
        return coupon.Apply(this.total);
    }
}`,
      `interface IPaymentGateway
{
    object Charge(double amount);
}

class StripeGateway : IPaymentGateway
{
    public object Charge(double amount)
    {
        return new { provider = "stripe", amount };
    }
}

class FakeGateway : IPaymentGateway
{
    public object Charge(double amount)
    {
        return new { provider = "fake", amount };
    }
}`,
    ],
  },

  dip: {
    java: [
      `class OrderService {
  private final MySqlDatabase mysql = new MySqlDatabase();

  void placeOrder(Order order) {
    this.mysql.save("orders", order);
    new SmtpMailer().send(order.getEmail(), "Order placed");
  }
}`,
      `interface OrderRepository {
  void save(Order order);
}

interface Mailer {
  void send(String to, String subject);
}

class OrderService {
  private final OrderRepository repository;
  private final Mailer mailer;

  OrderService(OrderRepository repository, Mailer mailer) {
    this.repository = repository;
    this.mailer = mailer;
  }

  void placeOrder(Order order) {
    this.repository.save(order);
    this.mailer.send(order.getEmail(), "Order placed");
  }
}`,
      `OrderService service = new OrderService(new InMemoryOrderRepository(), new FakeMailer());`,
    ],
    csharp: [
      `class OrderService
{
    private readonly MySqlDatabase mysql = new MySqlDatabase();

    public void PlaceOrder(Order order)
    {
        this.mysql.Save("orders", order);
        new SmtpMailer().Send(order.Email, "Order placed");
    }
}`,
      `interface IOrderRepository
{
    void Save(Order order);
}

interface IMailer
{
    void Send(string to, string subject);
}

class OrderService
{
    private readonly IOrderRepository repository;
    private readonly IMailer mailer;

    public OrderService(IOrderRepository repository, IMailer mailer)
    {
        this.repository = repository;
        this.mailer = mailer;
    }

    public void PlaceOrder(Order order)
    {
        this.repository.Save(order);
        this.mailer.Send(order.Email, "Order placed");
    }
}`,
      `OrderService service = new OrderService(new InMemoryOrderRepository(), new FakeMailer());`,
    ],
  },

  isp: {
    java: [
      `class ReportPrinter {
  static void printReport(Printer printer) {
    printer.print("report");
  }
}`,
    ],
    csharp: [
      `class ReportPrinter
{
    public static void PrintReport(IPrinter printer)
    {
        printer.Print("report");
    }
}`,
    ],
    javaToCsharp: [
      `interface IMachine
{
    void Print();
    void Scan();
    void Fax();
}

class SimplePrinter : IMachine
{
    public void Print() { }
    public void Scan() { throw new NotSupportedException(); }
    public void Fax() { throw new NotSupportedException(); }
}`,
      `interface IPrinter { void Print(); }
interface IScanner { void Scan(); }
interface IFax { void Fax(); }

class SimplePrinter : IPrinter
{
    public void Print() { }
}

class AllInOne : IPrinter, IScanner, IFax
{
    public void Print() { }
    public void Scan() { }
    public void Fax() { }
}`,
    ],
  },

  lsp: {
    java: [
      `class Rectangle {
  protected int width;
  protected int height;

  void setWidth(int w) { this.width = w; }
  void setHeight(int h) { this.height = h; }
  int area() { return this.width * this.height; }
}

class Square extends Rectangle {
  void setWidth(int w) { this.width = w; this.height = w; }
  void setHeight(int h) { this.width = h; this.height = h; }
}`,
      `class Bird {
  String fly() { return "flying"; }
}

class Ostrich extends Bird {
  String fly() { throw new IllegalStateException("Ostriches cannot fly"); }
}`,
      `class Bird { String eat() { return "eating"; } }
class FlyingBird extends Bird { String fly() { return "flying"; } }
class Ostrich extends Bird {}`,
    ],
    csharp: [
      `class Rectangle
{
    protected int width;
    protected int height;

    public void SetWidth(int w) { this.width = w; }
    public void SetHeight(int h) { this.height = h; }
    public int Area() { return this.width * this.height; }
}

class Square : Rectangle
{
    public void SetWidth(int w) { this.width = w; this.height = w; }
    public void SetHeight(int h) { this.width = h; this.height = h; }
}`,
      `class Bird
{
    public string Fly() { return "flying"; }
}

class Ostrich : Bird
{
    public string Fly() { throw new InvalidOperationException("Ostriches cannot fly"); }
}`,
      `class Bird { public string Eat() { return "eating"; } }
class FlyingBird : Bird { public string Fly() { return "flying"; } }
class Ostrich : Bird {}`,
    ],
  },

  ocp: {
    java: [
      `class Discounts {
  static double discountFor(Customer customer, double amount) {
    if ("REGULAR".equals(customer.getType())) return amount * 0.9;
    if ("PREMIUM".equals(customer.getType())) return amount * 0.8;
    if ("STUDENT".equals(customer.getType())) return amount * 0.85;
    return amount;
  }
}`,
      `interface Discount {
  double apply(double amount);
}

class RegularDiscount implements Discount {
  public double apply(double amount) { return amount * 0.9; }
}

class PremiumDiscount implements Discount {
  public double apply(double amount) { return amount * 0.8; }
}

class NoDiscount implements Discount {
  public double apply(double amount) { return amount; }
}

class Checkout {
  private final Discount discount;

  Checkout() { this(new NoDiscount()); }

  Checkout(Discount discount) {
    this.discount = discount;
  }

  double total(double amount) {
    return this.discount.apply(amount);
  }
}`,
    ],
    csharp: [
      `class Discounts
{
    public static double DiscountFor(Customer customer, double amount)
    {
        if (customer.Type == "REGULAR") return amount * 0.9;
        if (customer.Type == "PREMIUM") return amount * 0.8;
        if (customer.Type == "STUDENT") return amount * 0.85;
        return amount;
    }
}`,
      `interface IDiscount
{
    double Apply(double amount);
}

class RegularDiscount : IDiscount
{
    public double Apply(double amount) { return amount * 0.9; }
}

class PremiumDiscount : IDiscount
{
    public double Apply(double amount) { return amount * 0.8; }
}

class NoDiscount : IDiscount
{
    public double Apply(double amount) { return amount; }
}

class Checkout
{
    private readonly IDiscount discount;

    public Checkout() : this(new NoDiscount()) { }

    public Checkout(IDiscount discount)
    {
        this.discount = discount;
    }

    public double Total(double amount)
    {
        return this.discount.Apply(amount);
    }
}`,
    ],
  },

  srp: {
    java: [
      `class Invoice {
  private final List<Item> items;

  Invoice(List<Item> items) { this.items = items; }

  double total() { /* sum prices */ return 0; }
  void printInvoice() { /* format text */ }
  void saveToDatabase() { /* SQL or file */ }
  void sendByEmail() { /* SMTP */ }
}`,
      `class Invoice {
  private final List<Item> items;

  Invoice(List<Item> items) { this.items = items; }

  double total() {
    double sum = 0;
    for (Item item : this.items) sum += item.getPrice();
    return sum;
  }
}

class InvoicePrinter {
  void print(Invoice invoice) { /* format */ }
}

class InvoiceRepository {
  void save(Invoice invoice) { /* persist */ }
}

class EmailService {
  void send(String to, String subject, String body) { /* deliver */ }
}`,
    ],
    csharp: [
      `class Invoice
{
    private readonly List<Item> items;

    public Invoice(List<Item> items) { this.items = items; }

    public double Total() { /* sum prices */ return 0; }
    public void PrintInvoice() { /* format text */ }
    public void SaveToDatabase() { /* SQL or file */ }
    public void SendByEmail() { /* SMTP */ }
}`,
      `class Invoice
{
    private readonly List<Item> items;

    public Invoice(List<Item> items) { this.items = items; }

    public double Total()
    {
        double sum = 0;
        foreach (Item item in this.items) sum += item.Price;
        return sum;
    }
}

class InvoicePrinter
{
    public void Print(Invoice invoice) { /* format */ }
}

class InvoiceRepository
{
    public void Save(Invoice invoice) { /* persist */ }
}

class EmailService
{
    public void Send(string to, string subject, string body) { /* deliver */ }
}`,
    ],
  },

  "introduction-to-concurrency": {
    java: [
      `class Counter {
  private int value = 0;

  void increment() {
    int current = value;      // both threads can read 0
    // Another thread may run here
    value = current + 1;      // second write overwrites the first
  }
}`,
      `class Counter {
  private int value = 0;

  synchronized void increment() {
    int current = value;
    value = current + 1;
  }

  synchronized int getValue() {
    return value;
  }
}`,
    ],
    csharp: [
      `class Counter
{
    private int value = 0;

    public void Increment()
    {
        int current = value;      // both threads can read 0
        // Another thread may run here
        value = current + 1;      // second write overwrites the first
    }
}`,
      `class Counter
{
    private readonly object gate = new object();
    private int value = 0;

    public void Increment()
    {
        lock (gate)
        {
            int current = value;
            value = current + 1;
        }
    }

    public int Value
    {
        get
        {
            lock (gate)
            {
                return value;
            }
        }
    }
}`,
    ],
  },

  "concurrency-clean-code": {
    java: [],
    csharp: [],
    javaToCsharp: [
      `public Ticket Park(Vehicle vehicle)
{
    lock (gate)
    {
        if (activeTickets.ContainsKey(vehicle.Plate))
        {
            throw new InvalidOperationException("Already parked");
        }
        ParkingSpot spot = FindAvailableSpot(vehicle.Type);
        if (spot == null) throw new InvalidOperationException("Lot full");
        spot.Occupy(vehicle);
        Ticket ticket = new Ticket(vehicle, spot);
        activeTickets[vehicle.Plate] = ticket;
        return ticket;
    }
}`,
    ],
  },
};

export const lessonCodeVariants: Record<string, LessonCodeVariants> = {};

for (const [id, variants] of Object.entries(rawLessonCodeVariants)) {
  const python = pythonLessonCode[id];
  if (!python) {
    throw new Error("Missing Python lesson code for: " + id);
  }
  if (python.length !== variants.java.length) {
    throw new Error("Python lesson code count mismatch for: " + id);
  }
  const javaToPython = pythonJavaLessonCode[id];
  if (variants.javaToCsharp && javaToPython?.length !== variants.javaToCsharp.length) {
    throw new Error("Python Java-block code count mismatch for: " + id);
  }
  lessonCodeVariants[id] = { ...variants, python, javaToPython };
}

for (const id of Object.keys(pythonLessonCode)) {
  if (!rawLessonCodeVariants[id]) {
    throw new Error("Python lesson code has no matching lesson: " + id);
  }
}

for (const id of Object.keys(pythonJavaLessonCode)) {
  if (!rawLessonCodeVariants[id]?.javaToCsharp) {
    throw new Error("Python Java-block code has no matching lesson: " + id);
  }
}

export function localizeLessonContent(
  content: string,
  language: LanguageId,
  variants: LessonCodeVariants | undefined
): string {
  if (language === "javascript" || !variants) return content;

  let jsIndex = 0;
  let javaIndex = 0;

  return content.replace(/^~~~(js|java)\n([\s\S]*?)^~~~$/gm, (match: string, lang: string) => {
    if (lang === "js") {
      const translated =
        language === "python"
          ? variants.python[jsIndex]
          : language === "csharp"
            ? variants.csharp[jsIndex]
            : variants.java[jsIndex];
      jsIndex++;
      if (!translated) return match;
      const fence = language === "python" ? "python" : language === "csharp" ? "csharp" : "java";
      return "~~~" + fence + "\n" + translated + "\n~~~";
    }

    const translated =
      language === "csharp"
        ? variants.javaToCsharp?.[javaIndex]
        : language === "python"
          ? variants.javaToPython?.[javaIndex]
          : undefined;
    javaIndex++;
    if (!translated) return match;
    const fence = language === "python" ? "python" : "csharp";
    return "~~~" + fence + "\n" + translated + "\n~~~";
  });
}
