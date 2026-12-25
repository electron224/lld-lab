import type { CodeVariant } from "../../../types";

const NOTE =
  "C# follows the same contracts with PascalCase methods and properties. The harness appends a Program class to the same file.";

export const csharpLldA: Record<string, CodeVariant> = {
  "tic-tac-toe": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `

using System;

public enum Symbol { X, O, Empty }

public enum GameStatus { InProgress, WinnerX, WinnerO, Draw }

public class InvalidMoveException : Exception
{
    public InvalidMoveException(string message) : base(message) { }
}

public class Player
{
    public string Name { get; private set; }
    public Symbol Symbol { get; private set; }

    public Player(string name, Symbol symbol)
    {
        if (symbol != Symbol.X && symbol != Symbol.O)
            throw new ArgumentException("Player must have X or O symbol");
        Name = name;
        Symbol = symbol;
    }
}

public class Cell
{
    public Symbol Symbol { get; set; }

    public Cell()
    {
        Symbol = Symbol.Empty;
    }

    public bool IsEmpty() { return Symbol == Symbol.Empty; }
}

public class Board
{
    private readonly int size;
    private readonly Cell[,] grid;

    public Board(int size)
    {
        if (size < 1) throw new ArgumentException("Board size must be a positive integer");
        this.size = size;
        grid = new Cell[size, size];
        for (int row = 0; row < size; row++)
            for (int col = 0; col < size; col++)
                grid[row, col] = new Cell();
    }

    public void PlaceSymbol(int row, int col, Symbol symbol)
    {
        // TODO: validate position, reject occupied cell, then place the symbol.
    }

    public bool IsCellEmpty(int row, int col)
    {
        // TODO: validate position and report whether the cell is empty.
        return false;
    }

    public bool IsFull()
    {
        // TODO: return true when no cell is empty.
        return false;
    }

    public Cell GetCell(int row, int col)
    {
        ValidatePosition(row, col);
        return grid[row, col];
    }

    public int GetSize() { return size; }

    private void ValidatePosition(int row, int col)
    {
        if (row < 0 || row >= size || col < 0 || col >= size)
            throw new InvalidMoveException("Position (" + row + ", " + col + ") is out of bounds");
    }
}

public class Game
{
    private readonly Board board;
    private readonly Player[] players;
    private int currentIndex = 0;
    private GameStatus status = GameStatus.InProgress;

    public Game(Player player1, Player player2) : this(player1, player2, 3) { }

    public Game(Player player1, Player player2, int boardSize)
    {
        if (player1.Symbol == player2.Symbol)
            throw new ArgumentException("Players must use different symbols");
        board = new Board(boardSize);
        players = new Player[] { player1, player2 };
    }

    public void MakeMove(int row, int col)
    {
        // TODO:
        // 1. Reject if the game is already over.
        // 2. Reject if the target cell is occupied.
        // 3. Place the current player's symbol.
        // 4. Check win; set Winner status and stop.
        // 5. Check draw; set Draw and stop.
        // 6. Otherwise switch to the other player.
    }

    private bool CheckWin(int row, int col, Symbol symbol)
    {
        // TODO: check the move's row, column and relevant diagonals.
        return false;
    }

    public Board GetBoard() { return board; }
    public Player GetCurrentPlayer() { return players[currentIndex]; }
    public GameStatus Status { get { return status; } }

    public Player GetWinner()
    {
        // TODO: map winning status to the matching player, or return null.
        return null;
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("initial game state and turn order", () =>
    {
        Player alice = new Player("Alice", Symbol.X);
        Player bob = new Player("Bob", Symbol.O);
        Game game = new Game(alice, bob, 3);
        assertEqual(game.Status, GameStatus.InProgress);
        assertEqual(game.GetCurrentPlayer().Name, "Alice");
        assertEqual(game.GetWinner(), null);
        game.MakeMove(0, 0);
        assertEqual(game.GetCurrentPlayer().Name, "Bob");
    });

    test("board placement, emptiness, and bounds", () =>
    {
        Board board = new Board(3);
        assertTrue(board.IsCellEmpty(0, 0));
        board.PlaceSymbol(0, 0, Symbol.X);
        assertEqual(board.GetCell(0, 0).Symbol, Symbol.X);
        assertEqual(board.IsCellEmpty(0, 0), false);
        assertThrows<InvalidMoveException>(() => board.PlaceSymbol(0, 0, Symbol.O));
        assertThrows<InvalidMoveException>(() => board.PlaceSymbol(3, 0, Symbol.O));
        assertThrows<InvalidMoveException>(() => board.IsCellEmpty(-1, 0));
    });

    test("board reports full only when every cell is occupied", () =>
    {
        Board board = new Board(2);
        board.PlaceSymbol(0, 0, Symbol.X);
        board.PlaceSymbol(0, 1, Symbol.O);
        board.PlaceSymbol(1, 0, Symbol.O);
        assertEqual(board.IsFull(), false);
        board.PlaceSymbol(1, 1, Symbol.X);
        assertEqual(board.IsFull(), true);
    });

    test("Alice wins on the top row and game stops", () =>
    {
        Player alice = new Player("Alice", Symbol.X);
        Player bob = new Player("Bob", Symbol.O);
        Game game = new Game(alice, bob, 3);
        game.MakeMove(0, 0);
        game.MakeMove(1, 0);
        game.MakeMove(0, 1);
        game.MakeMove(1, 1);
        game.MakeMove(0, 2);
        assertEqual(game.Status, GameStatus.WinnerX);
        assertEqual(game.GetWinner().Name, "Alice");
        assertThrows<InvalidMoveException>(() => game.MakeMove(2, 2));
    });

    test("Bob wins on a column", () =>
    {
        Player alice = new Player("Alice", Symbol.X);
        Player bob = new Player("Bob", Symbol.O);
        Game game = new Game(alice, bob, 3);
        game.MakeMove(0, 0);
        game.MakeMove(0, 1);
        game.MakeMove(1, 0);
        game.MakeMove(1, 1);
        game.MakeMove(2, 2);
        game.MakeMove(2, 1);
        assertEqual(game.Status, GameStatus.WinnerO);
        assertEqual(game.GetWinner().Name, "Bob");
    });

    test("diagonal win is detected", () =>
    {
        Player alice = new Player("Alice", Symbol.X);
        Player bob = new Player("Bob", Symbol.O);
        Game game = new Game(alice, bob, 3);
        game.MakeMove(0, 2);
        game.MakeMove(0, 0);
        game.MakeMove(1, 1);
        game.MakeMove(0, 1);
        game.MakeMove(2, 0);
        assertEqual(game.Status, GameStatus.WinnerX);
        assertEqual(game.GetWinner().Name, "Alice");
    });

    test("full board without a line is a draw", () =>
    {
        Player alice = new Player("Alice", Symbol.X);
        Player bob = new Player("Bob", Symbol.O);
        Game game = new Game(alice, bob, 3);
        int[,] moves = {
            {0, 0}, {0, 1}, {0, 2},
            {1, 1}, {1, 0}, {1, 2},
            {2, 1}, {2, 0}, {2, 2}
        };
        for (int i = 0; i < moves.GetLength(0); i++)
            game.MakeMove(moves[i, 0], moves[i, 1]);
        assertEqual(game.Status, GameStatus.Draw);
        assertEqual(game.GetWinner(), null);
        assertThrows<InvalidMoveException>(() => game.MakeMove(2, 2));
    });

    test("occupied cell and out-of-bounds moves are rejected", () =>
    {
        Player alice = new Player("Alice", Symbol.X);
        Player bob = new Player("Bob", Symbol.O);
        Game game = new Game(alice, bob, 3);
        game.MakeMove(0, 0);
        assertThrows<InvalidMoveException>(() => game.MakeMove(0, 0));
        assertThrows<InvalidMoveException>(() => game.MakeMove(3, 3));
        assertEqual(game.GetCurrentPlayer().Name, "Bob");
        assertEqual(game.Status, GameStatus.InProgress);
    });
}`,
    solutionCode: `

using System;

public enum Symbol { X, O, Empty }

public enum GameStatus { InProgress, WinnerX, WinnerO, Draw }

public class InvalidMoveException : Exception
{
    public InvalidMoveException(string message) : base(message) { }
}

public class Player
{
    public string Name { get; private set; }
    public Symbol Symbol { get; private set; }

    public Player(string name, Symbol symbol)
    {
        if (symbol != Symbol.X && symbol != Symbol.O)
            throw new ArgumentException("Player must have X or O symbol");
        Name = name;
        Symbol = symbol;
    }
}

public class Cell
{
    public Symbol Symbol { get; set; }

    public Cell()
    {
        Symbol = Symbol.Empty;
    }

    public bool IsEmpty() { return Symbol == Symbol.Empty; }
}

public class Board
{
    private readonly int size;
    private readonly Cell[,] grid;

    public Board(int size)
    {
        if (size < 1) throw new ArgumentException("Board size must be a positive integer");
        this.size = size;
        grid = new Cell[size, size];
        for (int row = 0; row < size; row++)
            for (int col = 0; col < size; col++)
                grid[row, col] = new Cell();
    }

    public void PlaceSymbol(int row, int col, Symbol symbol)
    {
        ValidatePosition(row, col);
        Cell cell = grid[row, col];
        if (!cell.IsEmpty())
            throw new InvalidMoveException("Cell (" + row + ", " + col + ") is already occupied");
        cell.Symbol = symbol;
    }

    public bool IsCellEmpty(int row, int col)
    {
        ValidatePosition(row, col);
        return grid[row, col].IsEmpty();
    }

    public bool IsFull()
    {
        for (int row = 0; row < size; row++)
            for (int col = 0; col < size; col++)
                if (grid[row, col].IsEmpty()) return false;
        return true;
    }

    public Cell GetCell(int row, int col)
    {
        ValidatePosition(row, col);
        return grid[row, col];
    }

    public int GetSize() { return size; }

    private void ValidatePosition(int row, int col)
    {
        if (row < 0 || row >= size || col < 0 || col >= size)
            throw new InvalidMoveException("Position (" + row + ", " + col + ") is out of bounds");
    }
}

public class Game
{
    private readonly Board board;
    private readonly Player[] players;
    private int currentIndex = 0;
    private GameStatus status = GameStatus.InProgress;

    public Game(Player player1, Player player2) : this(player1, player2, 3) { }

    public Game(Player player1, Player player2, int boardSize)
    {
        if (player1.Symbol == player2.Symbol)
            throw new ArgumentException("Players must use different symbols");
        board = new Board(boardSize);
        players = new Player[] { player1, player2 };
    }

    public void MakeMove(int row, int col)
    {
        if (status != GameStatus.InProgress)
            throw new InvalidMoveException("Game is already over");
        if (!board.IsCellEmpty(row, col))
            throw new InvalidMoveException("Cell (" + row + ", " + col + ") is already occupied");
        Player player = GetCurrentPlayer();
        board.PlaceSymbol(row, col, player.Symbol);

        if (CheckWin(row, col, player.Symbol))
        {
            status = player.Symbol == Symbol.X ? GameStatus.WinnerX : GameStatus.WinnerO;
            return;
        }
        if (board.IsFull())
        {
            status = GameStatus.Draw;
            return;
        }
        currentIndex = 1 - currentIndex;
    }

    private bool CheckWin(int row, int col, Symbol symbol)
    {
        int size = board.GetSize();
        int rowCount = 0;
        int colCount = 0;
        int diagCount = 0;
        int antiDiagCount = 0;

        for (int i = 0; i < size; i++)
        {
            if (board.GetCell(row, i).Symbol == symbol) rowCount++;
            if (board.GetCell(i, col).Symbol == symbol) colCount++;
            if (board.GetCell(i, i).Symbol == symbol) diagCount++;
            if (board.GetCell(i, size - 1 - i).Symbol == symbol) antiDiagCount++;
        }

        if (rowCount == size || colCount == size) return true;
        if (row == col && diagCount == size) return true;
        if (row + col == size - 1 && antiDiagCount == size) return true;
        return false;
    }

    public Board GetBoard() { return board; }
    public Player GetCurrentPlayer() { return players[currentIndex]; }
    public GameStatus Status { get { return status; } }

    public Player GetWinner()
    {
        if (status == GameStatus.WinnerX)
        {
            foreach (Player player in players)
                if (player.Symbol == Symbol.X) return player;
        }
        if (status == GameStatus.WinnerO)
        {
            foreach (Player player in players)
                if (player.Symbol == Symbol.O) return player;
        }
        return null;
    }
}`,
  },

  "lru-cache": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `using System;
using System.Collections.Generic;

public class LRUCache
{
    private readonly int capacity;
    private readonly Dictionary<object, int> store = new Dictionary<object, int>();
    private readonly LinkedList<object> order = new LinkedList<object>();

    public LRUCache(int capacity)
    {
        if (capacity <= 0)
            throw new ArgumentException("Capacity must be a positive integer");
        this.capacity = capacity;
    }

    public int Get(object key)
    {
        // TODO: return value and refresh recency, or -1 if missing.
        return -1;
    }

    public void Put(object key, int value)
    {
        // TODO: insert/update, refresh recency, evict LRU when needed.
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("invalid capacity is rejected", () =>
    {
        assertThrows(() => { new LRUCache(0); });
        assertThrows(() => { new LRUCache(-2); });
    });

    test("missing keys return -1", () =>
    {
        LRUCache cache = new LRUCache(2);
        assertEqual(cache.Get("nope"), -1);
    });

    test("evicts the least recently used entry", () =>
    {
        LRUCache cache = new LRUCache(2);
        cache.Put(1, 1);
        cache.Put(2, 2);
        assertEqual(cache.Get(1), 1);
        cache.Put(3, 3);
        assertEqual(cache.Get(2), -1);
        assertEqual(cache.Get(1), 1);
        assertEqual(cache.Get(3), 3);
    });

    test("updating an existing key refreshes recency", () =>
    {
        LRUCache cache = new LRUCache(2);
        cache.Put(1, 1);
        cache.Put(2, 2);
        cache.Put(1, 10);
        cache.Put(3, 3);
        assertEqual(cache.Get(2), -1);
        assertEqual(cache.Get(1), 10);
        assertEqual(cache.Get(3), 3);
    });

    test("capacity one keeps only the latest key", () =>
    {
        LRUCache cache = new LRUCache(1);
        cache.Put("a", 1);
        assertEqual(cache.Get("a"), 1);
        cache.Put("b", 2);
        assertEqual(cache.Get("a"), -1);
        assertEqual(cache.Get("b"), 2);
    });

    test("stays within capacity across many operations", () =>
    {
        LRUCache cache = new LRUCache(3);
        cache.Put(1, 1);
        cache.Put(2, 2);
        cache.Put(3, 3);
        cache.Get(2);
        cache.Put(4, 4);
        assertEqual(cache.Get(1), -1);
        assertEqual(cache.Get(2), 2);
        assertEqual(cache.Get(3), 3);
        assertEqual(cache.Get(4), 4);
    });
}`,
    solutionCode: `using System;
using System.Collections.Generic;

public class LRUCache
{
    private readonly int capacity;
    private readonly Dictionary<object, int> store = new Dictionary<object, int>();
    private readonly LinkedList<object> order = new LinkedList<object>();

    public LRUCache(int capacity)
    {
        if (capacity <= 0)
            throw new ArgumentException("Capacity must be a positive integer");
        this.capacity = capacity;
    }

    private void MarkRecent(object key)
    {
        LinkedListNode<object> node = order.Find(key);
        if (node != null) order.Remove(node);
        order.AddLast(key);
    }

    public int Get(object key)
    {
        int value;
        if (!store.TryGetValue(key, out value)) return -1;
        MarkRecent(key);
        return value;
    }

    public void Put(object key, int value)
    {
        if (store.ContainsKey(key))
        {
            store[key] = value;
            MarkRecent(key);
            return;
        }
        if (store.Count >= capacity)
        {
            object oldest = order.First.Value;
            order.RemoveFirst();
            store.Remove(oldest);
        }
        store[key] = value;
        order.AddLast(key);
    }
}`,
  },

  "rate-limiter": {
    file: "Program.cs",
    note: NOTE,
    starterCode: `using System;
using System.Collections.Generic;

public class SlidingWindowRateLimiter
{
    private readonly int limit;
    private readonly double windowMs;
    private readonly Dictionary<string, Queue<double>> requestsByKey = new Dictionary<string, Queue<double>>();

    public SlidingWindowRateLimiter(int limit, double windowMs)
    {
        if (limit <= 0) throw new ArgumentException("limit must be a positive integer");
        if (double.IsNaN(windowMs) || double.IsInfinity(windowMs) || windowMs <= 0)
            throw new ArgumentException("windowMs must be a positive number");
        this.limit = limit;
        this.windowMs = windowMs;
    }

    public bool Allow(string key)
    {
        return Allow(key, (double)DateTimeOffset.UtcNow.ToUnixTimeMilliseconds());
    }

    public bool Allow(string key, double now)
    {
        // TODO: expire old timestamps, accept if under limit, record accepted request.
        return false;
    }
}`,
    testCode: `static void Main(string[] args)
{
    test("constructor validates configuration", () =>
    {
        assertThrows(() => { new SlidingWindowRateLimiter(0, 1000); });
        assertThrows(() => { new SlidingWindowRateLimiter(-1, 1000); });
        assertThrows(() => { new SlidingWindowRateLimiter(2, 0); });
        assertThrows(() => { new SlidingWindowRateLimiter(2, -5); });
    });

    test("allows up to the limit then rejects", () =>
    {
        SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(2, 1000);
        assertEqual(limiter.Allow("a", 0), true);
        assertEqual(limiter.Allow("a", 100), true);
        assertEqual(limiter.Allow("a", 200), false);
    });

    test("window slides and frees expired capacity exactly", () =>
    {
        SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(2, 1000);
        assertEqual(limiter.Allow("a", 0), true);
        assertEqual(limiter.Allow("a", 100), true);
        assertEqual(limiter.Allow("a", 200), false);
        assertEqual(limiter.Allow("a", 1000), true);
        assertEqual(limiter.Allow("a", 1000), false);
        assertEqual(limiter.Allow("a", 1099), false);
        assertEqual(limiter.Allow("a", 1100), true);
    });

    test("rejected requests are not recorded", () =>
    {
        SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(1, 100);
        assertEqual(limiter.Allow("a", 0), true);
        assertEqual(limiter.Allow("a", 50), false);
        assertEqual(limiter.Allow("a", 100), true);
    });

    test("keys have independent quotas", () =>
    {
        SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(1, 100);
        assertEqual(limiter.Allow("a", 0), true);
        assertEqual(limiter.Allow("b", 0), true);
        assertEqual(limiter.Allow("a", 50), false);
        assertEqual(limiter.Allow("b", 50), false);
        assertEqual(limiter.Allow("a", 100), true);
        assertEqual(limiter.Allow("b", 100), true);
    });

    test("default timestamp and repeated burst", () =>
    {
        SlidingWindowRateLimiter limiter = new SlidingWindowRateLimiter(2, 1000);
        assertEqual(limiter.Allow("u"), true);
        assertEqual(limiter.Allow("u"), true);
        assertEqual(limiter.Allow("u"), false);
    });
}`,
    solutionCode: `using System;
using System.Collections.Generic;

public class SlidingWindowRateLimiter
{
    private readonly int limit;
    private readonly double windowMs;
    private readonly Dictionary<string, Queue<double>> requestsByKey = new Dictionary<string, Queue<double>>();

    public SlidingWindowRateLimiter(int limit, double windowMs)
    {
        if (limit <= 0) throw new ArgumentException("limit must be a positive integer");
        if (double.IsNaN(windowMs) || double.IsInfinity(windowMs) || windowMs <= 0)
            throw new ArgumentException("windowMs must be a positive number");
        this.limit = limit;
        this.windowMs = windowMs;
    }

    public bool Allow(string key)
    {
        return Allow(key, (double)DateTimeOffset.UtcNow.ToUnixTimeMilliseconds());
    }

    public bool Allow(string key, double now)
    {
        Queue<double> timestamps;
        if (!requestsByKey.TryGetValue(key, out timestamps))
        {
            timestamps = new Queue<double>();
            requestsByKey[key] = timestamps;
        }
        double cutoff = now - windowMs;
        while (timestamps.Count > 0 && timestamps.Peek() <= cutoff)
            timestamps.Dequeue();
        if (timestamps.Count >= limit) return false;
        timestamps.Enqueue(now);
        return true;
    }
}`,
  },
};
