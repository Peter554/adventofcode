import Denque from "denque";
import FlatQueue from "flatqueue";
import { map, pipe, product, sum, zip } from "remeda";

import { HashMap } from "../utils/hashMap";
import { HashSet, ReadonlyHashSet } from "../utils/hashSet";
import { Point } from "../utils/point";

export const part1 = (input: string): number =>
  pipe(input, parseInput, map(minimumInstructionCount), product());

export const part2 = (input: string): number =>
  pipe(input, parseInput, map(minimumInstructionCountWithBroadcast), product());

const parseInput = (input: string): Region[] => {
  const regions: Region[] = [];
  for (const rawRegion of input.trim().split("\n\n")) {
    const crystals = new HashSet<Point>();
    const robotStartPositions = new Array<Point>();
    const shelters = new Array<Point>();
    for (const [y, line] of rawRegion.trim().split("\n").entries()) {
      for (const [x, char] of line.split("").entries()) {
        if (char === ".") continue;
        if (char === "#") crystals.add(new Point(x, y));
        if (char === "@") robotStartPositions.push(new Point(x, y));
        if (char === "S") shelters.push(new Point(x, y));
      }
    }
    regions.push(new Region(crystals, robotStartPositions, shelters));
  }
  return regions;
};

class Region {
  public readonly crystals: ReadonlyHashSet<Point>;
  // Array such that robotStartPositions[i] corresponds with shelters[i]
  public readonly robotStartPositions: ReadonlyArray<Point>;
  public readonly shelters: ReadonlyArray<Point>;

  constructor(
    crystals: Iterable<Point>,
    robotStartPositions: Iterable<Point>,
    shelters: Iterable<Point>,
  ) {
    this.crystals = new HashSet(crystals);
    this.robotStartPositions = [...robotStartPositions];
    this.shelters = [...shelters];
  }
}

const minimumInstructionCount = (region: Region): number =>
  pipe(
    region.robotStartPositions,
    zip(region.shelters),
    map(([startPosition, shelter]) =>
      shortestPathToShelter(region, startPosition, shelter),
    ),
    sum(),
  );

const shortestPathToShelter = (
  region: Region,
  startPosition: Point,
  shelter: Point,
): number => {
  return distancesFrom(region, startPosition).get(shelter)!;
};

const distancesFrom = (region: Region, from: Point): HashMap<Point, number> => {
  const distances = new HashMap<Point, number>([[from, 0]]);
  const queue = new Denque<Point>([from]);
  while (queue.length > 0) {
    const p = queue.shift()!;
    for (const np of getNeighbors(p)) {
      if (distances.has(np)) continue;
      if (region.crystals.has(np)) continue;
      distances.set(np, distances.get(p)! + 1);
      queue.push(np);
    }
  }
  return distances;
};

const minimumInstructionCountWithBroadcast = (region: Region): number => {
  const startPositions = new RobotPositions(region.robotStartPositions);

  const shelterDistanceMaps = region.shelters.map((s) =>
    distancesFrom(region, s),
  );

  // A* heuristic
  // Admissibile since the remaining distance must be at least the max
  // of the distances from each robot to its shelter.
  const heuristic = (ps: RobotPositions): number => {
    const distancesToShelters = ps.positions.map((p, idx) =>
      shelterDistanceMaps[idx]!.get(p)!,
    );
    return Math.max(...distancesToShelters);
  };

  const shortestDistances = new HashMap<RobotPositions, number>([
    [startPositions, 0],
  ]);
  const queue = new FlatQueue<[number, RobotPositions]>();
  queue.push([0, startPositions], heuristic(startPositions));
  while (queue.length > 0) {
    const [d, ps] = queue.pop()!;

    if (d > shortestDistances.get(ps)!)
      // Stale entry
      continue;

    if (ps.positions.every((p, idx) => p.equal(region.shelters[idx]!)))
      // All robots reached shelter!
      return d;

    for (const delta of getNeighborDeltas()) {
      const nextPs = ps.tryToMove(delta, region.crystals);
      if (d + 1 < (shortestDistances.get(nextPs) ?? Infinity)) {
        // Shortest distance found so far, add it to the map
        shortestDistances.set(nextPs, d + 1);
        queue.push([d + 1, nextPs], d + 1 + heuristic(nextPs));
      }
    }
  }
  throw new Error("Failed to reach shelter!");
};

class RobotPositions {
  constructor(public readonly positions: ReadonlyArray<Point>) {}

  hash(): string {
    return this.positions.map((p) => p.hash()).join(",");
  }

  tryToMove(delta: Point, crystals: ReadonlyHashSet<Point>): RobotPositions {
    const newPositions = this.positions.map((p) =>
      crystals.has(p.add(delta)) ? p : p.add(delta),
    );
    return new RobotPositions(newPositions);
  }
}

const getNeighborDeltas = (): Point[] => [
  new Point(-1, 0),
  new Point(1, 0),
  new Point(0, -1),
  new Point(0, 1),
];

const getNeighbors = (p: Point): Point[] =>
  getNeighborDeltas().map((delta) => p.add(delta));
