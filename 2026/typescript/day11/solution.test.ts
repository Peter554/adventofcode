import { expect, test } from "bun:test";

import example from "./example.txt";
import input from "./input.txt";
import { part1, part2 } from "./solution";

test.each([
  // [name, input, expected]
  // ["example", example, 3545],
  ["input", input, 11308179],
])("Part 1 (%s)", (_, input, expected) => {
  expect(part1(input)).toBe(expected);
});

test.each([
  // [name, input, expected]
  // ["example", example, 40],
  ["input", input, 195379483428990],
])("Part 2 (%s)", (_, input, expected) => {
  expect(part2(input)).toBe(expected);
});
