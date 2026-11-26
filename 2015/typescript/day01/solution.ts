export const part1 = (input: string): number => {
  // return [...input].map(delta).reduce((floor, delta) => floor + delta, 0);
  return sum(Array.from(input, delta));
};

export const part2 = (input: string): number => {
  let floor = 0;
  for (const [idx, c] of Array.from(input).entries()) {
    floor += delta(c);
    if (floor < 0) {
      return idx + 1;
    }
  }

  throw new Error("No basement found");
};

const delta = (c: string): number => {
  return c === "(" ? +1 : c === ")" ? -1 : 0;
};

const sum = (it: Iterable<number>): number => {
  let total = 0;
  for (const n of it) {
    total += n;
  }
  return total;
};
