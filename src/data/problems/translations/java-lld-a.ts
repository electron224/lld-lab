import type { CodeVariant } from "../../../types";

const NOTE =
  "Java follows the same contract with idiomatic getters. Keep classes package-private: the test harness is appended to the same file.";

export const javaLldA: Record<string, CodeVariant> = {
  "tic-tac-toe": {
    file: "Main.java",
    note: NOTE,
    starterCode: `enum Symbol { X, O, EMPTY }

enum GameStatus { IN_PROGRESS, WINNER_X, WINNER_O, DRAW }

class InvalidMoveError extends RuntimeException {
  InvalidMoveError(String message) {
    super(message);
  }
}

class Player {
  private final String name;
  private final Symbol symbol;

  Player(String name, Symbol symbol) {
    if (symbol != Symbol.X && symbol != Symbol.O) {
      throw new IllegalArgumentException("Player must have X or O symbol");
    }
    this.name = name;
    this.symbol = symbol;
  }

  String getName() { return name; }
  Symbol getSymbol() { return symbol; }
}

class Cell {
  private Symbol symbol = Symbol.EMPTY;

  Symbol getSymbol() { return symbol; }
  void setSymbol(Symbol symbol) { this.symbol = symbol; }
  boolean isEmpty() { return symbol == Symbol.EMPTY; }
}

class Board {
  private final int size;
  private final Cell[][] grid;

  Board(int size) {
    if (size < 1) throw new IllegalArgumentException("Board size must be a positive integer");
    this.size = size;
    this.grid = new Cell[size][size];
    for (int row = 0; row < size; row++) {
      for (int col = 0; col < size; col++) {
        grid[row][col] = new Cell();
      }
    }
  }

  void placeSymbol(int row, int col, Symbol symbol) {
    // TODO: validate position, reject occupied cell, then place the symbol.
  }

  boolean isCellEmpty(int row, int col) {
    // TODO: validate position and report whether the cell is empty.
    return false;
  }

  boolean isFull() {
    // TODO: return true when no cell is empty.
    return false;
  }

  Cell getCell(int row, int col) {
    validatePosition(row, col);
    return grid[row][col];
  }

  int getSize() { return size; }

  private void validatePosition(int row, int col) {
    if (row < 0 || row >= size || col < 0 || col >= size) {
      throw new InvalidMoveError("Position (" + row + ", " + col + ") is out of bounds");
    }
  }
}

class Game {
  private final Board board;
  private final Player[] players;
  private int currentIndex = 0;
  private GameStatus status = GameStatus.IN_PROGRESS;

  Game(Player player1, Player player2) {
    this(player1, player2, 3);
  }

  Game(Player player1, Player player2, int boardSize) {
    if (player1.getSymbol() == player2.getSymbol()) {
      throw new IllegalArgumentException("Players must use different symbols");
    }
    this.board = new Board(boardSize);
    this.players = new Player[] { player1, player2 };
  }

  void makeMove(int row, int col) {
    // TODO:
    // 1. Reject if the game is already over.
    // 2. Reject if the target cell is occupied.
    // 3. Place the current player's symbol.
    // 4. Check win; set WINNER status and stop.
    // 5. Check draw; set DRAW and stop.
    // 6. Otherwise switch to the other player.
  }

  private boolean checkWin(int row, int col, Symbol symbol) {
    // TODO: check the move's row, column and relevant diagonals.
    return false;
  }

  Board getBoard() { return board; }
  Player getCurrentPlayer() { return players[currentIndex]; }
  GameStatus getStatus() { return status; }

  Player getWinner() {
    // TODO: map winning status to the matching player, or return null.
    return null;
  }
}`,
    testCode: `static void require(boolean condition, String message) {
  if (!condition) throw new RuntimeException(message);
}

public static void main(String[] args) {
  test("initial game state and turn order", () -> {
    Player alice = new Player("Alice", Symbol.X);
    Player bob = new Player("Bob", Symbol.O);
    Game game = new Game(alice, bob, 3);
    assertEqual(game.getStatus(), GameStatus.IN_PROGRESS);
    assertEqual(game.getCurrentPlayer().getName(), "Alice");
    assertEqual(game.getWinner(), null);
    game.makeMove(0, 0);
    assertEqual(game.getCurrentPlayer().getName(), "Bob");
  });

  test("board placement, emptiness, and bounds", () -> {
    Board board = new Board(3);
    assertTrue(board.isCellEmpty(0, 0));
    board.placeSymbol(0, 0, Symbol.X);
    assertEqual(board.getCell(0, 0).getSymbol(), Symbol.X);
    assertEqual(board.isCellEmpty(0, 0), false);
    assertThrows(InvalidMoveError.class, () -> board.placeSymbol(0, 0, Symbol.O));
    assertThrows(InvalidMoveError.class, () -> board.placeSymbol(3, 0, Symbol.O));
    assertThrows(InvalidMoveError.class, () -> board.isCellEmpty(-1, 0));
  });

  test("board reports full only when every cell is occupied", () -> {
    Board board = new Board(2);
    board.placeSymbol(0, 0, Symbol.X);
    board.placeSymbol(0, 1, Symbol.O);
    board.placeSymbol(1, 0, Symbol.O);
    assertEqual(board.isFull(), false);
    board.placeSymbol(1, 1, Symbol.X);
    assertEqual(board.isFull(), true);
  });

  test("Alice wins on the top row and game stops", () -> {
    Player alice = new Player("Alice", Symbol.X);
    Player bob = new Player("Bob", Symbol.O);
    Game game = new Game(alice, bob, 3);
    game.makeMove(0, 0);
    game.makeMove(1, 0);
    game.makeMove(0, 1);
    game.makeMove(1, 1);
    game.makeMove(0, 2);
    assertEqual(game.getStatus(), GameStatus.WINNER_X);
    assertEqual(game.getWinner().getName(), "Alice");
    assertThrows(InvalidMoveError.class, () -> game.makeMove(2, 2));
  });

  test("Bob wins on a column", () -> {
    Player alice = new Player("Alice", Symbol.X);
    Player bob = new Player("Bob", Symbol.O);
    Game game = new Game(alice, bob, 3);
    game.makeMove(0, 0);
    game.makeMove(0, 1);
    game.makeMove(1, 0);
    game.makeMove(1, 1);
    game.makeMove(2, 2);
    game.makeMove(2, 1);
    assertEqual(game.getStatus(), GameStatus.WINNER_O);
    assertEqual(game.getWinner().getName(), "Bob");
  });

  test("diagonal win is detected", () -> {
    Player alice = new Player("Alice", Symbol.X);
    Player bob = new Player("Bob", Symbol.O);
    Game game = new Game(alice, bob, 3);
    game.makeMove(0, 2);
    game.makeMove(0, 0);
    game.makeMove(1, 1);
    game.makeMove(0, 1);
    game.makeMove(2, 0);
    assertEqual(game.getStatus(), GameStatus.WINNER_X);
    assertEqual(game.getWinner().getName(), "Alice");
  });

  test("full board without a line is a draw", () -> {
    Player alice = new Player("Alice", Symbol.X);
    Player bob = new Player("Bob", Symbol.O);
    Game game = new Game(alice, bob, 3);
    int[][] moves = {
      {0, 0}, {0, 1}, {0, 2},
      {1, 1}, {1, 0}, {1, 2},
      {2, 1}, {2, 0}, {2, 2}
    };
    for (int[] move : moves) game.makeMove(move[0], move[1]);
    assertEqual(game.getStatus(), GameStatus.DRAW);
    assertEqual(game.getWinner(), null);
    assertThrows(InvalidMoveError.class, () -> game.makeMove(2, 2));
  });

  test("occupied cell and out-of-bounds moves are rejected", () -> {
    Player alice = new Player("Alice", Symbol.X);
    Player bob = new Player("Bob", Symbol.O);
    Game game = new Game(alice, bob, 3);
    game.makeMove(0, 0);
    assertThrows(InvalidMoveError.class, () -> game.makeMove(0, 0));
    assertThrows(InvalidMoveError.class, () -> game.makeMove(3, 3));
    assertEqual(game.getCurrentPlayer().getName(), "Bob");
    assertEqual(game.getStatus(), GameStatus.IN_PROGRESS);
  });
}`,
    solutionCode: `enum Symbol { X, O, EMPTY }

enum GameStatus { IN_PROGRESS, WINNER_X, WINNER_O, DRAW }

class InvalidMoveError extends RuntimeException {
  InvalidMoveError(String message) {
    super(message);
  }
}

class Player {
  private final String name;
  private final Symbol symbol;

  Player(String name, Symbol symbol) {
    if (symbol != Symbol.X && symbol != Symbol.O) {
      throw new IllegalArgumentException("Player must have X or O symbol");
    }
    this.name = name;
    this.symbol = symbol;
  }

  String getName() { return name; }
  Symbol getSymbol() { return symbol; }
}

class Cell {
  private Symbol symbol = Symbol.EMPTY;

  Symbol getSymbol() { return symbol; }
  void setSymbol(Symbol symbol) { this.symbol = symbol; }
  boolean isEmpty() { return symbol == Symbol.EMPTY; }
}

class Board {
  private final int size;
  private final Cell[][] grid;

  Board(int size) {
    if (size < 1) throw new IllegalArgumentException("Board size must be a positive integer");
    this.size = size;
    this.grid = new Cell[size][size];
    for (int row = 0; row < size; row++) {
      for (int col = 0; col < size; col++) {
        grid[row][col] = new Cell();
      }
    }
  }

  void placeSymbol(int row, int col, Symbol symbol) {
    validatePosition(row, col);
    Cell cell = grid[row][col];
    if (!cell.isEmpty()) {
      throw new InvalidMoveError("Cell (" + row + ", " + col + ") is already occupied");
    }
    cell.setSymbol(symbol);
  }

  boolean isCellEmpty(int row, int col) {
    validatePosition(row, col);
    return grid[row][col].isEmpty();
  }

  boolean isFull() {
    for (int row = 0; row < size; row++) {
      for (int col = 0; col < size; col++) {
        if (grid[row][col].isEmpty()) return false;
      }
    }
    return true;
  }

  Cell getCell(int row, int col) {
    validatePosition(row, col);
    return grid[row][col];
  }

  int getSize() { return size; }

  private void validatePosition(int row, int col) {
    if (row < 0 || row >= size || col < 0 || col >= size) {
      throw new InvalidMoveError("Position (" + row + ", " + col + ") is out of bounds");
    }
  }
}

class Game {
  private final Board board;
  private final Player[] players;
  private int currentIndex = 0;
  private GameStatus status = GameStatus.IN_PROGRESS;

  Game(Player player1, Player player2) {
    this(player1, player2, 3);
  }

  Game(Player player1, Player player2, int boardSize) {
    if (player1.getSymbol() == player2.getSymbol()) {
      throw new IllegalArgumentException("Players must use different symbols");
    }
    this.board = new Board(boardSize);
    this.players = new Player[] { player1, player2 };
  }

  void makeMove(int row, int col) {
    if (status != GameStatus.IN_PROGRESS) {
      throw new InvalidMoveError("Game is already over");
    }
    if (!board.isCellEmpty(row, col)) {
      throw new InvalidMoveError("Cell (" + row + ", " + col + ") is already occupied");
    }
    Player player = getCurrentPlayer();
    board.placeSymbol(row, col, player.getSymbol());

    if (checkWin(row, col, player.getSymbol())) {
      status = player.getSymbol() == Symbol.X ? GameStatus.WINNER_X : GameStatus.WINNER_O;
      return;
    }
    if (board.isFull()) {
      status = GameStatus.DRAW;
      return;
    }
    currentIndex = 1 - currentIndex;
  }

  private boolean checkWin(int row, int col, Symbol symbol) {
    int size = board.getSize();
    int rowCount = 0;
    int colCount = 0;
    int diagCount = 0;
    int antiDiagCount = 0;

    for (int i = 0; i < size; i++) {
      if (board.getCell(row, i).getSymbol() == symbol) rowCount++;
      if (board.getCell(i, col).getSymbol() == symbol) colCount++;
      if (board.getCell(i, i).getSymbol() == symbol) diagCount++;
      if (board.getCell(i, size - 1 - i).getSymbol() == symbol) antiDiagCount++;
    }

    if (rowCount == size || colCount == size) return true;
    if (row == col && diagCount == size) return true;
    if (row + col == size - 1 && antiDiagCount == size) return true;
    return false;
  }

  Board getBoard() { return board; }
  Player getCurrentPlayer() { return players[currentIndex]; }
  GameStatus getStatus() { return status; }

  Player getWinner() {
    if (status == GameStatus.WINNER_X) {
      for (Player player : players) {
        if (player.getSymbol() == Symbol.X) return player;
      }
    }
    if (status == GameStatus.WINNER_O) {
      for (Player player : players) {
        if (player.getSymbol() == Symbol.O) return player;
      }
    }
    return null;
  }
}`,
  },

  "lru-cache": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.LinkedHashMap;

class LRUCache {
  private final int capacity;
  private final LinkedHashMap<Object, Integer> store = new LinkedHashMap<>();

  LRUCache(int capacity) {
    if (capacity <= 0) {
      throw new IllegalArgumentException("Capacity must be a positive integer");
    }
    this.capacity = capacity;
    // TODO: initialize storage
  }

  int get(Object key) {
    // TODO: return value and refresh recency, or -1 if missing.
    return -1;
  }

  void put(Object key, int value) {
    // TODO: insert/update, refresh recency, evict LRU when needed.
  }
}`,
    testCode: `public static void main(String[] args) {
  test("invalid capacity is rejected", () -> {
    assertThrows(() -> { new LRUCache(0); });
    assertThrows(() -> { new LRUCache(-2); });
  });

  test("missing keys return -1", () -> {
    LRUCache cache = new LRUCache(2);
    assertEqual(cache.get("nope"), -1);
  });

  test("evicts the least recently used entry", () -> {
    LRUCache cache = new LRUCache(2);
    cache.put(1, 1);
    cache.put(2, 2);
    assertEqual(cache.get(1), 1);
    cache.put(3, 3);
    assertEqual(cache.get(2), -1);
    assertEqual(cache.get(1), 1);
    assertEqual(cache.get(3), 3);
  });

  test("updating an existing key refreshes recency", () -> {
    LRUCache cache = new LRUCache(2);
    cache.put(1, 1);
    cache.put(2, 2);
    cache.put(1, 10);
    cache.put(3, 3);
    assertEqual(cache.get(2), -1);
    assertEqual(cache.get(1), 10);
    assertEqual(cache.get(3), 3);
  });

  test("capacity one keeps only the latest key", () -> {
    LRUCache cache = new LRUCache(1);
    cache.put("a", 1);
    assertEqual(cache.get("a"), 1);
    cache.put("b", 2);
    assertEqual(cache.get("a"), -1);
    assertEqual(cache.get("b"), 2);
  });

  test("stays within capacity across many operations", () -> {
    LRUCache cache = new LRUCache(3);
    cache.put(1, 1);
    cache.put(2, 2);
    cache.put(3, 3);
    cache.get(2);
    cache.put(4, 4);
    assertEqual(cache.get(1), -1);
    assertEqual(cache.get(2), 2);
    assertEqual(cache.get(3), 3);
    assertEqual(cache.get(4), 4);
  });
}`,
    solutionCode: `import java.util.LinkedHashMap;

class LRUCache {
  private final int capacity;
  private final LinkedHashMap<Object, Integer> store = new LinkedHashMap<>();

  LRUCache(int capacity) {
    if (capacity <= 0) {
      throw new IllegalArgumentException("Capacity must be a positive integer");
    }
    this.capacity = capacity;
  }

  int get(Object key) {
    Integer value = store.remove(key);
    if (value == null) return -1;
    store.put(key, value);
    return value;
  }

  void put(Object key, int value) {
    if (store.containsKey(key)) {
      store.remove(key);
    } else if (store.size() >= capacity) {
      Object oldest = store.keySet().iterator().next();
      store.remove(oldest);
    }
    store.put(key, value);
  }
}`,
  },

  "rate-limiter": {
    file: "Main.java",
    note: NOTE,
    starterCode: `import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;

class SlidingWindowRateLimiter {
  private final int limit;
  private final double windowMs;
  private final Map<String, ArrayDeque<Double>> requestsByKey = new HashMap<>();

  SlidingWindowRateLimiter(int limit, double windowMs) {
    if (limit <= 0) throw new IllegalArgumentException("limit must be a positive integer");
    if (Double.isNaN(windowMs) || Double.isInfinite(windowMs) || windowMs <= 0) {
      throw new IllegalArgumentException("windowMs must be a positive number");
    }
    this.limit = limit;
    this.windowMs = windowMs;
  }

  boolean allow(String key) {
    return allow(key, System.currentTimeMillis());
  }

  boolean allow(String key, double now) {
    // TODO: expire old timestamps, accept if under limit, record accepted request.
    return false;
  }
}`,
    testCode: `public static void main(String[] args) {
  test("constructor validates configuration", () -> {
    assertThrows(() -> { new SlidingWindowRateLimiter(0, 1000); });
    assertThrows(() -> { new SlidingWindowRateLimiter(-1, 1000); });
    assertThrows(() -> { new SlidingWindowRateLimiter(2, 0); });
    assertThrows(() -> { new SlidingWindowRateLimiter(2, -5); });
  });

  test("allows up to the limit then rejects", () -> {
    SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(2, 1000);
    assertEqual(limiter.allow("a", 0), true);
    assertEqual(limiter.allow("a", 100), true);
    assertEqual(limiter.allow("a", 200), false);
  });

  test("window slides and frees expired capacity exactly", () -> {
    SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(2, 1000);
    assertEqual(limiter.allow("a", 0), true);
    assertEqual(limiter.allow("a", 100), true);
    assertEqual(limiter.allow("a", 200), false);
    assertEqual(limiter.allow("a", 1000), true);
    assertEqual(limiter.allow("a", 1000), false);
    assertEqual(limiter.allow("a", 1099), false);
    assertEqual(limiter.allow("a", 1100), true);
  });

  test("rejected requests are not recorded", () -> {
    SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(1, 100);
    assertEqual(limiter.allow("a", 0), true);
    assertEqual(limiter.allow("a", 50), false);
    assertEqual(limiter.allow("a", 100), true);
  });

  test("keys have independent quotas", () -> {
    SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(1, 100);
    assertEqual(limiter.allow("a", 0), true);
    assertEqual(limiter.allow("b", 0), true);
    assertEqual(limiter.allow("a", 50), false);
    assertEqual(limiter.allow("b", 50), false);
    assertEqual(limiter.allow("a", 100), true);
    assertEqual(limiter.allow("b", 100), true);
  });

  test("default timestamp and repeated burst", () -> {
    SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(2, 1000);
    assertEqual(limiter.allow("u"), true);
    assertEqual(limiter.allow("u"), true);
    assertEqual(limiter.allow("u"), false);
  });
}`,
    solutionCode: `import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;

class SlidingWindowRateLimiter {
  private final int limit;
  private final double windowMs;
  private final Map<String, ArrayDeque<Double>> requestsByKey = new HashMap<>();

  SlidingWindowRateLimiter(int limit, double windowMs) {
    if (limit <= 0) throw new IllegalArgumentException("limit must be a positive integer");
    if (Double.isNaN(windowMs) || Double.isInfinite(windowMs) || windowMs <= 0) {
      throw new IllegalArgumentException("windowMs must be a positive number");
    }
    this.limit = limit;
    this.windowMs = windowMs;
  }

  boolean allow(String key) {
    return allow(key, System.currentTimeMillis());
  }

  boolean allow(String key, double now) {
    ArrayDeque<Double> timestamps = requestsByKey.computeIfAbsent(key, unused -> new ArrayDeque<>());
    double cutoff = now - windowMs;

    while (!timestamps.isEmpty() && timestamps.peekFirst() <= cutoff) {
      timestamps.removeFirst();
    }
    if (timestamps.size() >= limit) {
      return false;
    }
    timestamps.addLast(now);
    return true;
  }
}`,
  },
};
