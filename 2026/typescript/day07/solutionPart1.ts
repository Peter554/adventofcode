import Denque from "denque";

import { Point } from "../utils/point";

// "X is at (x, y)"
type Positions = Map<string, Point>;

// "X depends on {Y, Z}"
type Dependencies = Map<string, Set<string>>;

// "Computation of X"
type Computations = Map<string, (p: Positions) => Point>;

export const part1 = (input: string): Point => {
  const [dependencies, computations] = parseInput(input);
  const positions = findPositions(dependencies, computations);
  return positions.get("SHOVEL")!;
};

const parseInput = (input: string): [Dependencies, Computations] => {
  const dependencies: Dependencies = new Map();
  const computations: Computations = new Map();
  for (const line of input.trim().split("\n")) {
    if (line.includes("is at")) {
      // X is at 123,456
      const [X, , , s] = line.split(" ");
      const [x, y] = s!.split(",").map(Number);
      dependencies.set(X!, new Set());
      computations.set(X!, (p) => new Point(x!, y!));
    } else if (line.includes("is between")) {
      // Z is between X and Y
      const [Z, , , X, , Y] = line.split(" ");
      dependencies.set(Z!, new Set([X!, Y!]));
      computations.set(Z!, (p) => {
        const pX = p.get(X!)!;
        const pY = p.get(Y!)!;
        return new Point((pX.x + pY.x) / 2, (pX.y + pY.y) / 2);
      });
    } else {
      // Y is -2,+8 from X
      const [Y, , s, , X] = line.split(" ");
      const [dx, dy] = s!.split(",").map(Number);
      dependencies.set(Y!, new Set([X!]));
      computations.set(Y!, (p) => {
        const pX = p.get(X!)!;
        return new Point(pX.x + dx!, pX.y + dy!);
      });
    }
  }
  return [dependencies, computations];
};

const findPositions = (
  dependencies: Dependencies,
  computations: Computations,
): Positions => {
  const positions: Positions = new Map();
  for (const node of getTopologicalOrder(dependencies)) {
    positions.set(node, computations.get(node)!(positions));
  }
  return positions;
};

const getTopologicalOrder = (dependencies: Dependencies): string[] => {
  // Dependencies is actually the *reverse* of the graph i.e. it's a mapping of in-bound edges.
  // If X depends on Y then the edge is actually Y->X
  // i.e. this is an inbound edge to X.
  const graph = new Map<string, Set<string>>();
  const inDegrees = new Map<string, number>();

  for (const [node, nodeDependencies] of dependencies) {
    for (const nodeDependency of nodeDependencies) {
      graph.set(
        nodeDependency,
        (graph.get(nodeDependency) ?? new Set()).add(node),
      );
    }
    inDegrees.set(node, nodeDependencies.size);
  }

  // Kahn algorithm.
  const order = [];
  const queue = new Denque(
    inDegrees
      .entries()
      .filter(([, degree]) => degree === 0)
      .map(([node]) => node)
      .toArray(),
  );
  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    for (const neighbour of graph.get(node) ?? []) {
      inDegrees.set(neighbour, inDegrees.get(neighbour)! - 1);
      if (inDegrees.get(neighbour)! === 0) {
        queue.push(neighbour);
      }
    }
  }

  return order;
};
