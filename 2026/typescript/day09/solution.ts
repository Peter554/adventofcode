import { assert } from "../utils/assert";
import { HashMap, ReadonlyHashMap } from "../utils/hashMap";
import { HashSet } from "../utils/hashSet";
import { Point } from "../utils/point";

export const part1 = (input: string): number => {
  const mainboard = parseInput(input);
  return fix(mainboard).printTime();
};

export const part2 = (input: string): number => {
  let mainboard = parseInput(input);
  return fixCompletely(mainboard).printTime();
};

enum Direction {
  Up,
  Down,
  Left,
  Right,
}

const CHAR_TO_CONNECTIONS: Record<string, ReadonlySet<Direction>> = {
  "|": new Set([Direction.Up, Direction.Down]),
  "-": new Set([Direction.Left, Direction.Right]),
  // y increasing downward
  F: new Set([Direction.Down, Direction.Right]),
  "7": new Set([Direction.Down, Direction.Left]),
  L: new Set([Direction.Up, Direction.Right]),
  J: new Set([Direction.Up, Direction.Left]),
};

const BASE_PRINT_TIMES: Record<string, number> = {
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13,
};

const ALL_CONNECTIONS: ReadonlySet<Direction> = new Set([
  Direction.Up,
  Direction.Down,
  Direction.Left,
  Direction.Right,
]);

class Contradiction extends Error {}

class Mainboard {
  constructor(
    public readonly board: ReadonlyHashMap<Point, Trace | Obstacle>,
  ) {}

  clone(): Mainboard {
    const newBoard = new HashMap<Point, Trace | Obstacle>();
    for (const [p, trace] of this.board) {
      newBoard.set(p, trace.clone());
    }
    return new Mainboard(newBoard);
  }

  tracePositions(): HashSet<Point> {
    const tracePositions = new HashSet<Point>();
    for (const [p, trace] of this.board) {
      if (trace instanceof Trace) {
        tracePositions.add(p);
      }
    }
    return tracePositions;
  }

  damagedTracePositions(): HashSet<Point> {
    const damagedTracePositions = new HashSet<Point>();
    for (const [p, trace] of this.board) {
      if (trace instanceof Trace && trace.isDamaged()) {
        damagedTracePositions.add(p);
      }
    }
    return damagedTracePositions;
  }

  isDamaged(): boolean {
    return this.damagedTracePositions().size > 0;
  }

  /**
   * Counts the closed loops of finished traces.
   * Open chains (ending at an obstacle, the edge, a damaged trace or a
   * non-reciprocated connection) are not counted.
   */
  countLoops(): number {
    const seen = new HashSet<Point>();
    let loops = 0;

    for (const [start, startTrace] of this.board) {
      if (!(startTrace instanceof Trace) || startTrace.isDamaged()) continue;
      if (seen.has(start)) continue;

      let position = start;
      let direction = startTrace.connections.values().next().value as Direction;

      while (true) {
        seen.add(position);
        const nextPosition = moveInDirection(position, direction);
        const nextTrace = this.board.get(nextPosition);
        if (!(nextTrace instanceof Trace) || nextTrace.isDamaged()) break;
        if (!nextTrace.connections.has(oppositeDirection(direction))) break;
        if (nextPosition.equal(start)) {
          loops += 1;
          break;
        }
        direction = nextTrace.connections
          .difference(new Set([oppositeDirection(direction)]))
          .values()
          .next().value as Direction;
        position = nextPosition;
      }
    }

    return loops;
  }

  printTime(): number {
    let printTime = 0;
    for (const [p, trace] of this.board) {
      if (trace instanceof Obstacle) continue;
      if (trace.isDamaged()) continue;
      const base = BASE_PRINT_TIMES[trace.toString()];
      assert(base !== undefined);
      printTime += base * (1 + p.y + 1000 * p.x);
    }
    return printTime;
  }
}

class Obstacle {
  clone(): Obstacle {
    return new Obstacle();
  }

  toString(): string {
    return "#";
  }
}

class Trace {
  private readonly _connections: Set<Direction>;

  constructor(connections?: Iterable<Direction>) {
    this._connections = new Set();
    this.addConnections(connections ?? []);
  }

  clone(): Trace {
    return new Trace(this._connections);
  }

  addConnections(connections: Iterable<Direction>): void {
    for (const d of connections) {
      if (!this._connections.has(d) && this._connections.size == 2) {
        throw new Contradiction("Trace cannot have more than 2 connections");
      }
      this._connections.add(d);
    }
  }

