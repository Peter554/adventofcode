import FlatQueue from "flatqueue";

import { HashMap } from "../utils/hashMap";
import { HashSet } from "../utils/hashSet";
import { Point } from "../utils/point";

// [Note: Input special properties]
//
// At the mundane level, each room has connections between certain sides.
// e.g. J r v have no connections, B T q connect only left to right, ...
//
// At level-1 all the off-middle entrances lead to dead ends and
// the room has the same connection structure as the corresponding mundane room.
// e.g. again J r v have no connections, B T q connect only left to right, ...
//
// This self-similar structure implies that the structure will be the same at all levels
// => all off-middle entrances are dead ends
// => again J r v have no connections, B T q connect only left to right, ...

export const part1 = (input: string, expansions: number): number => {
  const rooms = parseInput(input);
  return costToMove(
    new Move("T", expansions, RoomSide.Left, RoomSide.Right),
    rooms,
    new HashMap(),
  );
};

type Room = {
  name: string;
  recursive: HashMap<Point, string>;
  mundane: HashSet<Point>;
};

const parseInput = (input: string): Map<string, Room> => {
  const rooms = new Map<string, Room>();

  for (const block of input.trim().split("\n\n\n")) {
    const blockParts = block.trim().split("\n\n");

    let s = blockParts.shift()!;
    const room = s.split('"')[1]!;

    s = blockParts.shift()!;
    const recursive = new HashMap<Point, string>();
    for (const [y, line] of s.split("\n").entries()) {
      for (const [x, c] of line.split("").entries()) {
        recursive.set(new Point(x, y), c);
      }
    }

    s = blockParts.shift()!;
    const mundane = new HashSet<Point>();
    for (const [y, line] of s.split("\n").entries()) {
      for (const [x, c] of line.split("").entries()) {
        if (c === "#") continue;
        mundane.add(new Point(x, y));
      }
    }

    rooms.set(room, { name: room, recursive, mundane });
  }

  return rooms;
};

enum RoomSide {
  Left,
  Top,
  Right,
  Bottom,
}

class Move {
  constructor(
    public readonly room: string,
    public readonly level: number,
    public readonly fromSide: RoomSide,
    public readonly toSide: RoomSide,
  ) {}

  hash(): string {
    return `${this.room}:${this.level}:${this.fromSide}:${this.toSide}`;
  }
}

const costToMove = (
  move: Move,
  rooms: Map<string, Room>,
  cache: HashMap<Move, number>,
): number => {
  if (move.fromSide == move.toSide) return 0;

  if (cache.has(move)) {
    return cache.get(move)!;
  }

  if (move.level === 0) {
    const cost = shortestPathMundane(move, rooms);
    cache.set(move, cost);
    return cost;
  } else {
    const cost = shortestPathRecursive(move, rooms, cache);
    cache.set(move, cost);
    return cost;
  }
};

const shortestPathMundane = (move: Move, rooms: Map<string, Room>): number => {
  const room = rooms.get(move.room)!;
  const map = room.mundane;

  // See [Note: Input special properties]
  const startPoint = getSideMiddlePoint(map, move.fromSide);
  const goalPoint = getSideMiddlePoint(map, move.toSide);

  const queue = new FlatQueue<[number, Point]>();
  queue.push([0, startPoint], 0);
  const distances = new HashMap<Point, number>([[startPoint, 0]]);
  while (queue.length > 0) {
    const [distance, point] = queue.pop()!;

    // Stale entry
    if (distance > distances.get(point)!) continue;

    // Reached the goal!
    if (point.equal(goalPoint)) return distance;

    for (const neighbourPoint of getNeighbourPoints(point)) {
      if (!map.has(neighbourPoint)) continue;
      if (distance + 1 < (distances.get(neighbourPoint) ?? Infinity)) {
        // New shortest distance!
        distances.set(neighbourPoint, distance + 1);
        queue.push([distance + 1, neighbourPoint], distance + 1);
      }
    }
  }

  return Infinity;
};

const NEIGHBOUR_DELTAS: Point[] = [
  new Point(-1, 0),
  new Point(0, -1),
  new Point(1, 0),
  new Point(0, 1),
];

