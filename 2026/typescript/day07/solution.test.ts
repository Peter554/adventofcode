import { expect, test } from "bun:test";

import { Point } from "../utils/point";
import input from "./input.txt";
import { part1 } from "./solutionPart1";
import { part2 } from "./solutionPart2";

test.each([
  // [name, input, expected]
  ["input", input, new Point(11864, 12266)],
])("Part 1 (%s)", (_, input, expected) => {
  // toEqual
  expect(part1(input)).toEqual(expected);
});

test.each([
  // [name, input, expected]
  ["input", input, new Point(12868, 12000)],
])("Part 2 (%s)", async (_, input, expected) => {
  // part2 is async because Z3 is.
  expect(await part2(input)).toEqual(expected);
});
