from pathlib import Path

from aoc2024 import day21

DATA_DIR = Path(__file__).parent.parent / "data/day21"


def test_part_1():
    assert day21.part_1(DATA_DIR / "input.txt") == 184718


def test_part_2():
    assert day21.part_2(DATA_DIR / "input.txt") == 228800606998554
