import { existsSync, readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import { parseArgs } from "node:util";

import { bench, group, run } from "mitata";

const FORMATS = ["mitata", "markdown", "json", "quiet"] as const;
type Format = (typeof FORMATS)[number];

const isFormat = (value: string): value is Format =>
  (FORMATS as readonly string[]).includes(value);

// Usage: bun bench.ts [--format <format>] [dir...]
// With no dirs, runs every day*/solution.bench.ts (except the day00 template).
const { values, positionals: dirs } = parseArgs({
  args: Bun.argv.slice(2),
  options: {
    format: { type: "string", short: "f", default: "markdown" },
  },
  allowPositionals: true,
});

if (!isFormat(values.format)) {
  console.error(
    `Invalid --format "${values.format}" (expected one of: ${FORMATS.join(", ")})`,
  );
  process.exit(1);
}

const dirsToBenchmark = dirs.length
  ? dirs
  : readdirSync(import.meta.dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^day\d+$/.test(entry.name))
      .map((entry) => entry.name)
      .filter((name) => name !== "day00")
      .sort();

for (const dir of dirsToBenchmark) {
  // Resolve against this file, so the cwd doesn't matter.
  const dirPath = resolve(import.meta.dir, dir);

  if (!existsSync(dirPath)) {
    console.error(`Directory not found: ${dir}`);
    process.exit(1);
  }

  const { part1, part2 } = await import(resolve(dirPath, "solution.ts"));
  const { default: input } = await import(resolve(dirPath, "input.txt"));

  group(`Day ${Number(basename(dirPath).slice(3))}`, () => {
    bench("Part 1", () => part1(input));
    bench("Part 2", () => part2(input));
  });
}

await run({ format: values.format });
