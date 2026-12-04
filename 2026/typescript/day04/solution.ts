import { find, flat, map, pipe, range, sum } from "remeda";

import { orFail } from "../utils/orFail";

export const part1 = (input: string): number =>
  pipe(input, parseInput, map(shortestPossibleSequence), sum());

export const part2 = (input: string): number =>
  pipe(input, parseInput, flat(), shortestPossibleSequence);

const cToInt = (c: string) => "roygbv?".indexOf(c);

const QUESTION_MARK = cToInt("?");

const parseInput = (input: string): number[][] =>
  input
    .trim()
    .split("\n")
    .map((line) => line.split("").map(cToInt));

const shortestPossibleSequence = (barcode: number[]): number =>
  pipe(
    range(1, barcode.length + 1), // Candidate sequence lengths
    find(isSequenceLengthPossible(barcode)),
    orFail("No possible sequence length found"),
  );

const isSequenceLengthPossible =
  (barcode: number[]) =>
  (sequenceLength: number): boolean => {
    const constraints = new Array(sequenceLength);
    for (const [idx, n] of barcode.entries()) {
      // Position is unconstrained.
      // We can freely choose this character to meet constraints.
      if (n === QUESTION_MARK) continue;

      const constraint = constraints[idx % sequenceLength];
      if (constraint === undefined) {
        // No constraint yet => set the constraint.
        constraints[idx % sequenceLength] = n;
      } else if (n !== constraint) {
        // Existing constraint, not met => barcode not possible.
        return false;
      }
    }
    return true;
  };
