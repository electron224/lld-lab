import { pythonPatternCode } from "./pythonPatternCode";

export interface PatternCodeVariants {
  java: string;
  csharp: string;
  python: string;
}

const basePatternCodeVariants: Record<string, { java: string; csharp: string }> = {
  singleton: {
    java: `class Logger {
  private static Logger instance;
  private final List<String> lines = new ArrayList<>();

  private Logger() {}

  static synchronized Logger getInstance() {
    if (instance == null) instance = new Logger();
    return instance;
  }

  void log(String message) { lines.add(message); }
  List<String> history() { return List.copyOf(lines); }
}`,
    csharp: `class Logger
{
    private static readonly Logger instance = new Logger();
    private readonly List<string> lines = new List<string>();

    private Logger() {}

    public static Logger Instance => instance;

    public void Log(string message) { lines.Add(message); }
    public IReadOnlyList<string> History() => lines.ToArray();
}`,
  },
  builder: {
    java: `class PizzaBuilder {
  private String size = "medium";
  private final List<String> toppings = new ArrayList<>();

  PizzaBuilder size(String value) { size = value; return this; }
  PizzaBuilder addTopping(String name) { toppings.add(name); return this; }

  Pizza build() {
    if (toppings.isEmpty()) {
      throw new IllegalStateException("Pizza needs at least one topping");
    }
    return new Pizza(size, List.copyOf(toppings));
  }
}

class Pizza {
  final String size;
  final List<String> toppings;

  Pizza(String size, List<String> toppings) {
    this.size = size;
    this.toppings = toppings;
  }
}`,
    csharp: `class PizzaBuilder
{
    private string size = "medium";
    private readonly List<string> toppings = new List<string>();

    public PizzaBuilder Size(string value) { size = value; return this; }
    public PizzaBuilder AddTopping(string name) { toppings.Add(name); return this; }

    public Pizza Build()
    {
        if (toppings.Count == 0) throw new InvalidOperationException("Pizza needs at least one topping");
        return new Pizza(size, new List<string>(toppings));
    }
}

class Pizza
{
    public string Size { get; }
    public IReadOnlyList<string> Toppings { get; }

    public Pizza(string size, List<string> toppings)
    {
        Size = size;
        Toppings = toppings;
    }
}`,
  },
  "factory-method": {
    java: `interface Notification {
  String send(String to, String message);
}

class EmailNotification implements Notification {
  public String send(String to, String message) { return "EMAIL:" + to + ":" + message; }
}

class SmsNotification implements Notification {
  public String send(String to, String message) { return "SMS:" + to + ":" + message; }
}

class NotificationFactory {
  static Notification create(String channel) {
    switch (channel) {
      case "email": return new EmailNotification();
      case "sms": return new SmsNotification();
      default: throw new IllegalArgumentException("Unsupported channel: " + channel);
    }
  }
}`,
    csharp: `interface INotification
{
    string Send(string to, string message);
}

class EmailNotification : INotification
{
    public string Send(string to, string message) => "EMAIL:" + to + ":" + message;
}

class SmsNotification : INotification
{
    public string Send(string to, string message) => "SMS:" + to + ":" + message;
}

class NotificationFactory
{
    public static INotification Create(string channel)
    {
        switch (channel)
        {
            case "email": return new EmailNotification();
            case "sms": return new SmsNotification();
            default: throw new ArgumentException("Unsupported channel: " + channel);
        }
    }
}`,
  },
  "abstract-factory": {
    java: `interface Button { String render(); }
interface Checkbox { String render(); }
interface UIFactory {
  Button createButton();
  Checkbox createCheckbox();
}

class LightFactory implements UIFactory {
  public Button createButton() { return () -> "light button"; }
  public Checkbox createCheckbox() { return () -> "light checkbox"; }
}

class DarkFactory implements UIFactory {
  public Button createButton() { return () -> "dark button"; }
  public Checkbox createCheckbox() { return () -> "dark checkbox"; }
}

class FormRenderer {
  static List<String> renderForm(UIFactory factory) {
    return List.of(factory.createButton().render(), factory.createCheckbox().render());
  }
}`,
    csharp: `interface IButton { string Render(); }
interface ICheckbox { string Render(); }

interface IUIFactory
{
    IButton CreateButton();
    ICheckbox CreateCheckbox();
}

class LightButton : IButton { public string Render() => "light button"; }
class LightCheckbox : ICheckbox { public string Render() => "light checkbox"; }
class DarkButton : IButton { public string Render() => "dark button"; }
class DarkCheckbox : ICheckbox { public string Render() => "dark checkbox"; }

class LightFactory : IUIFactory
{
    public IButton CreateButton() => new LightButton();
    public ICheckbox CreateCheckbox() => new LightCheckbox();
}

class DarkFactory : IUIFactory
{
    public IButton CreateButton() => new DarkButton();
    public ICheckbox CreateCheckbox() => new DarkCheckbox();
}

static List<string> RenderForm(IUIFactory factory)
{
    return new List<string> { factory.CreateButton().Render(), factory.CreateCheckbox().Render() };
}`,
  },
  prototype: {
    java: `class EmailTemplate {
  String subject;
  String body;

  EmailTemplate(String subject, String body) {
    this.subject = subject;
    this.body = body;
  }

  EmailTemplate clone() {
    return new EmailTemplate(subject, body);
  }
}

class PrototypeDemo {
  public static void main(String[] args) {
    EmailTemplate welcome = new EmailTemplate("Welcome", "Hello {name}");
    EmailTemplate personal = welcome.clone();
    personal.body = "Hello Asha";
  }
}`,
    csharp: `class EmailTemplate
{
    public string Subject { get; set; }
    public string Body { get; set; }

    public EmailTemplate(string subject, string body)
    {
        Subject = subject;
        Body = body;
    }

    public EmailTemplate Clone() => new EmailTemplate(Subject, Body);
}

var welcome = new EmailTemplate("Welcome", "Hello {name}");
var personal = welcome.Clone();
personal.Body = "Hello Asha";`,
  },
  adapter: {
    java: `class LegacyPaypal {
  String makePayment(int cents) {
    return "paid " + cents + " cents via legacy";
  }
}

class PaypalAdapter {
  private final LegacyPaypal legacy;

  PaypalAdapter(LegacyPaypal legacy) { this.legacy = legacy; }

  String charge(double amount) {
    return legacy.makePayment((int) Math.round(amount * 100));
  }
}`,
    csharp: `class LegacyPaypal
{
    public string MakePayment(int cents) => "paid " + cents + " cents via legacy";
}

class PaypalAdapter
{
    private readonly LegacyPaypal legacy;

    public PaypalAdapter(LegacyPaypal legacy) { this.legacy = legacy; }

    public string Charge(double amount)
    {
        return legacy.MakePayment((int)Math.Round(amount * 100));
    }
}`,
  },
  decorator: {
    java: `interface Coffee {
  int cost();
  String description();
}

class BasicCoffee implements Coffee {
  public int cost() { return 100; }
  public String description() { return "Coffee"; }
}

class MilkDecorator implements Coffee {
  private final Coffee inner;
  MilkDecorator(Coffee inner) { this.inner = inner; }
  public int cost() { return inner.cost() + 20; }
  public String description() { return inner.description() + " + Milk"; }
}

class SugarDecorator implements Coffee {
  private final Coffee inner;
  SugarDecorator(Coffee inner) { this.inner = inner; }
  public int cost() { return inner.cost() + 10; }
  public String description() { return inner.description() + " + Sugar"; }
}

class DecoratorDemo {
  public static void main(String[] args) {
    Coffee order = new SugarDecorator(new MilkDecorator(new BasicCoffee()));
    System.out.println(order.cost()); // 130
  }
}`,
    csharp: `interface ICoffee
{
    int Cost();
    string Description();
}

class BasicCoffee : ICoffee
{
    public int Cost() => 100;
    public string Description() => "Coffee";
}

class MilkDecorator : ICoffee
{
    private readonly ICoffee inner;
    public MilkDecorator(ICoffee inner) { this.inner = inner; }
    public int Cost() => inner.Cost() + 20;
    public string Description() => inner.Description() + " + Milk";
}

class SugarDecorator : ICoffee
{
    private readonly ICoffee inner;
    public SugarDecorator(ICoffee inner) { this.inner = inner; }
    public int Cost() => inner.Cost() + 10;
    public string Description() => inner.Description() + " + Sugar";
}

ICoffee order = new SugarDecorator(new MilkDecorator(new BasicCoffee()));
order.Cost(); // 130`,
  },
  facade: {
    java: `class Lights { String dim() { return "lights dimmed"; } }
class Projector { String on() { return "projector on"; } }
class Screen { String lower() { return "screen lowered"; } }

class HomeTheaterFacade {
  private final Lights lights = new Lights();
  private final Projector projector = new Projector();
  private final Screen screen = new Screen();

  List<String> watchMovie() {
    return List.of(lights.dim(), screen.lower(), projector.on());
  }
}`,
    csharp: `class Lights { public string Dim() => "lights dimmed"; }
class Projector { public string On() => "projector on"; }
class Screen { public string Lower() => "screen lowered"; }

class HomeTheaterFacade
{
    private readonly Lights lights = new Lights();
    private readonly Projector projector = new Projector();
    private readonly Screen screen = new Screen();

    public List<string> WatchMovie()
    {
        return new List<string> { lights.Dim(), screen.Lower(), projector.On() };
    }
}`,
  },
  composite: {
    java: `abstract class Node {
  abstract int totalSize();
}

class FileItem extends Node {
  private final int size;
  FileItem(int size) { this.size = size; }
  int totalSize() { return size; }
}

class Folder extends Node {
  private final List<Node> children = new ArrayList<>();
  Folder add(Node child) { children.add(child); return this; }

  int totalSize() {
    int sum = 0;
    for (Node child : children) sum += child.totalSize();
    return sum;
  }
}`,
    csharp: `abstract class Node
{
    public abstract int TotalSize();
}

class FileItem : Node
{
    private readonly int size;
    public FileItem(int size) { this.size = size; }
    public override int TotalSize() => size;
}

class Folder : Node
{
    private readonly List<Node> children = new List<Node>();
    public Folder Add(Node child) { children.Add(child); return this; }

    public override int TotalSize()
    {
        int sum = 0;
        foreach (Node child in children) sum += child.TotalSize();
        return sum;
    }
}`,
  },
  proxy: {
    java: `class RealImage {
  private final String url;
  RealImage(String url) { this.url = url; }
  String load() { return "loaded " + url; }
}

class ImageProxy {
  private final String url;
  private RealImage real;

  ImageProxy(String url) { this.url = url; }

  String load() {
    if (real == null) real = new RealImage(url);
    return real.load();
  }
}`,
    csharp: `class RealImage
{
    private readonly string url;
    public RealImage(string url) { this.url = url; }
    public string Load() => "loaded " + url;
}

class ImageProxy
{
    private readonly string url;
    private RealImage real;

    public ImageProxy(string url) { this.url = url; }

    public string Load()
    {
        if (real == null) real = new RealImage(url);
        return real.Load();
    }
}`,
  },
  bridge: {
    java: `interface Device {
  String turnOn();
  String setChannel(int channel);
}

class TV implements Device {
  public String turnOn() { return "TV on"; }
  public String setChannel(int channel) { return "TV channel " + channel; }
}

class Remote {
  protected final Device device;
  Remote(Device device) { this.device = device; }
  String togglePower() { return device.turnOn(); }
}

class AdvancedRemote extends Remote {
  AdvancedRemote(Device device) { super(device); }
  String setChannel(int channel) { return device.setChannel(channel); }
}`,
    csharp: `interface IDevice
{
    string TurnOn();
    string SetChannel(int channel);
}

class TV : IDevice
{
    public string TurnOn() => "TV on";
    public string SetChannel(int channel) => "TV channel " + channel;
}

class Remote
{
    protected readonly IDevice device;
    public Remote(IDevice device) { this.device = device; }
    public string TogglePower() => device.TurnOn();
}

class AdvancedRemote : Remote
{
    public AdvancedRemote(IDevice device) : base(device) {}
    public string SetChannel(int channel) => device.SetChannel(channel);
}`,
  },
  flyweight: {
    java: `class GlyphFactory {
  private static final Map<String, Glyph> cache = new HashMap<>();

  static Glyph get(String ch, String font) {
    String key = ch + "|" + font;
    return cache.computeIfAbsent(key, k -> new Glyph(ch, font));
  }
}

class Glyph {
  final String ch;
  final String font;
  Glyph(String ch, String font) { this.ch = ch; this.font = font; }
}`,
    csharp: `class GlyphFactory
{
    private static readonly Dictionary<string, Glyph> cache = new Dictionary<string, Glyph>();

    public static Glyph Get(string ch, string font)
    {
        string key = ch + "|" + font;
        if (!cache.ContainsKey(key)) cache[key] = new Glyph(ch, font);
        return cache[key];
    }
}

class Glyph
{
    public string Ch { get; }
    public string Font { get; }
    public Glyph(string ch, string font) { Ch = ch; Font = font; }
}`,
  },
  strategy: {
    java: `interface PricingStrategy {
  int price(int hours);
}

class FlatPricing implements PricingStrategy {
  public int price(int hours) { return 50; }
}

class HourlyPricing implements PricingStrategy {
  private final int rate;
  HourlyPricing(int rate) { this.rate = rate; }
  public int price(int hours) { return Math.max(1, hours) * rate; }
}

class TicketCounter {
  private PricingStrategy strategy;
  TicketCounter(PricingStrategy strategy) { this.strategy = strategy; }
  void setStrategy(PricingStrategy strategy) { this.strategy = strategy; }
  int total(int hours) { return strategy.price(hours); }
}`,
    csharp: `interface IPricingStrategy
{
    int Price(int hours);
}

class FlatPricing : IPricingStrategy
{
    public int Price(int hours) => 50;
}

class HourlyPricing : IPricingStrategy
{
    private readonly int rate;
    public HourlyPricing(int rate) { this.rate = rate; }
    public int Price(int hours) => Math.Max(1, hours) * rate;
}

class TicketCounter
{
    private IPricingStrategy strategy;
    public TicketCounter(IPricingStrategy strategy) { this.strategy = strategy; }
    public void SetStrategy(IPricingStrategy strategy) { this.strategy = strategy; }
    public int Total(int hours) => strategy.Price(hours);
}`,
  },
  observer: {
    java: `interface Handler {
  void handle(String payload);
}

class EventBus {
  private final Map<String, List<Handler>> subscribers = new HashMap<>();

  Runnable subscribe(String event, Handler handler) {
    subscribers.computeIfAbsent(event, e -> new ArrayList<>()).add(handler);
    return () -> subscribers.get(event).remove(handler);
  }

  void publish(String event, String payload) {
    for (Handler handler : subscribers.getOrDefault(event, List.of())) {
      handler.handle(payload);
    }
  }
}`,
    csharp: `class EventBus
{
    private readonly Dictionary<string, List<Action<string>>> subscribers =
        new Dictionary<string, List<Action<string>>>();

    public Action Subscribe(string eventName, Action<string> handler)
    {
        if (!subscribers.ContainsKey(eventName)) subscribers[eventName] = new List<Action<string>>();
        subscribers[eventName].Add(handler);
        return () => subscribers[eventName].Remove(handler);
    }

    public void Publish(string eventName, string payload)
    {
        if (!subscribers.ContainsKey(eventName)) return;
        foreach (Action<string> handler in subscribers[eventName].ToArray()) handler(payload);
    }
}`,
  },
  iterator: {
    java: `class PlaylistIterator {
  private final List<String> songs;
  private int index = 0;

  PlaylistIterator(List<String> songs) { this.songs = songs; }

  boolean hasNext() { return index < songs.size(); }

  String next() {
    if (!hasNext()) throw new NoSuchElementException("No more songs");
    return songs.get(index++);
  }
}`,
    csharp: `class PlaylistIterator
{
    private readonly IList<string> songs;
    private int index = 0;

    public PlaylistIterator(IList<string> songs) { this.songs = songs; }

    public bool HasNext() => index < songs.Count;

    public string Next()
    {
        if (!HasNext()) throw new InvalidOperationException("No more songs");
        return songs[index++];
    }
}`,
  },
  command: {
    java: `interface Command {
  void execute();
  void undo();
}

class AddItemCommand implements Command {
  private final List<String> cart;
  private final String item;

  AddItemCommand(List<String> cart, String item) {
    this.cart = cart;
    this.item = item;
  }

  public void execute() { cart.add(item); }
  public void undo() { cart.remove(item); }
}

class CommandInvoker {
  private final Deque<Command> history = new ArrayDeque<>();
  void run(Command command) { command.execute(); history.push(command); }
  void undo() { if (!history.isEmpty()) history.pop().undo(); }
}`,
    csharp: `interface ICommand
{
    void Execute();
    void Undo();
}

class AddItemCommand : ICommand
{
    private readonly List<string> cart;
    private readonly string item;

    public AddItemCommand(List<string> cart, string item)
    {
        this.cart = cart;
        this.item = item;
    }

    public void Execute() { cart.Add(item); }
    public void Undo() { cart.Remove(item); }
}

class CommandInvoker
{
    private readonly Stack<ICommand> history = new Stack<ICommand>();
    public void Run(ICommand command) { command.Execute(); history.Push(command); }
    public void Undo() { if (history.Count > 0) history.Pop().Undo(); }
}`,
  },
  state: {
    java: `interface State {
  void insertMoney(VendingMachine machine);
  String selectItem(VendingMachine machine);
}

class IdleState implements State {
  public void insertMoney(VendingMachine machine) { machine.setState(new PaidState()); }
  public String selectItem(VendingMachine machine) { throw new IllegalStateException("Insert money first"); }
}

class PaidState implements State {
  public void insertMoney(VendingMachine machine) { throw new IllegalStateException("Already paid"); }
  public String selectItem(VendingMachine machine) {
    machine.setState(new IdleState());
    return "dispensed";
  }
}

class VendingMachine {
  private State state = new IdleState();
  void setState(State state) { this.state = state; }
  void insertMoney() { state.insertMoney(this); }
  String selectItem() { return state.selectItem(this); }
}`,
    csharp: `interface IVendingState
{
    void InsertMoney(VendingMachine machine);
    string SelectItem(VendingMachine machine);
}

class IdleState : IVendingState
{
    public void InsertMoney(VendingMachine machine) { machine.SetState(new PaidState()); }
    public string SelectItem(VendingMachine machine) { throw new InvalidOperationException("Insert money first"); }
}

class PaidState : IVendingState
{
    public void InsertMoney(VendingMachine machine) { throw new InvalidOperationException("Already paid"); }
    public string SelectItem(VendingMachine machine)
    {
        machine.SetState(new IdleState());
        return "dispensed";
    }
}

class VendingMachine
{
    private IVendingState state = new IdleState();
    public void SetState(IVendingState state) { this.state = state; }
    public void InsertMoney() { state.InsertMoney(this); }
    public string SelectItem() => state.SelectItem(this);
}`,
  },
  "template-method": {
    java: `abstract class ReportGenerator {
  String generate(List<List<String>> data) {
    return header() + "\\n" + format(transform(data));
  }

  String header() { return "Report"; }
  List<List<String>> transform(List<List<String>> data) { return data; }
  abstract String format(List<List<String>> rows);
}

class CsvReport extends ReportGenerator {
  String format(List<List<String>> rows) {
    StringBuilder out = new StringBuilder();
    for (List<String> row : rows) {
      if (out.length() > 0) out.append("\\n");
      out.append(String.join(",", row));
    }
    return out.toString();
  }
}`,
    csharp: `abstract class ReportGenerator
{
    public string Generate(List<List<string>> data)
    {
        return Header() + "\\n" + Format(Transform(data));
    }

    protected virtual string Header() => "Report";
    protected virtual List<List<string>> Transform(List<List<string>> data) => data;
    protected abstract string Format(List<List<string>> rows);
}

class CsvReport : ReportGenerator
{
    protected override string Format(List<List<string>> rows)
    {
        var lines = new List<string>();
        foreach (List<string> row in rows) lines.Add(string.Join(",", row));
        return string.Join("\\n", lines);
    }
}`,
  },
  "chain-of-responsibility": {
    java: `abstract class Handler {
  private final Handler next;
  Handler(Handler next) { this.next = next; }

  String handle(String level, String message) {
    if (next != null) return next.handle(level, message);
    return "unhandled";
  }
}

class InfoHandler extends Handler {
  InfoHandler(Handler next) { super(next); }
  String handle(String level, String message) {
    if (level.equals("info")) return "INFO: " + message;
    return super.handle(level, message);
  }
}

class ErrorHandler extends Handler {
  ErrorHandler(Handler next) { super(next); }
  String handle(String level, String message) {
    if (level.equals("error")) return "ERROR: " + message;
    return super.handle(level, message);
  }
}`,
    csharp: `abstract class Handler
{
    private readonly Handler next;
    protected Handler(Handler next) { this.next = next; }

    public virtual string Handle(string level, string message)
    {
        if (next != null) return next.Handle(level, message);
        return "unhandled";
    }
}

class InfoHandler : Handler
{
    public InfoHandler(Handler next) : base(next) {}
    public override string Handle(string level, string message)
    {
        if (level == "info") return "INFO: " + message;
        return base.Handle(level, message);
    }
}

class ErrorHandler : Handler
{
    public ErrorHandler(Handler next) : base(next) {}
    public override string Handle(string level, string message)
    {
        if (level == "error") return "ERROR: " + message;
        return base.Handle(level, message);
    }
}`,
  },
  mediator: {
    java: `class ChatRoom {
  private final Set<User> users = new HashSet<>();

  void join(User user) { users.add(user); user.room = this; }

  void broadcast(User sender, String message) {
    for (User user : users) {
      if (user != sender) user.receive(sender.name, message);
    }
  }
}

class User {
  final String name;
  final List<String> inbox = new ArrayList<>();
  ChatRoom room;

  User(String name) { this.name = name; }
  void send(String message) { room.broadcast(this, message); }
  void receive(String from, String message) { inbox.add(from + ": " + message); }
}`,
    csharp: `class ChatRoom
{
    private readonly HashSet<User> users = new HashSet<User>();

    public void Join(User user) { users.Add(user); user.Room = this; }

    public void Broadcast(User sender, string message)
    {
        foreach (User user in users)
        {
            if (user != sender) user.Receive(sender.Name, message);
        }
    }
}

class User
{
    public string Name { get; }
    public List<string> Inbox { get; } = new List<string>();
    public ChatRoom Room { get; set; }

    public User(string name) { Name = name; }
    public void Send(string message) { Room.Broadcast(this, message); }
    public void Receive(string from, string message) { Inbox.Add(from + ": " + message); }
}`,
  },
  memento: {
    java: `class Editor {
  private String text = "";

  void type(String value) { text += value; }
  Memento save() { return new Memento(text); }
  void restore(Memento memento) { text = memento.text(); }

  record Memento(String text) {}
}

class History {
  private final Deque<Editor.Memento> stack = new ArrayDeque<>();
  void push(Editor.Memento memento) { stack.push(memento); }
  Editor.Memento pop() { return stack.pop(); }
}`,
    csharp: `class Editor
{
    public string Text { get; private set; } = "";

    public void Type(string value) { Text += value; }
    public Memento Save() => new Memento(Text);
    public void Restore(Memento memento) { Text = memento.Text; }

    public class Memento
    {
        public string Text { get; }
        public Memento(string text) { Text = text; }
    }
}

class History
{
    private readonly Stack<Editor.Memento> stack = new Stack<Editor.Memento>();
    public void Push(Editor.Memento memento) { stack.Push(memento); }
    public Editor.Memento Pop() => stack.Pop();
}`,
  },
  visitor: {
    java: `interface Visitor {
  double visitCircle(Circle circle);
  double visitSquare(Square square);
}

class Circle {
  final double radius;
  Circle(double radius) { this.radius = radius; }
  double accept(Visitor visitor) { return visitor.visitCircle(this); }
}

class Square {
  final double side;
  Square(double side) { this.side = side; }
  double accept(Visitor visitor) { return visitor.visitSquare(this); }
}

class AreaVisitor implements Visitor {
  public double visitCircle(Circle c) { return Math.PI * c.radius * c.radius; }
  public double visitSquare(Square s) { return s.side * s.side; }
}`,
    csharp: `interface IVisitor
{
    double VisitCircle(Circle circle);
    double VisitSquare(Square square);
}

class Circle
{
    public double Radius { get; }
    public Circle(double radius) { Radius = radius; }
    public double Accept(IVisitor visitor) => visitor.VisitCircle(this);
}

class Square
{
    public double Side { get; }
    public Square(double side) { Side = side; }
    public double Accept(IVisitor visitor) => visitor.VisitSquare(this);
}

class AreaVisitor : IVisitor
{
    public double VisitCircle(Circle c) => Math.PI * c.Radius * c.Radius;
    public double VisitSquare(Square s) => s.Side * s.Side;
}`,
  },
};

export const patternCodeVariants: Record<string, PatternCodeVariants> = {};

for (const [id, variants] of Object.entries(basePatternCodeVariants)) {
  const python = pythonPatternCode[id];
  if (!python) {
    throw new Error("Missing Python code for pattern: " + id);
  }
  patternCodeVariants[id] = { ...variants, python };
}

for (const id of Object.keys(pythonPatternCode)) {
  if (!basePatternCodeVariants[id]) {
    throw new Error("Python code has no matching pattern: " + id);
  }
}
