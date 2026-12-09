import { expect, test } from "bun:test";

import example from "./example.txt";
import input from "./input.txt";
import { part1, part2 } from "./solution";

test.each([
  // [name, input, expected]
  // ["example", example, 1853455],
  ["input", input, 8032178477],
])("Part 1 (%s)", (_, input, expected) => {
  expect(part1(input)).toBe(expected);
});

test.each([
  // [name, input, expected]
  // ["example", example, 2663193],
  ["input", input, 8716481185],
])("Part 2 (%s)", (_, input, expected) => {
  expect(part2(input)).toBe(expected);
});
