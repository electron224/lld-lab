import type { ProblemSource } from "../../types";

export const parkingLot: ProblemSource = {
  id: "parking-lot",
  title: "Design Parking Lot",
  kind: "LLD Problem",
  category: "Management Systems",
  difficulty: "Intermediate",
  priority: "High",
  minutes: 35,
  summary: "Assign typed spots, issue tickets, calculate fees, and keep occupancy invariants.",
  description:
    "Design a single-level parking lot that supports cars and bikes, issues a ticket on entry, and computes a fee on exit using a pluggable pricing object. Spots, vehicles, tickets, and pricing are separate collaborators.",
  requirements: [
    "`Vehicle(plate, type)` accepts types `CAR` and `BIKE`.",
    "`ParkingSpot(id, type)` guards occupancy: `occupy(vehicle)` rejects occupied spots and type mismatches; `release()` rejects already-free spots.",
    "`HourlyPricing(rate, minimumHours = 1)` bills `max(minimumHours, ceil(hours)) * rate`; negative hours throw.",
    "`ParkingLot(spots, pricing)` parks a vehicle in the first free compatible spot, stores one active ticket per plate, and rejects duplicate plates or no available spot.",
    "`unpark(plate, exitTime)` computes the fee, frees the spot, removes the active ticket, and returns `{ ticket, fee }`.",
    "Invalid exit time or unknown plate throws without changing state.",
    "`freeSpots(type?)` returns the count of free spots, optionally filtered by vehicle type.",
  ],
  examples: [
    { input: "park CAR at 0, unpark at 2 with rate 20", output: "fee 40", note: "2 hours billed at 20." },
    { input: "park CAR at 0, unpark at 0.2 with min 1 hour", output: "fee 20", note: "Minimum one hour applies." },
    { input: "second car on a full car lot", output: "throws error" },
  ],
  hints: [
    "Find the first spot where `isFree()` is true and `spot.type === vehicle.type`.",
    "Store active tickets in a Map keyed by plate for O(1) lookup.",
    "Compute and validate the fee before releasing the spot or deleting the ticket.",
    "Use `Math.ceil(hours)` for partial hours and enforce the minimum billing duration.",
  ],
  concepts: ["Composition", "Encapsulation", "Strategy", "Invariants"],
  relatedLesson: "association-aggregation-composition",
  starterCode: `class Vehicle {
  constructor(plate, type) {
    if (!plate) throw new Error("Plate is required");
    if (type !== "CAR" && type !== "BIKE") {
      throw new Error("Unsupported vehicle type: " + type);
    }
    this._plate = plate;
    this._type = type;
  }
  get plate() { return this._plate; }
  get type() { return this._type; }
}

class ParkingSpot {
  constructor(id, type) {
    if (type !== "CAR" && type !== "BIKE") {
      throw new Error("Unsupported spot type: " + type);
    }
    this._id = id;
    this._type = type;
    this._vehicle = null;
  }
  get id() { return this._id; }
  get type() { return this._type; }
  get vehicle() { return this._vehicle; }
  isFree() { return this._vehicle === null; }

  occupy(vehicle) {
    // TODO: reject occupied spots, reject wrong vehicle type, then assign vehicle.
  }

  release() {
    // TODO: reject if already free, then clear the vehicle.
  }
}

class HourlyPricing {
  constructor(rate, minimumHours = 1) {
    if (!(rate > 0)) throw new Error("Rate must be positive");
    if (!(minimumHours > 0)) throw new Error("Minimum hours must be positive");
    this.rate = rate;
    this.minimumHours = minimumHours;
  }

  price(hours) {
    // TODO: reject negative hours; bill max(minimumHours, ceil(hours)) * rate.
    return 0;
  }
}

class Ticket {
  constructor(vehicle, spot, entryTime) {
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
  }
}

class ParkingLot {
  constructor(spots, pricing) {
    this._spots = spots;
    this._pricing = pricing;
    this._active = new Map();
  }

  park(vehicle, entryTime = 0) {
    // TODO: reject duplicate active plate, find compatible free spot,
    // occupy it, create a ticket, store it, and return the ticket.
  }

  unpark(plate, exitTime = 0) {
    // TODO: validate active ticket and time, compute fee, release spot,
    // remove active ticket, return { ticket, fee }.
  }

  freeSpots(type) {
    // TODO: count free spots, optionally filtered by type.
    return 0;
  }

  getActiveTicket(plate) {
    return this._active.get(plate) ?? null;
  }
}`,
  testCode: `function makeLot() {
  const spots = [
    new ParkingSpot("C1", "CAR"),
    new ParkingSpot("C2", "CAR"),
    new ParkingSpot("B1", "BIKE"),
  ];
  return new ParkingLot(spots, new HourlyPricing(20, 1));
}

test("spot guards occupancy and vehicle type", () => {
  const spot = new ParkingSpot("C1", "CAR");
  const car = new Vehicle("KA-01", "CAR");
  const bike = new Vehicle("KA-02", "BIKE");
  assertTrue(spot.isFree());
  assertThrows(() => spot.occupy(bike));
  spot.occupy(car);
  assertEqual(spot.isFree(), false);
  assertEqual(spot.vehicle.plate, "KA-01");
  assertThrows(() => spot.occupy(new Vehicle("KA-03", "CAR")));
  spot.release();
  assertTrue(spot.isFree());
  assertThrows(() => spot.release());
});

test("pricing applies minimum hours and rounds partial hours up", () => {
  const pricing = new HourlyPricing(20, 1);
  assertEqual(pricing.price(0), 20);
  assertEqual(pricing.price(0.2), 20);
  assertEqual(pricing.price(2), 40);
  assertEqual(pricing.price(2.1), 60);
  assertThrows(() => pricing.price(-1));
});

test("parking assigns first compatible spot and issues a ticket", () => {
  const lot = makeLot();
  const car = new Vehicle("KA-01", "CAR");
  const ticket = lot.park(car, 5);
  assertEqual(ticket.vehicle.plate, "KA-01");
  assertEqual(ticket.spot.id, "C1");
  assertEqual(ticket.entryTime, 5);
  assertEqual(lot.getActiveTicket("KA-01").spot.id, "C1");
  assertEqual(lot.freeSpots(), 2);
  assertEqual(lot.freeSpots("CAR"), 1);
  assertEqual(lot.freeSpots("BIKE"), 1);
});

test("duplicate plate is rejected while vehicle is parked", () => {
  const lot = makeLot();
  lot.park(new Vehicle("KA-01", "CAR"), 0);
  assertThrows(() => lot.park(new Vehicle("KA-01", "BIKE"), 1));
  assertEqual(lot.freeSpots(), 2);
});

test("vehicle types only use matching spots", () => {
  const lot = new ParkingLot(
    [new ParkingSpot("B1", "BIKE")],
    new HourlyPricing(10, 1)
  );
  assertThrows(() => lot.park(new Vehicle("KA-01", "CAR"), 0));
  const ticket = lot.park(new Vehicle("KA-02", "BIKE"), 0);
  assertEqual(ticket.spot.id, "B1");
});

test("unpark computes fee, frees spot, and closes ticket", () => {
  const lot = makeLot();
  lot.park(new Vehicle("KA-01", "CAR"), 0);
  const result = lot.unpark("KA-01", 2);
  assertEqual(result.ticket.vehicle.plate, "KA-01");
  assertEqual(result.fee, 40);
  assertEqual(lot.freeSpots("CAR"), 2);
  assertEqual(lot.getActiveTicket("KA-01"), null);
  assertThrows(() => lot.unpark("KA-01", 3));
});

test("invalid exit time leaves state unchanged", () => {
  const lot = makeLot();
  lot.park(new Vehicle("KA-01", "CAR"), 10);
  assertThrows(() => lot.unpark("KA-01", 9));
  assertTrue(lot.getActiveTicket("KA-01") !== null);
  assertEqual(lot.freeSpots("CAR"), 1);
});

test("full lot rejects new vehicle until a spot is released", () => {
  const lot = new ParkingLot(
    [new ParkingSpot("C1", "CAR")],
    new HourlyPricing(10, 1)
  );
  const first = new Vehicle("KA-01", "CAR");
  const second = new Vehicle("KA-02", "CAR");
  lot.park(first, 0);
  assertThrows(() => lot.park(second, 0));
  lot.unpark("KA-01", 1);
  const ticket = lot.park(second, 2);
  assertEqual(ticket.spot.id, "C1");
});`,
  solutionCode: `class Vehicle {
  constructor(plate, type) {
    if (!plate) throw new Error("Plate is required");
    if (type !== "CAR" && type !== "BIKE") {
      throw new Error("Unsupported vehicle type: " + type);
    }
    this._plate = plate;
    this._type = type;
  }
  get plate() { return this._plate; }
  get type() { return this._type; }
}

class ParkingSpot {
  constructor(id, type) {
    if (type !== "CAR" && type !== "BIKE") {
      throw new Error("Unsupported spot type: " + type);
    }
    this._id = id;
    this._type = type;
    this._vehicle = null;
  }
  get id() { return this._id; }
  get type() { return this._type; }
  get vehicle() { return this._vehicle; }
  isFree() { return this._vehicle === null; }

  occupy(vehicle) {
    if (!this.isFree()) {
      throw new Error("Spot " + this._id + " is already occupied");
    }
    if (!vehicle || vehicle.type !== this._type) {
      throw new Error("Vehicle type not allowed for spot " + this._id);
    }
    this._vehicle = vehicle;
  }

  release() {
    if (this.isFree()) {
      throw new Error("Spot " + this._id + " is already free");
    }
    this._vehicle = null;
  }
}

class HourlyPricing {
  constructor(rate, minimumHours = 1) {
    if (!(rate > 0)) throw new Error("Rate must be positive");
    if (!(minimumHours > 0)) throw new Error("Minimum hours must be positive");
    this.rate = rate;
    this.minimumHours = minimumHours;
  }

  price(hours) {
    if (!Number.isFinite(hours) || hours < 0) {
      throw new Error("Hours must be a non-negative number");
    }
    const billableHours = Math.max(this.minimumHours, Math.ceil(hours));
    return billableHours * this.rate;
  }
}

class Ticket {
  constructor(vehicle, spot, entryTime) {
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
  }
}

class ParkingLot {
  constructor(spots, pricing) {
    this._spots = spots;
    this._pricing = pricing;
    this._active = new Map();
  }

  park(vehicle, entryTime = 0) {
    if (this._active.has(vehicle.plate)) {
      throw new Error("Vehicle " + vehicle.plate + " is already parked");
    }
    const spot = this._spots.find(
      (candidate) => candidate.isFree() && candidate.type === vehicle.type
    );
    if (!spot) {
      throw new Error("No available spot for " + vehicle.type);
    }
    spot.occupy(vehicle);
    const ticket = new Ticket(vehicle, spot, entryTime);
    this._active.set(vehicle.plate, ticket);
    return ticket;
  }

  unpark(plate, exitTime = 0) {
    const ticket = this._active.get(plate);
    if (!ticket) {
      throw new Error("No active ticket for plate " + plate);
    }
    if (exitTime < ticket.entryTime) {
      throw new Error("Exit time cannot be before entry time");
    }
    const fee = this._pricing.price(exitTime - ticket.entryTime);
    ticket.spot.release();
    this._active.delete(plate);
    return { ticket, fee };
  }

  freeSpots(type) {
    return this._spots.filter(
      (spot) => spot.isFree() && (type === undefined || spot.type === type)
    ).length;
  }

  getActiveTicket(plate) {
    return this._active.get(plate) ?? null;
  }
}`,
};
