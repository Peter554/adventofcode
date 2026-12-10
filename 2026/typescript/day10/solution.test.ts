import { expect, test } from "bun:test";

import example from "./example.txt";
import input from "./input.txt";
import { part1, part2 } from "./solution";

test.each([
  // [name, input, expected]
  ["input", input, 57388498944],
])("Part 1 (%s)", (_, input, expected) => {
  expect(part1(input)).toBe(expected);
});

test.each([
  // [name, input, expected]
  // ["example", example, 21 * 16 * 34],
  ["input", input, 1097652175],
])("Part 2 (%s)", (_, input, expected) => {
  expect(part2(input)).toBe(expected);
});
