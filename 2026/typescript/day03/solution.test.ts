import { expect, test } from "bun:test";

import input from "./input.txt";
import { part1, part2 } from "./solution";

test.each([
  // [name, input, expected]
  ["input", input, 371],
])("Part 1 (%s)", (_, input, expected) => {
  expect(part1(input)).toBe(expected);
});

test.each([
  // [name, input, expected]
  ["input", input, 1907],
])("Part 2 (%s)", (_, input, expected) => {
  expect(part2(input)).toBe(expected);
});
