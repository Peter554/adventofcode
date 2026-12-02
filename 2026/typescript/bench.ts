import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { Glob } from "bun";
import { run } from "mitata";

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

const files =
  dirs.length > 0
    ? dirs.map((dir) => `${dir}/solution.bench.ts`)
    : [...new Glob("day*/solution.bench.ts").scanSync(import.meta.dir)]
        .filter((file) => !file.startsWith("day00/"))
        .sort();

for (const file of files) {
  await import(resolve(import.meta.dir, file));
}

await run({ format: values.format });
