from pathlib import Path

from aoc2024 import day24

DATA_DIR = Path(__file__).parent.parent / "data/day24"


def test_part_1():
    assert day24.part_1(DATA_DIR / "input.txt") == 43942008931358
