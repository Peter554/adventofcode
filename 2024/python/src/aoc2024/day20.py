from __future__ import annotations

import dataclasses
from pathlib import Path


def part_1(input: Path) -> int:
    racetrack = parse_input(input.read_text())
    cheats = [c for c in find_cheats(racetrack, 2) if c.time_saving >= 100]
    return len(cheats)


def part_2(input: Path) -> int:
    racetrack = parse_input(input.read_text())
    cheats = [c for c in find_cheats(racetrack, 20) if c.time_saving >= 100]
    return len(cheats)


@dataclasses.dataclass(frozen=True)
class Point:
    x: int
    y: int


@dataclasses.dataclass(frozen=True)
class Racetrack:
    track: frozenset[Point]
    walls: frozenset[Point]
    start: Point
    goal: Point


def parse_input(input: str) -> Racetrack:
    track: set[Point] = set()
    walls: set[Point] = set()
    start: Point | None = None
    goal: Point | None = None
    for y, line in enumerate(input.strip().splitlines()):
        for x, char in enumerate(line):
            point = Point(x, y)
            if char == ".":
                track.add(point)
            elif char == "#":
                walls.add(point)
            elif char == "S":
                start = point
                track.add(point)
            elif char == "E":
                goal = point
                track.add(point)
    assert start is not None
    assert goal is not None
    return Racetrack(frozenset(track), frozenset(walls), start, goal)


@dataclasses.dataclass(frozen=True)
class Cheat:
    from_: Point
    to: Point
    time_saving: int


def find_cheats(racetrack: Racetrack, max_cheat_length: int) -> list[Cheat]:
    track = walk_racetrack(racetrack)
    times_from_start = {k: idx for idx, k in enumerate(track)}
    cheats = []
    for cheat_length in range(2, max_cheat_length + 1):
        for point in track:
            for other_point in get_points_at_distance(point, cheat_length):
                if not other_point in racetrack.track:
                    continue
                time_saving = (
                    times_from_start[other_point]
                    - times_from_start[point]
                    - cheat_length
                )
                if time_saving > 0:
                    cheats.append(Cheat(point, other_point, time_saving))
    return cheats


def walk_racetrack(
    racetrack: Racetrack,
) -> list[Point]:
    track = [racetrack.start]
    visited = {racetrack.start}
    while True:
        neighbours = [
            p
            for p in get_neighbours(track[-1])
            if p in racetrack.track and p not in visited
        ]
        if not neighbours:
            assert track[-1] == racetrack.goal
            return track
        assert len(neighbours) == 1
        track.append(neighbours[0])
        visited.add(neighbours[0])


def get_neighbours(point: Point) -> list[Point]:
    return [
        Point(point.x + dx, point.y + dy)
        for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]
    ]


def get_points_at_distance(p: Point, d: int) -> set[Point]:
    ps = set()
    for dx in range(-d, d + 1):
        dy = d - abs(dx)
        ps.add(Point(p.x + dx, p.y + dy))
        ps.add(Point(p.x + dx, p.y - dy))
    return ps
