import { pipe } from "remeda";

export const part1 = (input: string): number =>
  pipe(input, parseInput, toCounter, top3(), product);

export const part2 = (input: string): number =>
  pipe(input, parseInput, toCounter, top3("descending"), product);

const parseInput = (s: string): number[] => s.trim().split("\n").map(Number);

const toCounter = (ns: number[]): Map<number, number> =>
  ns.reduce((counts, n) => counts.set(n, (counts.get(n) ?? 0) + 1), new Map());

const top3 =
  (dir: "ascending" | "descending" = "ascending") =>
  (counter: Map<number, number>) =>
    counter
      .entries()
      .toArray()
      .toSorted(([, a], [, b]) => (dir === "ascending" ? a - b : b - a))
      .map(([n]) => n)
      .slice(-3);

const product = (ns: number[]): number =>
  ns.reduce((product, n) => product * n, 1);
