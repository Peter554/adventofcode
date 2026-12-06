import Denque from "denque";
import { filter, first, map, pipe, range, reduce } from "remeda";

import { HashSet } from "../utils/hashSet";
import { orFail } from "../utils/orFail";
import { Point } from "../utils/point";

type Graph = Map<number, Set<number>>;

export const part1 = (input: string): number =>
  pipe(input, parseInput, findMiddle);

export const part2 = (input: string): Point =>
  pipe(input, parseInput, find2026);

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

const findMiddle = (graph: Graph): number => {
  const distanceToMiddle = graphEdgeLength(graph);
  return pipe(
    [...findCorners(graph)],
    map((corner) => findNodesAtDistance(graph, corner, distanceToMiddle)),
    reduce(
      (nodes, nodesAtDistanceToMiddle) =>
        nodes.intersection(nodesAtDistanceToMiddle),
      new Set(graph.keys()),
    ),
    (nodes) => [...nodes],
    first(),
    orFail("middle not found"),
  );
};

const findCorners = (graph: Graph): Set<number> =>
  pipe(
    [...graph],
    filter(([, edges]) => edges.size === 2),
    map(([node]) => node),
    (nodes) => new Set(nodes),
  );

const graphEdgeLength = (graph: Graph): number => Math.sqrt(graph.size) - 1; // Graph is a square grid.

const findNodesAtDistance = (
  graph: Graph,
  fromNode: number,
  distance: number,
): Set<number> => {
  const distanceMap = computeDistanceMap(graph, fromNode);
  return pipe(
    [...distanceMap],
    filter(([, d]) => d === distance),
    map(([node]) => node),
    (nodes) => new Set(nodes),
  );
};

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

const findCoordinatesAtDistance = (p: Point, d: number): HashSet<Point> =>
  // Mannhattan distance
  new HashSet(
    range(-d, d + 1).flatMap((dx) => {
      const dy = d - Math.abs(dx);
      const above = new Point(p.x + dx, p.y + dy);
      const below = new Point(p.x + dx, p.y - dy);
      return dy === 0 ? [above] : [above, below];
    }),
  );

const find2026 = (graph: Graph): Point => {
  // known: node number => (coordinate, distance map)
  const known = new Map<number, [Point, DistanceMap]>();
  known.set(1, [new Point(47, 30), computeDistanceMap(graph, 1)]);
  known.set(2, [new Point(29, 59), computeDistanceMap(graph, 2)]);
  known.set(3, [new Point(56, 35), computeDistanceMap(graph, 3)]);

  // Find all possible coordinates for a given node
  // based on distance from the set of known nodes.
  const findPossibleCoordinates = (node: number): HashSet<Point> => {
    let candidateCoordinates: HashSet<Point> | undefined = undefined;
    for (const [knownNodeCoordinates, knownNodeDistanceMap] of known.values()) {
      const distanceToKnownNode = knownNodeDistanceMap.get(node)!;
      const coordinatesAtDistance = findCoordinatesAtDistance(
        knownNodeCoordinates,
        distanceToKnownNode,
      );
      candidateCoordinates = candidateCoordinates
        ? candidateCoordinates.intersection(coordinatesAtDistance)
        : coordinatesAtDistance;
    }
    if (candidateCoordinates === undefined)
      throw new Error("no known coordinates!?");
    return candidateCoordinates;
  };

  // Try to find 2026
  const possibleCoordinatesFor2026 = findPossibleCoordinates(2026);
  if (possibleCoordinatesFor2026.size === 1) {
    return possibleCoordinatesFor2026.pop()!;
  }

  // No result? We need to find some other nodes first.
  while (true) {
    for (const node of graph.keys()) {
      if (known.has(node)) continue;

      const possibleCoordinates = findPossibleCoordinates(node);
      if (possibleCoordinates.size === 1) {
        known.set(node, [
          possibleCoordinates.pop()!,
          computeDistanceMap(graph, node)!,
        ]);

        // A new known node! Check 2026 again.
        const possibleCoordinatesFor2026 = findPossibleCoordinates(2026);
        if (possibleCoordinatesFor2026.size === 1) {
          return possibleCoordinatesFor2026.pop()!;
        }
      }
    }
  }
};
