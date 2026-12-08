import { expect, test } from "bun:test";

import example from "./example.txt";
import input from "./input.txt";
import { part1, part2 } from "./solution";

test.each([
  // [name, input, expected]
  ["example", example, "dceacbed"],
  ["input", input, "ftqkwftssqccqspt"],
])("Part 1 (%s)", (_, input, expected) => {
  // toEqual
  expect(part1(input)).toBe(expected);
});

test.each([
  // [name, input, expected]
  ["example", example, "edebcaac"],
  ["input", input, "qspfwkfcqspkwtfc"],
])("Part 2 (%s)", (_, input, expected) => {
  expect(part2(input)).toBe(expected);
});
