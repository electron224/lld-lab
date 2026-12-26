# Interface Segregation Principle

**Clients should not depend on methods they do not use.** Prefer several small, focused interfaces over one fat interface.

## Violation: fat machine interface

~~~java
interface Machine {
    void print();
    void scan();
    void fax();
}

class SimplePrinter implements Machine {
    public void print() { }
    public void scan() { throw new UnsupportedOperationException(); }
    public void fax() { throw new UnsupportedOperationException(); }
}
~~~

`SimplePrinter` is forced to implement methods it cannot support. Callers that only need printing now depend on scanning and faxing too.

## Fix: small role interfaces

~~~java
interface Printer { void print(); }
interface Scanner { void scan(); }
interface Fax { void fax(); }

class SimplePrinter implements Printer {
    public void print() { }
}

class AllInOne implements Printer, Scanner, Fax {
    public void print() { }
    public void scan() { }
    public void fax() { }
}
~~~

Each client depends only on the capability it needs. The same idea applies when a caller needs only one capability:

~~~js
function printReport(printer) {
  printer.print("report");
}
~~~

The report function only needs the print capability, so do not pass a giant `officeDevice` object when a small `printer` contract would do.

## Warning signs

- Interface methods often throw unsupported-operation exceptions or have placeholder stubs.
- Implementations have empty no-op methods.
- Tests need to stub ten methods to test one.
- A class name is "Service" and it has 20 unrelated public methods.

## Balance

Do not split into one-method interfaces for every method mechanically. Split when different clients genuinely use different subsets, or when implementations cannot reasonably support the whole contract.
