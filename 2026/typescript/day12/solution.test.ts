import { expect, test } from "bun:test";

import example from "./example.txt";
import input from "./input.txt";
import { part1 } from "./solution";

test.each([
  // [name, input, expansions, expected]
  ["example", example, 1, 40],
  ["example", example, 9, 19472200],
  ["input", input, 9, 952603973905150],
])("Part 1 (%s)", (_, input, expansions, expected) => {
  expect(part1(input, expansions)).toBe(expected);
});