  get connections(): ReadonlySet<Direction> {
    return this._connections;
  }

  isDamaged(): boolean {
    return this._connections.size < 2;
  }

  toString(): string {
    if (this.isDamaged()) return ".";
    for (const c of ["|", "-", "F", "7", "L", "J"]) {
      const expectedConnections = CHAR_TO_CONNECTIONS[c];
      assert(expectedConnections !== undefined);
      if (this._connections.symmetricDifference(expectedConnections).size === 0)
        return c;
    }
    throw new Error("Trace has invalid connections");
  }
}

const parseInput = (input: string): Mainboard => {
  const board = new HashMap(
    input
      .trim()
      .split("\n")
      .flatMap((line, y) =>
        line.split("").map((c, x): [Point, Trace | Obstacle] => {
          if (c === "#") return [new Point(x, y), new Obstacle()];
          const trace = new Trace(CHAR_TO_CONNECTIONS[c]);
          return [new Point(x, y), trace];
        }),
      ),
  );
  return new Mainboard(board);
};

const getNeighbours = (p: Point): [Direction, Point][] => [
  [Direction.Up, new Point(p.x, p.y - 1)], // "Up" corresponds to decreasing y
  [Direction.Down, new Point(p.x, p.y + 1)],
  [Direction.Left, new Point(p.x - 1, p.y)],
  [Direction.Right, new Point(p.x + 1, p.y)],
];

const oppositeDirection = (d: Direction): Direction => {
  switch (d) {
    case Direction.Up:
      return Direction.Down;
    case Direction.Down:
      return Direction.Up;
    case Direction.Left:
      return Direction.Right;
    case Direction.Right:
      return Direction.Left;
  }
};

const fix = (
  board: Mainboard,
  avoidPrematureLoops: boolean = false,
): Mainboard => {
  board = board.clone(); // Don't mutate the input board

  const damagedTracePositions = board.damagedTracePositions();
  const totalTraces = board.tracePositions().size;

  while (true) {
    let progress = false;
    for (const p of damagedTracePositions) {
      const trace = board.board.get(p);
      assert(trace !== undefined);
      assert(trace instanceof Trace);

      let missingConnectionCount = 2 - trace.connections.size;

      // Look for certain connections.
      // These can be added immediately.
      for (const [nd, np] of getNeighbours(p)) {
        if (trace.connections.has(nd)) continue; // Already connected to this neighbour.

        const neighbourTrace = board.board.get(np);

        if (
          neighbourTrace instanceof Trace &&
          neighbourTrace.connections.has(oppositeDirection(nd))
        ) {
          trace.addConnections([nd]);
          progress = true;
          missingConnectionCount -= 1;
        }
      }

      // Look for impossible connections.
      const impossibleConnections = new Set<Direction>();
      for (const [nd, np] of getNeighbours(p)) {
        if (trace.connections.has(nd)) continue; // Already connected to this neighbour.

        const neighbourTrace = board.board.get(np);
        if (neighbourTrace === undefined || neighbourTrace instanceof Obstacle)
          // Outside grid, or an obstacle.
          impossibleConnections.add(nd);
        else if (!neighbourTrace.isDamaged()) {
          // Neighbour is not damaged, and is not connected
          // to this trace (else we would have found a certain connection above).
          impossibleConnections.add(nd);
        } else if (
          avoidPrematureLoops &&
          trace.connections.size === 1 &&
          neighbourTrace.connections.size === 1
        ) {
          // Both tiles are ends of a path. Joining the two ends of the same path
          // would close a loop; that is only allowed if it covers every trace.
          const [existingConnection] = trace.connections;
          const { end, length } = walkChain(board, p, existingConnection!);
          if (end.equal(np) && length < totalTraces)
            impossibleConnections.add(nd);
        }
      }
      const maybeConnections = ALL_CONNECTIONS.difference(
        trace.connections,
      ).difference(impossibleConnections);
      if (
        missingConnectionCount > 0 &&
        maybeConnections.size === missingConnectionCount
      ) {
        trace.addConnections(maybeConnections);
        progress = true;
      }
      if (maybeConnections.size < missingConnectionCount)
        throw new Contradiction("Trace has too few possible connections");

      if (!trace.isDamaged()) {
        damagedTracePositions.delete(p);
      }
    }
    if (!progress) return board;
  }
};

