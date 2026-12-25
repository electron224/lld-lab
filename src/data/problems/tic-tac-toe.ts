import type { ProblemSource } from "../../types";

export const ticTacToe: ProblemSource = {
  id: "tic-tac-toe",
  title: "Design Tic-Tac-Toe",
  kind: "LLD Problem",
  category: "Games & Puzzles",
  difficulty: "Beginner",
  priority: "High",
  minutes: 25,
  summary: "Model a board, two players, turn taking, win detection, and game-over states.",
  description:
    "Build a two-player Tic-Tac-Toe game on an N x N board. The starter gives you `Player`, `Cell`, `Board`, `Game`, `Symbol`, and `GameStatus`. Finish the board operations and game loop so invalid moves are rejected and every terminal state is reported correctly.",
  requirements: [
    "`Board.placeSymbol(row, col, symbol)` validates bounds, rejects occupied cells with `InvalidMoveError`, and places the symbol.",
    "`Board.isCellEmpty` validates bounds and reports emptiness. `Board.isFull` reports whether no cell is empty.",
    "`Game.makeMove(row, col)` throws `InvalidMoveError` if the game is over or the cell is occupied.",
    "After placing a symbol, detect a win across the move's row, column, and both diagonals when the move lies on them.",
    "Set status to `WINNER_X`, `WINNER_O`, or `DRAW`. Do not switch players after a win or draw.",
    "`Game.getWinner()` returns the winning `Player` or `null` when there is no winner.",
  ],
  examples: [
    { input: "Alice(X): (0,0), (0,1), (0,2)", output: "WINNER_X, winner Alice", note: "Top row completes on move five." },
    { input: "Moves fill the board with no line", output: "DRAW, winner null" },
    { input: "Move on an occupied cell", output: "throws InvalidMoveError" },
  ],
  hints: [
    "Validate bounds in one private method and reuse it everywhere.",
    "Win check only needs the latest move's row and column, plus each diagonal when the move is on it.",
    "Map the winning symbol to the matching GameStatus; a move cannot win for the other player.",
    "Test a draw sequence carefully: a line can appear before the board fills.",
  ],
  concepts: ["Encapsulation", "State", "Enums", "Invariants"],
  starterCode: `const Symbol = Object.freeze({ X: "X", O: "O", EMPTY: "_" });

const GameStatus = Object.freeze({
  IN_PROGRESS: "IN_PROGRESS",
  WINNER_X: "WINNER_X",
  WINNER_O: "WINNER_O",
  DRAW: "DRAW",
});

class InvalidMoveError extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidMoveError";
  }
}

class Player {
  constructor(name, symbol) {
    if (symbol !== Symbol.X && symbol !== Symbol.O) {
      throw new Error("Player must have X or O symbol");
    }
    this._name = name;
    this._symbol = symbol;
  }
  get name() { return this._name; }
  get symbol() { return this._symbol; }
}

class Cell {
  constructor() {
    this._symbol = Symbol.EMPTY;
  }
  getSymbol() { return this._symbol; }
  setSymbol(symbol) { this._symbol = symbol; }
  isEmpty() { return this._symbol === Symbol.EMPTY; }
}

class Board {
  constructor(size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error("Board size must be a positive integer");
    }
    this._size = size;
    this._grid = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => new Cell())
    );
  }

  placeSymbol(row, col, symbol) {
    // TODO: validate position, reject occupied cell, then place the symbol.
  }

  isCellEmpty(row, col) {
    // TODO: validate position and report whether the cell is empty.
    return false;
  }

  isFull() {
    // TODO: return true when no cell is empty.
    return false;
  }

  getCell(row, col) {
    this._validatePosition(row, col);
    return this._grid[row][col];
  }

  getSize() { return this._size; }

  _validatePosition(row, col) {
    if (row < 0 || row >= this._size || col < 0 || col >= this._size) {
      throw new InvalidMoveError(
        "Position (" + row + ", " + col + ") is out of bounds"
      );
    }
  }
}

class Game {
  constructor(player1, player2, boardSize = 3) {
    if (player1.symbol === player2.symbol) {
      throw new Error("Players must use different symbols");
    }
    this._board = new Board(boardSize);
    this._players = [player1, player2];
    this._currentIndex = 0;
    this._status = GameStatus.IN_PROGRESS;
  }

  makeMove(row, col) {
    // TODO:
    // 1. Reject if the game is already over.
    // 2. Reject if the target cell is occupied.
    // 3. Place the current player's symbol.
    // 4. Check win; set WINNER status and stop.
    // 5. Check draw; set DRAW and stop.
    // 6. Otherwise switch to the other player.
  }

  _checkWin(row, col, symbol) {
    // TODO: check the move's row, column and relevant diagonals.
    return false;
  }

  getBoard() { return this._board; }
  getCurrentPlayer() { return this._players[this._currentIndex]; }
  getStatus() { return this._status; }

  getWinner() {
    // TODO: map winning status to the matching player, or return null.
    return null;
  }
}`,
  testCode: `test("initial game state and turn order", () => {
  const alice = new Player("Alice", Symbol.X);
  const bob = new Player("Bob", Symbol.O);
  const game = new Game(alice, bob, 3);
  assertEqual(game.getStatus(), GameStatus.IN_PROGRESS);
  assertEqual(game.getCurrentPlayer().name, "Alice");
  assertEqual(game.getWinner(), null);
  game.makeMove(0, 0);
  assertEqual(game.getCurrentPlayer().name, "Bob");
});

test("board placement, emptiness, and bounds", () => {
  const board = new Board(3);
  assertTrue(board.isCellEmpty(0, 0));
  board.placeSymbol(0, 0, Symbol.X);
  assertEqual(board.getCell(0, 0).getSymbol(), Symbol.X);
  assertEqual(board.isCellEmpty(0, 0), false);
  assertThrows(() => board.placeSymbol(0, 0, Symbol.O), InvalidMoveError);
  assertThrows(() => board.placeSymbol(3, 0, Symbol.O), InvalidMoveError);
  assertThrows(() => board.isCellEmpty(-1, 0), InvalidMoveError);
});

test("board reports full only when every cell is occupied", () => {
  const board = new Board(2);
  board.placeSymbol(0, 0, Symbol.X);
  board.placeSymbol(0, 1, Symbol.O);
  board.placeSymbol(1, 0, Symbol.O);
  assertEqual(board.isFull(), false);
  board.placeSymbol(1, 1, Symbol.X);
  assertEqual(board.isFull(), true);
});

test("Alice wins on the top row and game stops", () => {
  const alice = new Player("Alice", Symbol.X);
  const bob = new Player("Bob", Symbol.O);
  const game = new Game(alice, bob, 3);
  game.makeMove(0, 0);
  game.makeMove(1, 0);
  game.makeMove(0, 1);
  game.makeMove(1, 1);
  game.makeMove(0, 2);
  assertEqual(game.getStatus(), GameStatus.WINNER_X);
  assertEqual(game.getWinner().name, "Alice");
  assertThrows(() => game.makeMove(2, 2), InvalidMoveError);
});

test("Bob wins on a column", () => {
  const alice = new Player("Alice", Symbol.X);
  const bob = new Player("Bob", Symbol.O);
  const game = new Game(alice, bob, 3);
  game.makeMove(0, 0);
  game.makeMove(0, 1);
  game.makeMove(1, 0);
  game.makeMove(1, 1);
  game.makeMove(2, 2);
  game.makeMove(2, 1);
  assertEqual(game.getStatus(), GameStatus.WINNER_O);
  assertEqual(game.getWinner().name, "Bob");
});

test("diagonal win is detected", () => {
  const alice = new Player("Alice", Symbol.X);
  const bob = new Player("Bob", Symbol.O);
  const game = new Game(alice, bob, 3);
  game.makeMove(0, 2);
  game.makeMove(0, 0);
  game.makeMove(1, 1);
  game.makeMove(0, 1);
  game.makeMove(2, 0);
  assertEqual(game.getStatus(), GameStatus.WINNER_X);
  assertEqual(game.getWinner().name, "Alice");
});

test("full board without a line is a draw", () => {
  const alice = new Player("Alice", Symbol.X);
  const bob = new Player("Bob", Symbol.O);
  const game = new Game(alice, bob, 3);
  const moves = [
    [0, 0], [0, 1], [0, 2],
    [1, 1], [1, 0], [1, 2],
    [2, 1], [2, 0], [2, 2],
  ];
  for (const [r, c] of moves) game.makeMove(r, c);
  assertEqual(game.getStatus(), GameStatus.DRAW);
  assertEqual(game.getWinner(), null);
  assertThrows(() => game.makeMove(2, 2), InvalidMoveError);
});

test("occupied cell and out-of-bounds moves are rejected", () => {
  const alice = new Player("Alice", Symbol.X);
  const bob = new Player("Bob", Symbol.O);
  const game = new Game(alice, bob, 3);
  game.makeMove(0, 0);
  assertThrows(() => game.makeMove(0, 0), InvalidMoveError);
  assertThrows(() => game.makeMove(3, 3), InvalidMoveError);
  assertEqual(game.getCurrentPlayer().name, "Bob");
  assertEqual(game.getStatus(), GameStatus.IN_PROGRESS);
});`,
  solutionCode: `const Symbol = Object.freeze({ X: "X", O: "O", EMPTY: "_" });

const GameStatus = Object.freeze({
  IN_PROGRESS: "IN_PROGRESS",
  WINNER_X: "WINNER_X",
  WINNER_O: "WINNER_O",
  DRAW: "DRAW",
});

class InvalidMoveError extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidMoveError";
  }
}

class Player {
  constructor(name, symbol) {
    if (symbol !== Symbol.X && symbol !== Symbol.O) {
      throw new Error("Player must have X or O symbol");
    }
    this._name = name;
    this._symbol = symbol;
  }
  get name() { return this._name; }
  get symbol() { return this._symbol; }
}

class Cell {
  constructor() {
    this._symbol = Symbol.EMPTY;
  }
  getSymbol() { return this._symbol; }
  setSymbol(symbol) { this._symbol = symbol; }
  isEmpty() { return this._symbol === Symbol.EMPTY; }
}

class Board {
  constructor(size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error("Board size must be a positive integer");
    }
    this._size = size;
    this._grid = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => new Cell())
    );
  }

  placeSymbol(row, col, symbol) {
    this._validatePosition(row, col);
    const cell = this._grid[row][col];
    if (!cell.isEmpty()) {
      throw new InvalidMoveError(
        "Cell (" + row + ", " + col + ") is already occupied"
      );
    }
    cell.setSymbol(symbol);
  }

  isCellEmpty(row, col) {
    this._validatePosition(row, col);
    return this._grid[row][col].isEmpty();
  }

  isFull() {
    for (let row = 0; row < this._size; row++) {
      for (let col = 0; col < this._size; col++) {
        if (this._grid[row][col].isEmpty()) return false;
      }
    }
    return true;
  }

  getCell(row, col) {
    this._validatePosition(row, col);
    return this._grid[row][col];
  }

  getSize() { return this._size; }

  _validatePosition(row, col) {
    if (row < 0 || row >= this._size || col < 0 || col >= this._size) {
      throw new InvalidMoveError(
        "Position (" + row + ", " + col + ") is out of bounds"
      );
    }
  }
}

class Game {
  constructor(player1, player2, boardSize = 3) {
    if (player1.symbol === player2.symbol) {
      throw new Error("Players must use different symbols");
    }
    this._board = new Board(boardSize);
    this._players = [player1, player2];
    this._currentIndex = 0;
    this._status = GameStatus.IN_PROGRESS;
  }

  makeMove(row, col) {
    if (this._status !== GameStatus.IN_PROGRESS) {
      throw new InvalidMoveError("Game is already over");
    }
    if (!this._board.isCellEmpty(row, col)) {
      throw new InvalidMoveError(
        "Cell (" + row + ", " + col + ") is already occupied"
      );
    }
    const player = this.getCurrentPlayer();
    this._board.placeSymbol(row, col, player.symbol);

    if (this._checkWin(row, col, player.symbol)) {
      this._status =
        player.symbol === Symbol.X ? GameStatus.WINNER_X : GameStatus.WINNER_O;
      return;
    }
    if (this._board.isFull()) {
      this._status = GameStatus.DRAW;
      return;
    }
    this._currentIndex = 1 - this._currentIndex;
  }

  _checkWin(row, col, symbol) {
    const size = this._board.getSize();
    let rowCount = 0;
    let colCount = 0;
    let diagCount = 0;
    let antiDiagCount = 0;

    for (let i = 0; i < size; i++) {
      if (this._board.getCell(row, i).getSymbol() === symbol) rowCount++;
      if (this._board.getCell(i, col).getSymbol() === symbol) colCount++;
      if (this._board.getCell(i, i).getSymbol() === symbol) diagCount++;
      if (this._board.getCell(i, size - 1 - i).getSymbol() === symbol) {
        antiDiagCount++;
      }
    }

    if (rowCount === size || colCount === size) return true;
    if (row === col && diagCount === size) return true;
    if (row + col === size - 1 && antiDiagCount === size) return true;
    return false;
  }

  getBoard() { return this._board; }
  getCurrentPlayer() { return this._players[this._currentIndex]; }
  getStatus() { return this._status; }

  getWinner() {
    if (this._status === GameStatus.WINNER_X) {
      return this._players.find((p) => p.symbol === Symbol.X) ?? null;
    }
    if (this._status === GameStatus.WINNER_O) {
      return this._players.find((p) => p.symbol === Symbol.O) ?? null;
    }
    return null;
  }
}`,
};
