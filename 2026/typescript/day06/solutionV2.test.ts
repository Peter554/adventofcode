import { expect, test } from "bun:test";

import { Point } from "../utils/point";
import input from "./input.txt";
import { part1, part2 } from "./solutionV2";

test.each([
  // [name, input, expected]
  ["input", input, 551],
])("Part 1 (%s)", (_, input, expected) => {
  expect(part1(input)).toBe(expected);
});

test.each([
  // [name, input, expected]
  ["input", input, new Point(41, 53)],
])("Part 2 (%s)", (_, input, expected) => {
  // toEqual rather than toBe because we want to compare the contents of the array.
  expect(part2(input)).toEqual(expected);
});
