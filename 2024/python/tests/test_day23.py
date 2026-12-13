from pathlib import Path

from aoc2024 import day23

DATA_DIR = Path(__file__).parent.parent / "data/day23"


def test_part_1():
    assert day23.part_1(DATA_DIR / "input.txt") == 1149


def test_part_2():
    assert (
        day23.part_2(DATA_DIR / "input.txt") == "as,co,do,kh,km,mc,np,nt,un,uq,wc,wz,yo"
    )
