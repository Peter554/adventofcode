import { expect, test } from "bun:test";
import { join } from "node:path";

import * as solution from "./solution";

const getInput = async (): Promise<string> => {
  const path = join(import.meta.dir, "input.txt");
  return await Bun.file(path).text();
};

test("Part 1", async () => {
  expect(solution.part1(await getInput())).toBe(74);
});

test("Part 2", async () => {
  expect(solution.part2(await getInput())).toBe(1795);
});
