import Denque from "denque";
import { filter, map, pipe, range } from "remeda";

import { HashMap } from "../utils/hashMap";
import { Point } from "../utils/point";

const ANCHORS: [number, Point][] = [
  [1, new Point(47, 30)],
  [2, new Point(29, 59)],
  [3, new Point(56, 35)],
];

export const part1 = (input: string): number =>
  pipe(input, parseInput, assembleGrid, (grid) => grid.get(new Point(0, 0))!);

export const part2 = (input: string): Point =>
  pipe(input, parseInput, assembleGrid, find2026);

// Node => Neighbours
type Graph = Map<number, Set<number>>;

const parseInput = (input: string): Graph =>
  input
    .trim()
    .split("\n")
    .reduce((g, line) => {
      const fromNode = Number(line.split("-")[0]!);
      for (const toNode of line.split("-")[1]!.split(",").map(Number)) {
        g.set(fromNode, (g.get(fromNode) ?? new Set()).add(toNode));
        // Graph is undirected.
        g.set(toNode, (g.get(toNode) ?? new Set()).add(fromNode));
      }
      return g;
    }, new Map<number, Set<number>>());

// Coordinate => Node
type Grid = HashMap<Point, number>;

const assembleGrid = (graph: Graph): Grid => {
  const width = Math.sqrt(graph.size) - 1;
  const corners = findCorners(graph);

  const c1 = corners[0]!;
  const c1DistanceMap = computeDistanceMap(graph, c1);
  const c2 =
    // Make sure we have an adjacent corner, not the opposite one.
    c1DistanceMap.get(corners[1]!) === width ? corners[1]! : corners[2]!;
  const c2DistanceMap = computeDistanceMap(graph, c2);

  const grid = new HashMap<Point, number>();
  // Put the corners at (-W/2,-W/2) and (W/2,-W/2)
  // so that the grid is centered around (0,0).
  grid.set(new Point(-width / 2, -width / 2), c1);
  grid.set(new Point(width / 2, -width / 2), c2);

  for (const node of graph.keys()) {
    const d1 = c1DistanceMap.get(node)!;
    const d2 = c2DistanceMap.get(node)!;
    // (x, y) can be determined from d1 and d2.
    // Draw a diagram!
    // Write d1 in terms of (x, y) and W, same for d2, then solve for (x, y).
    const x = (d1 - d2) / 2;
    const y = (d1 + d2 - 2 * width) / 2;
    grid.set(new Point(x, y), node);
  }

  return grid;
};

const findCorners = (graph: Graph): number[] =>
  pipe(
    [...graph],
    filter(([, edges]) => edges.size === 2),
    map(([node]) => node),
  );

type DistanceMap = Map<number, number>;

const computeDistanceMap = (graph: Graph, fromNode: number): DistanceMap => {
  // BFS
  const distances = new Map<number, number>([[fromNode, 0]]);
  const queue = new Denque([fromNode]);
  while (queue.length > 0) {
    const node = queue.shift()!;
    for (const neighbour of graph.get(node)!) {
      if (distances.has(neighbour)) continue;
      distances.set(neighbour, distances.get(node)! + 1);
      queue.push(neighbour);
    }
  }
  return distances;
};

const find2026 = (grid: Grid): Point => {
  // Try 8 possible orientations of the grid (4 rotations, each with and without reflection).
  for (const _ of range(0, 2)) {
    for (const _ of range(0, 4)) {
      // Translate the grid so that the first anchor is at the right coordinates.
      const t = ANCHORS[0]![1].sub(getCoordinates(grid, ANCHORS[0]![0]));
      const translatedGrid = translateGrid(t)(grid);
      if (gridIsOrientedCorrectly(translatedGrid)) {
        return getCoordinates(translatedGrid, 2026);
      }
      grid = rotateGrid(grid);
    }
    grid = reflectGrid(grid);
  }
  throw new Error("Failed to find 2026!");
};

const getCoordinates = (grid: Grid, node: number): Point => {
  for (const [point, n] of grid) {
    if (n === node) return point;
  }
  throw new Error(`Node ${node} not found in grid`);
};

const gridIsOrientedCorrectly = (grid: Grid) =>
  ANCHORS.every(([node, point]) => getCoordinates(grid, node).equal(point));

// Maps the coordinates (keys) of a grid.
const mapGrid =
  (f: (p: Point) => Point) =>
  (grid: Grid): Grid => {
    const mappedGrid = new HashMap<Point, number>();
    for (const [point, node] of grid) {
      mappedGrid.set(f(point), node);
    }
    return mappedGrid;
  };

const rotateGrid = mapGrid((p) => p.rotateClockwise());

const reflectGrid = mapGrid((p) => p.reflectX());

const translateGrid = (t: Point) => mapGrid((p) => p.add(t));
