from __future__ import annotations

import dataclasses
import functools
from pathlib import Path
from typing import Literal, assert_never


def part_1(input: Path) -> int:
    return solve(input, 3)


def part_2(input: Path) -> int:
    return solve(input, 26)


def solve(input: Path, n_robots: int) -> int:
    return sum(
        count_button_pushes(sequence, n_robots, "NUMBER_PAD") * int(sequence[:-1])
        for sequence in input.read_text().splitlines()
    )


@dataclasses.dataclass(frozen=True)
class Point:
    x: int
    y: int

    def __add__(self, other: Point) -> Point:
        return Point(self.x + other.x, self.y + other.y)


def get_pad(s: str) -> dict[str, Point]:
    pad = {}
    for y, line in enumerate(s.splitlines()):
        for x, c in enumerate(line):
            if c != " ":
                pad[c] = Point(x, y)
    return pad


NUMBER_PAD = get_pad("""\
789
456
123
 0A""")


DIRECTION_PAD = get_pad("""\
 ^A
<v>""")


@functools.cache
def count_button_pushes(
    sequence: str, depth: int, pad_type: Literal["NUMBER_PAD", "DIRECTION_PAD"]
) -> int:
    if depth == 0:
        # Base case, human operator, just enter the sequence directly into the pad.
        return len(sequence)

    count = 0

    # current starts at A. Either:
    # - This is the initial position.
    # - Or, the previous sequence ended at A, since paths need to end at A to trigger a button push (see get_paths).
    current = "A"
    for c in sequence:
        paths = get_paths(current, c, pad_type)
        count += min(
            count_button_pushes(path, depth - 1, "DIRECTION_PAD") for path in paths
        )
        current = c

    return count


def get_paths(
    from_: str, to: str, pad_type: Literal["NUMBER_PAD", "DIRECTION_PAD"]
) -> list[str]:
    """
    Get possible paths from `from_` to `to`.

    Do not consider zig-zag paths since minimum total button presses implies
    changing direction as little as possible.
    """
    if pad_type == "NUMBER_PAD":
        pad = NUMBER_PAD
    elif pad_type == "DIRECTION_PAD":
        pad = DIRECTION_PAD
    else:
        assert_never(pad_type)

    from_point = pad[from_]
    to_point = pad[to]

    paths = set()

    horizontal = Point(to_point.x - from_point.x, 0)
    horizontal_s = (
        ">" * abs(horizontal.x) if horizontal.x > 0 else "<" * abs(horizontal.x)
    )
    vertical = Point(0, to_point.y - from_point.y)
    vertical_s = "v" * abs(vertical.y) if vertical.y > 0 else "^" * abs(vertical.y)

    # Paths must always end at A to trigger a button push.
    if from_point + horizontal in pad.values():
        paths.add(horizontal_s + vertical_s + "A")
    if from_point + vertical in pad.values():
        paths.add(vertical_s + horizontal_s + "A")

    return list(paths)
