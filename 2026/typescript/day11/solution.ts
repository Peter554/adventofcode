import { map, pipe, reduce, sum } from "remeda";

import { mergeRanges, Range } from "../utils/range";

export const part1 = (input: string): number =>
  pipe(
    input,
    parseInput,
    reduce((acc, instruction) => instruction.forward(acc), 2026),
  );

export const part2 = (input: string): number => {
  // Key idea:
  // =========
  //
  // An instruction maps 1 input to 1 output,
  // but 1 output can correspond to 0, 1 or 2 inputs.
  // Work backwards from an output to find the possible inputs by:
  // - Assume condition was met, find input, check if condition was actually met
  // - Assume condition was not met, find input, check if condition was actually not met
  //
  // This soon blows up on the real input.
  // Because our instructions are piecewise linear we can work with ranges instead.
  // One output range can correspond to 0, 1 or 2 input ranges. Find these via a similar logic:
  // - Assume condition was met, find input range, trim to range where condition was actually met
  // - Assume condition was not met, find input range, trim to range where condition was actually not met
  // Finally, sum the sizes of the input ranges to get the total number of possible inputs.

  const instructions = parseInput(input);

  let ranges = [new Range(2026, 2026)];
  for (const instruction of instructions.toReversed()) {
    // What could the possible input ranges be, to produce the current `ranges` as output
    const possibleInputRanges: Range[] = [];
    for (const r of ranges) {
      possibleInputRanges.push(...instruction.backwardRange(r));
    }
    ranges = mergeRanges(possibleInputRanges);
  }

  return pipe(
    ranges,
    map((r) => r.size),
    sum(),
  );
};

const parseInput = (input: string): Instruction[] => {
  const instructions: Instruction[] = [];
  for (const line of input.trim().split("\n")) {
    let condition: Condition = new True();
    if (line.includes("if")) {
      const [, operator, n] = line.split("if")[1]!.trim().split(" ");
      condition =
        operator! === ">"
          ? new GreaterThan(Number(n!))
          : new LessThan(Number(n!));
    }

    if (line.includes("acc +")) {
      // E.g. acc = acc + 48 if acc < 460
      const n = Number(line.split(" ")[4]!);
      instructions.push(new AddN(n, condition));
    } else {
      // E.g. acc = 2109 - acc if acc > 1055
      const n = Number(line.split(" ")[2]!);
      instructions.push(new NMinus(n, condition));
    }
  }
  return instructions;
};

interface Condition {
  isMet(n: number): boolean;
  rangeToMetRange(r: Range): Range | undefined;
  rangeToUnmetRange(r: Range): Range | undefined;
}

class True implements Condition {
  isMet(n: number): boolean {
    return true;
  }

  rangeToMetRange(r: Range): Range | undefined {
    return r;
  }

  rangeToUnmetRange(r: Range): Range | undefined {
    return undefined;
  }
}

class LessThan implements Condition {
  private _inverse: GreaterThan | undefined = undefined;

  constructor(private readonly n: number) {}

  private get inverse() {
    if (this._inverse === undefined) {
      this._inverse = new GreaterThan(this.n - 1);
    }
    return this._inverse;
  }

  isMet(n: number): boolean {
    return n < this.n;
  }

  rangeToMetRange(r: Range): Range | undefined {
    if (r.start >= this.n) return undefined;
    const start = r.start;
    const end = Math.min(r.end, this.n - 1);
    return new Range(start, end);
  }

  rangeToUnmetRange(r: Range): Range | undefined {
    return this.inverse.rangeToMetRange(r);
  }
}

class GreaterThan implements Condition {
  private _inverse: LessThan | undefined = undefined;

  constructor(private readonly n: number) {}

  private get inverse() {
    if (this._inverse === undefined) {
      this._inverse = new LessThan(this.n + 1);
    }
    return this._inverse;
  }

  isMet(n: number): boolean {
    return n > this.n;
  }

  rangeToMetRange(r: Range): Range | undefined {
    if (r.end <= this.n) return undefined;
    const start = Math.max(r.start, this.n + 1);
    const end = r.end;
    return new Range(start, end);
  }

  rangeToUnmetRange(r: Range): Range | undefined {
    return this.inverse.rangeToMetRange(r);
  }
}

interface Instruction {
  forward(n: number): number;
  backward(n: number): Set<number>;
  backwardRange(r: Range): Range[];
  condition: Condition;
}

class AddN implements Instruction {
  constructor(
    private readonly n: number,
    public readonly condition: Condition,
  ) {}

  forward(n: number): number {
    return this.condition.isMet(n) ? n + this.n : n;
  }

  backward(n: number): Set<number> {
    const possibleInputs = new Set<number>();

    // Assume condition was met
    let candidate = n - this.n;
    // Check if the condition was actually met
    if (this.condition.isMet(candidate)) possibleInputs.add(candidate);

    // Assume condition was not met
    candidate = n;
    // Check if the condition was actually not met
    if (!this.condition.isMet(candidate)) possibleInputs.add(candidate);

    return possibleInputs;
  }

  backwardRange(r: Range): Range[] {
    const possibleInputs: Range[] = [];

    // Assume condition was met
    let start = r.start - this.n;
    let end = r.end - this.n;
    let candidate: Range | undefined = new Range(start, end);
    candidate = this.condition.rangeToMetRange(candidate);
    if (candidate !== undefined) {
      possibleInputs.push(candidate);
    }

    // Assume condition was not met
    candidate = r;
    candidate = this.condition.rangeToUnmetRange(candidate);
    if (candidate !== undefined) {
      possibleInputs.push(candidate);
    }

    return mergeRanges(possibleInputs);
  }
}

class NMinus implements Instruction {
  constructor(
    private readonly n: number,
    public readonly condition: Condition,
  ) {}

  forward(n: number): number {
    return this.condition.isMet(n) ? this.n - n : n;
  }

  backward(n: number): Set<number> {
    const possibleInputs = new Set<number>();

    // Assume condition was met
    let candidate = this.n - n;
    // Check if the condition was actually met
    if (this.condition.isMet(candidate)) possibleInputs.add(candidate);

    // Assume condition was not met
    candidate = n;
    // Check if the condition was actually not met
    if (!this.condition.isMet(candidate)) possibleInputs.add(candidate);

    return possibleInputs;
  }

  backwardRange(r: Range): Range[] {
    const possibleInputs: Range[] = [];

    // Assume condition was met
    let start = this.n - r.end;
    let end = this.n - r.start;
    let candidate: Range | undefined = new Range(start, end);
    candidate = this.condition.rangeToMetRange(candidate);
    if (candidate !== undefined) {
      possibleInputs.push(candidate);
    }

    // Assume condition was not met
    candidate = r;
    candidate = this.condition.rangeToUnmetRange(candidate);
    if (candidate !== undefined) {
      possibleInputs.push(candidate);
    }

    return mergeRanges(possibleInputs);
  }
}
