from pathlib import Path

from aoc2024 import day20

DATA_DIR = Path(__file__).parent.parent / "data/day20"


def test_part_1():
    assert day20.part_1(DATA_DIR / "input.txt") == 1490


def test_part_2():
    assert day20.part_2(DATA_DIR / "input.txt") == 1011325
