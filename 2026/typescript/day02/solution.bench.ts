import { basename } from "node:path";

import { bench, group, run } from "mitata";

import input from "./input.txt";
import { part1, part2 } from "./solution";

group(`Day ${basename(import.meta.dir).slice(3)}`, () => {
  bench("Part 1", () => part1(input));
  bench("Part 2", () => part2(input));
});

if (import.meta.main) {
  await run();
}