const fixCompletely = (board: Mainboard, lastGuess?: Point): Mainboard => {
  // Fix what we can.
  // fix() copies the board (does not mutate its input).
  board = fix(board, true);

  const loops = board.countLoops();

  // Any closed loop must cover every trace, so two loops is always wrong.
  if (loops > 1) throw new Contradiction("Multiple loops");

  if (!board.isDamaged()) {
    if (loops !== 1) throw new Contradiction("Not a single loop");
    return board;
  }

  // Still damaged traces. We need to guess and backtrack.

  // Branch on the damaged tile closest to the previous guess, so that
  // consecutive guesses interact and mistakes are found sooner.
  let positionToGuess = positionOfClosestDamagedTrace(
    board,
    lastGuess ?? new Point(0, 0),
  );
  assert(positionToGuess !== undefined);

  for (const connections of getConnectionsToGuess(board, positionToGuess)) {
    const boardToGuessOn = board.clone();
    const traceToGuess = boardToGuessOn.board.get(positionToGuess);
    assert(traceToGuess instanceof Trace);
    try {
      traceToGuess.addConnections(connections);
      return fixCompletely(boardToGuessOn, positionToGuess);
    } catch (e) {
      if (e instanceof Contradiction) {
        // This guess was wrong. Try the next one.
        continue;
      } else throw e;
    }
  }

  throw new Contradiction("All guesses failed");
};

const moveInDirection = (p: Point, d: Direction): Point => {
  switch (d) {
    case Direction.Up:
      return new Point(p.x, p.y - 1);
    case Direction.Down:
      return new Point(p.x, p.y + 1);
    case Direction.Left:
      return new Point(p.x - 1, p.y);
    case Direction.Right:
      return new Point(p.x + 1, p.y);
  }
};

/**
 * Follows the chain of connected traces from p in direction d, until reaching a
 * tile with no further connection (the open end of the path).
 * `length` counts the tiles from p to the end, inclusive.
 */
const walkChain = (
  board: Mainboard,
  p: Point,
  d: Direction,
): { end: Point; length: number } => {
  let position = moveInDirection(p, d);
  let direction = d;
  let length = 2;
  while (true) {
    const trace = board.board.get(position);
    if (!(trace instanceof Trace)) return { end: position, length };
    const onward = [...trace.connections].filter(
      (c) => c !== oppositeDirection(direction),
    );
    if (onward.length !== 1) return { end: position, length };
    direction = onward[0]!;
    const next = moveInDirection(position, direction);
    if (next.equal(p)) return { end: p, length };
    position = next;
    length += 1;
  }
};

const getConnectionsToGuess = (
  board: Mainboard,
  p: Point,
): ReadonlySet<Direction>[] => {
  const trace = board.board.get(p);
  assert(trace instanceof Trace);

  // Directions this tile could connect to, and those where the neighbour
  // already points at us (so we must connect back).
  const possibleConnections = new Set<Direction>();
  const requiredConnections = new Set<Direction>();
  for (const [nd, np] of getNeighbours(p)) {
    const neighbour = board.board.get(np);
    if (!(neighbour instanceof Trace)) continue; // Off-grid or obstacle.
    if (neighbour.connections.has(oppositeDirection(nd))) {
      possibleConnections.add(nd);
      requiredConnections.add(nd);
    } else if (neighbour.isDamaged()) {
      possibleConnections.add(nd);
    }
  }

  return Object.values(CHAR_TO_CONNECTIONS).filter(
    (candidate) =>
      // Every one of the existing trace connections must be in the candidate.
      [...trace.connections].every((d) => candidate.has(d)) &&
      // Every candidate connection must be possible.
      [...candidate].every((d) => possibleConnections.has(d)) &&
      // Every required connection must be in the candidate.
      [...requiredConnections].every((d) => candidate.has(d)),
  );
};

const positionOfClosestDamagedTrace = (
  board: Mainboard,
  p: Point,
): Point | undefined => {
  let positionToGuess: Point | undefined;
  let bestDistance = Infinity;
  for (const candidatePositionToGuess of board.damagedTracePositions()) {
    const distance = p ? candidatePositionToGuess.manhattanDistance(p) : 0;
    if (positionToGuess === undefined || distance < bestDistance) {
      positionToGuess = candidatePositionToGuess;
      bestDistance = distance;
    }
  }
  return positionToGuess;
};
