import type { CodeVariant } from "../../../types";

const NOTE =
  "Python uses snake_case methods and properties. Keep classes at module scope: the test harness is appended to the same file.";

export const pythonLldA: Record<string, CodeVariant> = {
  "tic-tac-toe": {
    file: "solution.py",
    note: NOTE,
    starterCode: `from enum import Enum


class Symbol(str, Enum):
    X = "X"
    O = "O"
    EMPTY = "_"


class GameStatus(str, Enum):
    IN_PROGRESS = "IN_PROGRESS"
    WINNER_X = "WINNER_X"
    WINNER_O = "WINNER_O"
    DRAW = "DRAW"


class InvalidMoveError(Exception):
    pass


class Player:
    def __init__(self, name, symbol):
        if symbol not in (Symbol.X, Symbol.O):
            raise ValueError("Player must have X or O symbol")
        self._name = name
        self._symbol = symbol

    @property
    def name(self):
        return self._name

    @property
    def symbol(self):
        return self._symbol


class Cell:
    def __init__(self):
        self._symbol = Symbol.EMPTY

    def get_symbol(self):
        return self._symbol

    def set_symbol(self, symbol):
        self._symbol = symbol

    def is_empty(self):
        return self._symbol == Symbol.EMPTY


class Board:
    def __init__(self, size):
        if not isinstance(size, int) or isinstance(size, bool) or size < 1:
            raise ValueError("Board size must be a positive integer")
        self._size = size
        self._grid = [[Cell() for _ in range(size)] for _ in range(size)]

    def place_symbol(self, row, col, symbol):
        # TODO: validate position, reject occupied cell, then place the symbol.
        pass

    def is_cell_empty(self, row, col):
        # TODO: validate position and report whether the cell is empty.
        return False

    def is_full(self):
        # TODO: return True when no cell is empty.
        return False

    def get_cell(self, row, col):
        self._validate_position(row, col)
        return self._grid[row][col]

    @property
    def size(self):
        return self._size

    def _validate_position(self, row, col):
        if row < 0 or row >= self._size or col < 0 or col >= self._size:
            raise InvalidMoveError(
                f"Position ({row}, {col}) is out of bounds"
            )


class Game:
    def __init__(self, player1, player2, board_size=3):
        if player1.symbol == player2.symbol:
            raise ValueError("Players must use different symbols")
        self._board = Board(board_size)
        self._players = [player1, player2]
        self._current_index = 0
        self._status = GameStatus.IN_PROGRESS

    def make_move(self, row, col):
        # TODO:
        # 1. Reject if the game is already over.
        # 2. Reject if the target cell is occupied.
        # 3. Place the current player's symbol.
        # 4. Check win; set WINNER status and stop.
        # 5. Check draw; set DRAW and stop.
        # 6. Otherwise switch to the other player.
        pass

    def _check_win(self, row, col, symbol):
        # TODO: check the move's row, column and relevant diagonals.
        return False

    def get_board(self):
        return self._board

    def get_current_player(self):
        return self._players[self._current_index]

    def get_status(self):
        return self._status

    def get_winner(self):
        # TODO: map winning status to the matching player, or return None.
        return None`,
    testCode: `@test("initial game state and turn order")
def _():
    alice = Player("Alice", Symbol.X)
    bob = Player("Bob", Symbol.O)
    game = Game(alice, bob, 3)
    assert_equal(game.get_status(), GameStatus.IN_PROGRESS)
    assert_equal(game.get_current_player().name, "Alice")
    assert_equal(game.get_winner(), None)
    game.make_move(0, 0)
    assert_equal(game.get_current_player().name, "Bob")


@test("board placement, emptiness, and bounds")
def _():
    board = Board(3)
    assert_true(board.is_cell_empty(0, 0))
    board.place_symbol(0, 0, Symbol.X)
    assert_equal(board.get_cell(0, 0).get_symbol(), Symbol.X)
    assert_equal(board.is_cell_empty(0, 0), False)
    assert_throws(lambda: board.place_symbol(0, 0, Symbol.O), InvalidMoveError)
    assert_throws(lambda: board.place_symbol(3, 0, Symbol.O), InvalidMoveError)
    assert_throws(lambda: board.is_cell_empty(-1, 0), InvalidMoveError)


@test("board reports full only when every cell is occupied")
def _():
    board = Board(2)
    board.place_symbol(0, 0, Symbol.X)
    board.place_symbol(0, 1, Symbol.O)
    board.place_symbol(1, 0, Symbol.O)
    assert_equal(board.is_full(), False)
    board.place_symbol(1, 1, Symbol.X)
    assert_equal(board.is_full(), True)


@test("Alice wins on the top row and game stops")
def _():
    alice = Player("Alice", Symbol.X)
    bob = Player("Bob", Symbol.O)
    game = Game(alice, bob, 3)
    game.make_move(0, 0)
    game.make_move(1, 0)
    game.make_move(0, 1)
    game.make_move(1, 1)
    game.make_move(0, 2)
    assert_equal(game.get_status(), GameStatus.WINNER_X)
    assert_equal(game.get_winner().name, "Alice")
    assert_throws(lambda: game.make_move(2, 2), InvalidMoveError)


@test("Bob wins on a column")
def _():
    alice = Player("Alice", Symbol.X)
    bob = Player("Bob", Symbol.O)
    game = Game(alice, bob, 3)
    game.make_move(0, 0)
    game.make_move(0, 1)
    game.make_move(1, 0)
    game.make_move(1, 1)
    game.make_move(2, 2)
    game.make_move(2, 1)
    assert_equal(game.get_status(), GameStatus.WINNER_O)
    assert_equal(game.get_winner().name, "Bob")


@test("diagonal win is detected")
def _():
    alice = Player("Alice", Symbol.X)
    bob = Player("Bob", Symbol.O)
    game = Game(alice, bob, 3)
    game.make_move(0, 2)
    game.make_move(0, 0)
    game.make_move(1, 1)
    game.make_move(0, 1)
    game.make_move(2, 0)
    assert_equal(game.get_status(), GameStatus.WINNER_X)
    assert_equal(game.get_winner().name, "Alice")


@test("full board without a line is a draw")
def _():
    alice = Player("Alice", Symbol.X)
    bob = Player("Bob", Symbol.O)
    game = Game(alice, bob, 3)
    moves = [
        (0, 0), (0, 1), (0, 2),
        (1, 1), (1, 0), (1, 2),
        (2, 1), (2, 0), (2, 2),
    ]
    for row, col in moves:
        game.make_move(row, col)
    assert_equal(game.get_status(), GameStatus.DRAW)
    assert_equal(game.get_winner(), None)
    assert_throws(lambda: game.make_move(2, 2), InvalidMoveError)


@test("occupied cell and out-of-bounds moves are rejected")
def _():
    alice = Player("Alice", Symbol.X)
    bob = Player("Bob", Symbol.O)
    game = Game(alice, bob, 3)
    game.make_move(0, 0)
    assert_throws(lambda: game.make_move(0, 0), InvalidMoveError)
    assert_throws(lambda: game.make_move(3, 3), InvalidMoveError)
    assert_equal(game.get_current_player().name, "Bob")
    assert_equal(game.get_status(), GameStatus.IN_PROGRESS)`,
    solutionCode: `from enum import Enum


class Symbol(str, Enum):
    X = "X"
    O = "O"
    EMPTY = "_"


class GameStatus(str, Enum):
    IN_PROGRESS = "IN_PROGRESS"
    WINNER_X = "WINNER_X"
    WINNER_O = "WINNER_O"
    DRAW = "DRAW"


class InvalidMoveError(Exception):
    pass


class Player:
    def __init__(self, name, symbol):
        if symbol not in (Symbol.X, Symbol.O):
            raise ValueError("Player must have X or O symbol")
        self._name = name
        self._symbol = symbol

    @property
    def name(self):
        return self._name

    @property
    def symbol(self):
        return self._symbol


class Cell:
    def __init__(self):
        self._symbol = Symbol.EMPTY

    def get_symbol(self):
        return self._symbol

    def set_symbol(self, symbol):
        self._symbol = symbol

    def is_empty(self):
        return self._symbol == Symbol.EMPTY


class Board:
    def __init__(self, size):
        if not isinstance(size, int) or isinstance(size, bool) or size < 1:
            raise ValueError("Board size must be a positive integer")
        self._size = size
        self._grid = [[Cell() for _ in range(size)] for _ in range(size)]

    def place_symbol(self, row, col, symbol):
        self._validate_position(row, col)
        cell = self._grid[row][col]
        if not cell.is_empty():
            raise InvalidMoveError(
                f"Cell ({row}, {col}) is already occupied"
            )
        cell.set_symbol(symbol)

    def is_cell_empty(self, row, col):
        self._validate_position(row, col)
        return self._grid[row][col].is_empty()

    def is_full(self):
        for row in range(self._size):
            for col in range(self._size):
                if self._grid[row][col].is_empty():
                    return False
        return True

    def get_cell(self, row, col):
        self._validate_position(row, col)
        return self._grid[row][col]

    @property
    def size(self):
        return self._size

    def _validate_position(self, row, col):
        if row < 0 or row >= self._size or col < 0 or col >= self._size:
            raise InvalidMoveError(
                f"Position ({row}, {col}) is out of bounds"
            )


class Game:
    def __init__(self, player1, player2, board_size=3):
        if player1.symbol == player2.symbol:
            raise ValueError("Players must use different symbols")
        self._board = Board(board_size)
        self._players = [player1, player2]
        self._current_index = 0
        self._status = GameStatus.IN_PROGRESS

    def make_move(self, row, col):
        if self._status != GameStatus.IN_PROGRESS:
            raise InvalidMoveError("Game is already over")
        if not self._board.is_cell_empty(row, col):
            raise InvalidMoveError(
                f"Cell ({row}, {col}) is already occupied"
            )
        player = self.get_current_player()
        self._board.place_symbol(row, col, player.symbol)

        if self._check_win(row, col, player.symbol):
            self._status = (
                GameStatus.WINNER_X
                if player.symbol == Symbol.X
                else GameStatus.WINNER_O
            )
            return
        if self._board.is_full():
            self._status = GameStatus.DRAW
            return
        self._current_index = 1 - self._current_index

    def _check_win(self, row, col, symbol):
        size = self._board.size
        row_count = 0
        col_count = 0
        diag_count = 0
        anti_diag_count = 0

        for i in range(size):
            if self._board.get_cell(row, i).get_symbol() == symbol:
                row_count += 1
            if self._board.get_cell(i, col).get_symbol() == symbol:
                col_count += 1
            if self._board.get_cell(i, i).get_symbol() == symbol:
                diag_count += 1
            if self._board.get_cell(i, size - 1 - i).get_symbol() == symbol:
                anti_diag_count += 1

        if row_count == size or col_count == size:
            return True
        if row == col and diag_count == size:
            return True
        if row + col == size - 1 and anti_diag_count == size:
            return True
        return False

    def get_board(self):
        return self._board

    def get_current_player(self):
        return self._players[self._current_index]

    def get_status(self):
        return self._status

    def get_winner(self):
        if self._status == GameStatus.WINNER_X:
            return next((p for p in self._players if p.symbol == Symbol.X), None)
        if self._status == GameStatus.WINNER_O:
            return next((p for p in self._players if p.symbol == Symbol.O), None)
        return None`,
  },

  "lru-cache": {
    file: "solution.py",
    note: NOTE,
    starterCode: `from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        if not isinstance(capacity, int) or isinstance(capacity, bool) or capacity <= 0:
            raise ValueError("Capacity must be a positive integer")
        self._capacity = capacity
        # TODO: initialize storage

    def get(self, key):
        # TODO: return value and refresh recency, or -1 if missing.
        return -1

    def put(self, key, value):
        # TODO: insert/update, refresh recency, evict LRU when needed.
        pass`,
    testCode: `@test("invalid capacity is rejected")
def _():
    assert_throws(lambda: LRUCache(0))
    assert_throws(lambda: LRUCache(-2))
    assert_throws(lambda: LRUCache(1.5))


@test("missing keys return -1")
def _():
    cache = LRUCache(2)
    assert_equal(cache.get("nope"), -1)


@test("evicts the least recently used entry")
def _():
    cache = LRUCache(2)
    cache.put(1, 1)
    cache.put(2, 2)
    assert_equal(cache.get(1), 1)
    cache.put(3, 3)
    assert_equal(cache.get(2), -1)
    assert_equal(cache.get(1), 1)
    assert_equal(cache.get(3), 3)


@test("updating an existing key refreshes recency")
def _():
    cache = LRUCache(2)
    cache.put(1, 1)
    cache.put(2, 2)
    cache.put(1, 10)
    cache.put(3, 3)
    assert_equal(cache.get(2), -1)
    assert_equal(cache.get(1), 10)
    assert_equal(cache.get(3), 3)


@test("capacity one keeps only the latest key")
def _():
    cache = LRUCache(1)
    cache.put("a", 1)
    assert_equal(cache.get("a"), 1)
    cache.put("b", 2)
    assert_equal(cache.get("a"), -1)
    assert_equal(cache.get("b"), 2)


@test("stays within capacity across many operations")
def _():
    cache = LRUCache(3)
    cache.put(1, 1)
    cache.put(2, 2)
    cache.put(3, 3)
    cache.get(2)
    cache.put(4, 4)
    assert_equal(cache.get(1), -1)
    assert_equal(cache.get(2), 2)
    assert_equal(cache.get(3), 3)
    assert_equal(cache.get(4), 4)`,
    solutionCode: `from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        if not isinstance(capacity, int) or isinstance(capacity, bool) or capacity <= 0:
            raise ValueError("Capacity must be a positive integer")
        self._capacity = capacity
        self._store = OrderedDict()

    def get(self, key):
        if key not in self._store:
            return -1
        self._store.move_to_end(key)
        return self._store[key]

    def put(self, key, value):
        if key in self._store:
            self._store.move_to_end(key)
        elif len(self._store) >= self._capacity:
            self._store.popitem(last=False)
        self._store[key] = value`,
  },

  "rate-limiter": {
    file: "solution.py",
    note: NOTE,
    starterCode: `import math
import time


class SlidingWindowRateLimiter:
    def __init__(self, limit, window_ms):
        if not isinstance(limit, int) or isinstance(limit, bool) or limit <= 0:
            raise ValueError("limit must be a positive integer")
        if not isinstance(window_ms, (int, float)) or not math.isfinite(window_ms) or window_ms <= 0:
            raise ValueError("windowMs must be a positive number")
        self._limit = limit
        self._window_ms = window_ms
        self._requests_by_key = {}

    def allow(self, key, now=None):
        if now is None:
            now = time.time() * 1000
        # TODO: expire old timestamps, accept if under limit, record accepted request.
        return False`,
    testCode: `@test("constructor validates configuration")
def _():
    assert_throws(lambda: SlidingWindowRateLimiter(0, 1000))
    assert_throws(lambda: SlidingWindowRateLimiter(-1, 1000))
    assert_throws(lambda: SlidingWindowRateLimiter(1.5, 1000))
    assert_throws(lambda: SlidingWindowRateLimiter(2, 0))
    assert_throws(lambda: SlidingWindowRateLimiter(2, -5))


@test("allows up to the limit then rejects")
def _():
    limiter = SlidingWindowRateLimiter(2, 1000)
    assert_equal(limiter.allow("a", 0), True)
    assert_equal(limiter.allow("a", 100), True)
    assert_equal(limiter.allow("a", 200), False)


@test("window slides and frees expired capacity exactly")
def _():
    limiter = SlidingWindowRateLimiter(2, 1000)
    assert_equal(limiter.allow("a", 0), True)
    assert_equal(limiter.allow("a", 100), True)
    assert_equal(limiter.allow("a", 200), False)
    assert_equal(limiter.allow("a", 1000), True)
    assert_equal(limiter.allow("a", 1000), False)
    assert_equal(limiter.allow("a", 1099), False)
    assert_equal(limiter.allow("a", 1100), True)


@test("rejected requests are not recorded")
def _():
    limiter = SlidingWindowRateLimiter(1, 100)
    assert_equal(limiter.allow("a", 0), True)
    assert_equal(limiter.allow("a", 50), False)
    assert_equal(limiter.allow("a", 100), True)


@test("keys have independent quotas")
def _():
    limiter = SlidingWindowRateLimiter(1, 100)
    assert_equal(limiter.allow("a", 0), True)
    assert_equal(limiter.allow("b", 0), True)
    assert_equal(limiter.allow("a", 50), False)
    assert_equal(limiter.allow("b", 50), False)
    assert_equal(limiter.allow("a", 100), True)
    assert_equal(limiter.allow("b", 100), True)


@test("default timestamp and repeated burst")
def _():
    limiter = SlidingWindowRateLimiter(2, 1000)
    assert_equal(limiter.allow("u"), True)
    assert_equal(limiter.allow("u"), True)
    assert_equal(limiter.allow("u"), False)`,
    solutionCode: `import math
import time


class SlidingWindowRateLimiter:
    def __init__(self, limit, window_ms):
        if not isinstance(limit, int) or isinstance(limit, bool) or limit <= 0:
            raise ValueError("limit must be a positive integer")
        if not isinstance(window_ms, (int, float)) or not math.isfinite(window_ms) or window_ms <= 0:
            raise ValueError("windowMs must be a positive number")
        self._limit = limit
        self._window_ms = window_ms
        self._requests_by_key = {}

    def allow(self, key, now=None):
        if now is None:
            now = time.time() * 1000
        timestamps = self._requests_by_key.get(key, [])
        cutoff = now - self._window_ms
        active = [timestamp for timestamp in timestamps if timestamp > cutoff]
        if len(active) >= self._limit:
            self._requests_by_key[key] = active
            return False
        active.append(now)
        self._requests_by_key[key] = active
        return True`,
  },

  "parking-lot": {
    file: "solution.py",
    note: NOTE,
    starterCode: `import math


class Vehicle:
    def __init__(self, plate, vehicle_type):
        if not plate:
            raise ValueError("Plate is required")
        if vehicle_type not in ("CAR", "BIKE"):
            raise ValueError(f"Unsupported vehicle type: {vehicle_type}")
        self._plate = plate
        self._type = vehicle_type

    @property
    def plate(self):
        return self._plate

    @property
    def type(self):
        return self._type


class ParkingSpot:
    def __init__(self, spot_id, spot_type):
        if spot_type not in ("CAR", "BIKE"):
            raise ValueError(f"Unsupported spot type: {spot_type}")
        self._id = spot_id
        self._type = spot_type
        self._vehicle = None

    @property
    def id(self):
        return self._id

    @property
    def type(self):
        return self._type

    @property
    def vehicle(self):
        return self._vehicle

    def is_free(self):
        return self._vehicle is None

    def occupy(self, vehicle):
        # TODO: reject occupied spots, reject wrong vehicle type, then assign vehicle.
        pass

    def release(self):
        # TODO: reject if already free, then clear the vehicle.
        pass


class HourlyPricing:
    def __init__(self, rate, minimum_hours=1):
        if not (rate > 0):
            raise ValueError("Rate must be positive")
        if not (minimum_hours > 0):
            raise ValueError("Minimum hours must be positive")
        self.rate = rate
        self.minimum_hours = minimum_hours

    def price(self, hours):
        # TODO: reject negative hours; bill max(minimumHours, ceil(hours)) * rate.
        return 0


class Ticket:
    def __init__(self, vehicle, spot, entry_time):
        self.vehicle = vehicle
        self.spot = spot
        self.entry_time = entry_time


class UnparkResult:
    def __init__(self, ticket, fee):
        self.ticket = ticket
        self.fee = fee


class ParkingLot:
    def __init__(self, spots, pricing):
        self._spots = spots
        self._pricing = pricing
        self._active = {}

    def park(self, vehicle, entry_time=0):
        # TODO: reject duplicate active plate, find compatible free spot,
        # occupy it, create a ticket, store it, and return the ticket.
        pass

    def unpark(self, plate, exit_time=0):
        # TODO: validate active ticket and time, compute fee, release spot,
        # remove active ticket, return UnparkResult(ticket, fee).
        pass

    def free_spots(self, vehicle_type=None):
        # TODO: count free spots, optionally filtered by type.
        return 0

    def get_active_ticket(self, plate):
        return self._active.get(plate)`,
    testCode: `def make_lot():
    spots = [
        ParkingSpot("C1", "CAR"),
        ParkingSpot("C2", "CAR"),
        ParkingSpot("B1", "BIKE"),
    ]
    return ParkingLot(spots, HourlyPricing(20, 1))


@test("spot guards occupancy and vehicle type")
def _():
    spot = ParkingSpot("C1", "CAR")
    car = Vehicle("KA-01", "CAR")
    bike = Vehicle("KA-02", "BIKE")
    assert_true(spot.is_free())
    assert_throws(lambda: spot.occupy(bike))
    spot.occupy(car)
    assert_equal(spot.is_free(), False)
    assert_equal(spot.vehicle.plate, "KA-01")
    assert_throws(lambda: spot.occupy(Vehicle("KA-03", "CAR")))
    spot.release()
    assert_true(spot.is_free())
    assert_throws(lambda: spot.release())


@test("pricing applies minimum hours and rounds partial hours up")
def _():
    pricing = HourlyPricing(20, 1)
    assert_equal(pricing.price(0), 20)
    assert_equal(pricing.price(0.2), 20)
    assert_equal(pricing.price(2), 40)
    assert_equal(pricing.price(2.1), 60)
    assert_throws(lambda: pricing.price(-1))


@test("parking assigns first compatible spot and issues a ticket")
def _():
    lot = make_lot()
    car = Vehicle("KA-01", "CAR")
    ticket = lot.park(car, 5)
    assert_equal(ticket.vehicle.plate, "KA-01")
    assert_equal(ticket.spot.id, "C1")
    assert_equal(ticket.entry_time, 5)
    assert_equal(lot.get_active_ticket("KA-01").spot.id, "C1")
    assert_equal(lot.free_spots(), 2)
    assert_equal(lot.free_spots("CAR"), 1)
    assert_equal(lot.free_spots("BIKE"), 1)


@test("duplicate plate is rejected while vehicle is parked")
def _():
    lot = make_lot()
    lot.park(Vehicle("KA-01", "CAR"), 0)
    assert_throws(lambda: lot.park(Vehicle("KA-01", "BIKE"), 1))
    assert_equal(lot.free_spots(), 2)


@test("vehicle types only use matching spots")
def _():
    lot = ParkingLot(
        [ParkingSpot("B1", "BIKE")],
        HourlyPricing(10, 1),
    )
    assert_throws(lambda: lot.park(Vehicle("KA-01", "CAR"), 0))
    ticket = lot.park(Vehicle("KA-02", "BIKE"), 0)
    assert_equal(ticket.spot.id, "B1")


@test("unpark computes fee, frees spot, and closes ticket")
def _():
    lot = make_lot()
    lot.park(Vehicle("KA-01", "CAR"), 0)
    result = lot.unpark("KA-01", 2)
    assert_equal(result.ticket.vehicle.plate, "KA-01")
    assert_equal(result.fee, 40)
    assert_equal(lot.free_spots("CAR"), 2)
    assert_equal(lot.get_active_ticket("KA-01"), None)
    assert_throws(lambda: lot.unpark("KA-01", 3))


@test("invalid exit time leaves state unchanged")
def _():
    lot = make_lot()
    lot.park(Vehicle("KA-01", "CAR"), 10)
    assert_throws(lambda: lot.unpark("KA-01", 9))
    assert_true(lot.get_active_ticket("KA-01") is not None)
    assert_equal(lot.free_spots("CAR"), 1)


@test("full lot rejects new vehicle until a spot is released")
def _():
    lot = ParkingLot(
        [ParkingSpot("C1", "CAR")],
        HourlyPricing(10, 1),
    )
    first = Vehicle("KA-01", "CAR")
    second = Vehicle("KA-02", "CAR")
    lot.park(first, 0)
    assert_throws(lambda: lot.park(second, 0))
    lot.unpark("KA-01", 1)
    ticket = lot.park(second, 2)
    assert_equal(ticket.spot.id, "C1")`,
    solutionCode: `import math


class Vehicle:
    def __init__(self, plate, vehicle_type):
        if not plate:
            raise ValueError("Plate is required")
        if vehicle_type not in ("CAR", "BIKE"):
            raise ValueError(f"Unsupported vehicle type: {vehicle_type}")
        self._plate = plate
        self._type = vehicle_type

    @property
    def plate(self):
        return self._plate

    @property
    def type(self):
        return self._type


class ParkingSpot:
    def __init__(self, spot_id, spot_type):
        if spot_type not in ("CAR", "BIKE"):
            raise ValueError(f"Unsupported spot type: {spot_type}")
        self._id = spot_id
        self._type = spot_type
        self._vehicle = None

    @property
    def id(self):
        return self._id

    @property
    def type(self):
        return self._type

    @property
    def vehicle(self):
        return self._vehicle

    def is_free(self):
        return self._vehicle is None

    def occupy(self, vehicle):
        if not self.is_free():
            raise ValueError(f"Spot {self._id} is already occupied")
        if vehicle is None or vehicle.type != self._type:
            raise ValueError(f"Vehicle type not allowed for spot {self._id}")
        self._vehicle = vehicle

    def release(self):
        if self.is_free():
            raise ValueError(f"Spot {self._id} is already free")
        self._vehicle = None


class HourlyPricing:
    def __init__(self, rate, minimum_hours=1):
        if not (rate > 0):
            raise ValueError("Rate must be positive")
        if not (minimum_hours > 0):
            raise ValueError("Minimum hours must be positive")
        self.rate = rate
        self.minimum_hours = minimum_hours

    def price(self, hours):
        if not math.isfinite(hours) or hours < 0:
            raise ValueError("Hours must be a non-negative number")
        billable_hours = max(self.minimum_hours, math.ceil(hours))
        return billable_hours * self.rate


class Ticket:
    def __init__(self, vehicle, spot, entry_time):
        self.vehicle = vehicle
        self.spot = spot
        self.entry_time = entry_time


class UnparkResult:
    def __init__(self, ticket, fee):
        self.ticket = ticket
        self.fee = fee


class ParkingLot:
    def __init__(self, spots, pricing):
        self._spots = spots
        self._pricing = pricing
        self._active = {}

    def park(self, vehicle, entry_time=0):
        if vehicle.plate in self._active:
            raise ValueError(f"Vehicle {vehicle.plate} is already parked")
        spot = next(
            (
                candidate
                for candidate in self._spots
                if candidate.is_free() and candidate.type == vehicle.type
            ),
            None,
        )
        if spot is None:
            raise ValueError(f"No available spot for {vehicle.type}")
        spot.occupy(vehicle)
        ticket = Ticket(vehicle, spot, entry_time)
        self._active[vehicle.plate] = ticket
        return ticket

    def unpark(self, plate, exit_time=0):
        ticket = self._active.get(plate)
        if ticket is None:
            raise ValueError(f"No active ticket for plate {plate}")
        if exit_time < ticket.entry_time:
            raise ValueError("Exit time cannot be before entry time")
        fee = self._pricing.price(exit_time - ticket.entry_time)
        ticket.spot.release()
        del self._active[plate]
        return UnparkResult(ticket, fee)

    def free_spots(self, vehicle_type=None):
        return sum(
            1
            for spot in self._spots
            if spot.is_free() and (vehicle_type is None or spot.type == vehicle_type)
        )

    def get_active_ticket(self, plate):
        return self._active.get(plate)`,
  },
};
