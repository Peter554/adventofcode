from __future__ import annotations

import collections
from collections.abc import Iterator
from pathlib import Path

type Graph = dict[str, set[str]]


def part_1(input: Path) -> int:
    graph = parse_input(input)

    connected_trios: set[frozenset[str]] = set()

    for node_a in graph:
        for node_b in graph[node_a]:
            for node_c in graph[node_a] & graph[node_b]:
                connected_trios.add(frozenset({node_a, node_b, node_c}))

    return len([trio for trio in connected_trios if may_contain_chief(trio)])


def part_2(input: Path) -> str:
    graph = parse_input(input)
    maximal_cliques = find_maximal_cliques(graph)
    maximum_clique = max(maximal_cliques, key=len)
    return password(maximum_clique)


def parse_input(input: Path) -> Graph:
    graph = collections.defaultdict(set)
    for line in input.read_text().strip().splitlines():
        computer_a, computer_b = line.split("-")
        graph[computer_a].add(computer_b)
        graph[computer_b].add(computer_a)
    return dict(graph)


def may_contain_chief(trio: frozenset[str]) -> bool:
    return any(node.startswith("t") for node in trio)


def password(clique: frozenset[str]) -> str:
    return ",".join(sorted(clique))


def find_maximal_cliques(graph: Graph) -> set[frozenset[str]]:
    return set(_extend_clique(graph, set(), set(graph), set()))


def _extend_clique(
    graph: Graph,
    clique: set[str],
    # Fully connected neighbours of the current clique that are to be explored
    to_explore: set[str],
    # Fully connected neighbours of the current clique that are being excluded
    excluded: set[str],
) -> Iterator[frozenset[str]]:
    if (
        # Together to_explore and excluded form all the fully connected neighbours of the current clique.
        # No more connected neighbours to explore and no connected neighbours are being excluded.
        # => this is a maximal clique
        not to_explore and not excluded
    ):
        yield frozenset(clique)
        return

    for nb in list(to_explore):
        yield from _extend_clique(
            graph,
            clique | {nb},
            to_explore & graph[nb],
            excluded & graph[nb],
        )
        # All maximal cliques containing the neighbour have been found.
        # Remove from to_explore to prevent exploring those cliques again.
        to_explore.remove(nb)
        # Add to excluded to make sure we don't report a clique that is non-maximal.
        excluded.add(nb)
