from __future__ import annotations

import itertools
from pathlib import Path


def part_1(input: Path) -> int:
    locks: list[tuple[int, list[int]]] = []
    keys: list[list[int]] = []

    for block in input.read_text().split("\n\n"):
        grid = [list(line) for line in block.splitlines()]

        n_rows = len(grid)
        n_cols = len(grid[0])

        col_counts = []
        for col in range(n_cols):
            count = 0
            for row in range(n_rows):
                if grid[row][col] == "#":
                    count += 1
            col_counts.append(count)

        if all(grid[0][col] == "#" for col in range(n_cols)):
            locks.append((n_rows, col_counts))
        else:
            keys.append(col_counts)

    count_compatible_pairs = 0
    for (n_rows, lock), key in itertools.product(locks, keys):
        if all(l + k <= n_rows for l, k in zip(lock, key, strict=True)):
            count_compatible_pairs += 1

    return count_compatible_pairs
