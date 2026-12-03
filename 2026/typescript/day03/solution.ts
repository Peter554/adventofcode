import { filter, flatMap, length, map, pipe, split, sum } from "remeda";

import { HashSet } from "../utils/hashSet";
import { Point } from "../utils/point";

export const part1 = (input: string): number => {
  return pipe(
    input,
    parseInput,
    countSquares((p) => p.x > 0 && p.y === 0),
  );
};

export const part2 = (input: string): number => {
  return pipe(
    input,
    parseInput,
    countSquares((p) => p.x > 0 && p.y >= 0),
  );
};

const parseInput = (input: string): HashSet<Point> =>
  pipe(
    input.trim(),
    split("\n"),
    flatMap((line, y) =>
      line.split("").flatMap((c, x) => (c === "#" ? [new Point(x, y)] : [])),
    ),
    (ps) => new HashSet(ps),
  );

const countSquares =
  (isEdgeRight: (edge: Point) => boolean) =>
  (points: HashSet<Point>): number => {
    return pipe(
      cartesianProduct(points, points),
      // p is top-left.
      // otherP is candidate top-right.
      filter(([p, otherP]) => {
        const edgeRight = otherP.sub(p);
        if (!isEdgeRight(edgeRight)) return false; // Not top-right
        const edgeDown = edgeRight.rotateClockwise();
        return (
          // Bottom-left
          points.has(p.add(edgeDown)) &&
          // Bottom-right
          points.has(p.add(edgeDown).add(edgeRight))
        );
      }),
      length(),
    );
  };

const cartesianProduct = <A, B>(
  as: Iterable<A>,
  bs: Iterable<B>,
): Array<[A, B]> => {
  const bArray = Array.from(bs);
  return Array.from(as).flatMap((a) => bArray.map((b): [A, B] => [a, b]));
};
