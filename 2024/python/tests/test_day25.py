from pathlib import Path

from aoc2024 import day25

DATA_DIR = Path(__file__).parent.parent / "data/day25"


def test_part_1():
    assert day25.part_1(DATA_DIR / "input.txt") == 3127