const getNeighbourPoints = (p: Point): Point[] =>
  NEIGHBOUR_DELTAS.map((delta) => p.add(delta));

class Position {
  constructor(
    public readonly point: Point,
    public readonly side: RoomSide,
  ) {}

  hash(): string {
    return `${this.point.hash()}:${this.side}`;
  }

  equal(other: Position): boolean {
    return this.point.equal(other.point) && this.side === other.side;
  }
}

const shortestPathRecursive = (
  move: Move,
  rooms: Map<string, Room>,
  costToMoveCache: HashMap<Move, number>,
): number => {
  const map = rooms.get(move.room)!.recursive;

  // See [Note: Input special properties]
  const startPoint = getSideMiddlePoint(map, move.fromSide);
  const goalPoint = getSideMiddlePoint(map, move.toSide);

  const startPosition = new Position(startPoint, move.fromSide);
  const goalPosition = new Position(goalPoint, move.toSide);

  const queue = new FlatQueue<[number, Position]>();
  queue.push([0, startPosition], 0);
  const distances = new HashMap<Position, number>([[startPosition, 0]]);
  while (queue.length > 0) {
    const [distance, position] = queue.pop()!;

    // Stale entry
    if (distance > distances.get(position)!) continue;

    // Reached the goal!
    if (position.equal(goalPosition)) return distance;

    for (const neighbourPosition of getNeighbourPositions(position)) {
      if (!map.has(neighbourPosition.point)) continue;

      const distanceToNeighbour =
        distance +
        (neighbourPosition.point.equal(position.point)
          ? costToMove(
              new Move(
                map.get(position.point)!,
                move.level - 1,
                position.side,
                neighbourPosition.side,
              ),
              rooms,
              costToMoveCache,
            )
          : 1);

      if (
        distanceToNeighbour < (distances.get(neighbourPosition) ?? Infinity)
      ) {
        // New shortest distance to neighbour!
        distances.set(neighbourPosition, distanceToNeighbour);
        queue.push(
          [distanceToNeighbour, neighbourPosition],
          distanceToNeighbour,
        );
      }
    }
  }

  return Infinity;
};

const getSideMiddlePoint = (
  map: HashMap<Point, string> | HashSet<Point>,
  side: RoomSide,
): Point => {
  const minX = Math.min(...map.keys().map((p) => p.x));
  const maxX = Math.max(...map.keys().map((p) => p.x));
  const minY = Math.min(...map.keys().map((p) => p.y));
  const maxY = Math.max(...map.keys().map((p) => p.y));
  switch (side) {
    case RoomSide.Left:
      return new Point(minX, Math.floor((minY + maxY) / 2));
    case RoomSide.Top:
      return new Point(Math.floor((minX + maxX) / 2), minY);
    case RoomSide.Right:
      return new Point(maxX, Math.floor((minY + maxY) / 2));
    case RoomSide.Bottom:
      return new Point(Math.floor((minX + maxX) / 2), maxY);
  }
};

const POSITION_DELTAS: [RoomSide, Point][] = [
  [RoomSide.Left, new Point(-1, 0)],
  [RoomSide.Top, new Point(0, -1)],
  [RoomSide.Right, new Point(1, 0)],
  [RoomSide.Bottom, new Point(0, 1)],
];

const getNeighbourPositions = (position: Position): Position[] => {
  const neighbours: Position[] = [];
  for (const [side, delta] of POSITION_DELTAS) {
    if (side === position.side) {
      neighbours.push(
        new Position(position.point.add(delta), oppositeSide(position.side)),
      );
    } else {
      neighbours.push(new Position(position.point, side));
    }
  }
  return neighbours;
};

const oppositeSide = (side: RoomSide): RoomSide => {
  switch (side) {
    case RoomSide.Left:
      return RoomSide.Right;
    case RoomSide.Top:
      return RoomSide.Bottom;
    case RoomSide.Right:
      return RoomSide.Left;
    case RoomSide.Bottom:
      return RoomSide.Top;
  }
};
