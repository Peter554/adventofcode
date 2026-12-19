from pathlib import Path

from aoc2024 import day22

DATA_DIR = Path(__file__).parent.parent / "data/day22"


def test_part_1():
    assert day22.part_1(DATA_DIR / "input.txt") == 20215960478


def test_part_2():
    assert day22.part_2(DATA_DIR / "input.txt") == 2221
