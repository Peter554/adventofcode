import Denque from "denque";
import { map, pipe, sum } from "remeda";

export const part1 = (input: string): number =>
  pipe(input, parseButtons, findReachableInSteps(0, 3), (ns) => sum([...ns]));

export const part2 = (input: string): number =>
  pipe(
    input,
    parseButtons,
    map(preventOverflow(9999)),
    findReachable(0),
    (ns) => sum([...ns]),
  );

type Button = (n: number) => number;

const parseButtons = (input: string): Button[] =>
  input
    .trim()
    .split(" ")
    .map((m) => m.slice(1, -1)) // Remove square brackets
    .map(parseButton);

const parseButton = (s: string): Button => {
  if (s === "oct") return octal;
  if (s === "bksp") return backspace;
  if (s.startsWith("*")) return multiply(Number(s.slice(1)));
  if (s.startsWith("/")) return divide(Number(s.slice(1)));
  if (s.includes("->"))
    return mapDigit(Number(s.split("->")[0]!), Number(s.split("->")[1]!));
  return append(Number(s));
};

const append =
  (number: number): Button =>
  (n) =>
    Number(`${n}${number}`);

const multiply =
  (number: number): Button =>
  (n) =>
    n * number;

const divide =
  (number: number): Button =>
  (n) =>
    Math.floor(n / number);

const mapDigit =
  (fromDigit: number, toDigit: number): Button =>
  (n) =>
    Number(String(n).replaceAll(String(fromDigit), String(toDigit)));

const octal: Button = (n) => Number(n.toString(8));

const backspace: Button = (n) => Math.floor(n / 10);

const preventOverflow =
  (maxN: number) =>
  (btn: Button): Button =>
  (n) =>
    btn(n) > maxN ? n : btn(n);

const findReachableInSteps =
  (start: number, steps: number) =>
  (buttons: Button[]): Set<number> => {
    const reachable = new Set<number>([start]);

    if (steps === 0) return reachable;

    for (const btn of buttons) {
      const next = btn(start);
      reachable.add(next);
      if (next === start) continue;
      for (const r of findReachableInSteps(next, steps - 1)(buttons)) {
        reachable.add(r);
      }
    }
    return reachable;
  };

const findReachable =
  (start: number) =>
  (buttons: Button[]): Set<number> => {
    const reachable = new Set<number>([start]);
    const queue = new Denque([start]);
    while (queue.length > 0) {
      const value = queue.shift()!;
      for (const btn of buttons) {
        const nextValue = btn(value);
        if (reachable.has(nextValue)) continue;
        reachable.add(nextValue);
        queue.push(nextValue);
      }
    }
    return reachable;
  };
