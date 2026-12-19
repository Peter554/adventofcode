from __future__ import annotations

import collections
from pathlib import Path


def part_1(input: Path) -> int:
    return sum(
        get_secrets(seed, 2000)[-1]
        for seed in map(int, input.read_text().strip().splitlines())
    )


def part_2(input: Path) -> int:
    bananas_by_sequence = collections.defaultdict(int)
    for seed in map(int, input.read_text().strip().splitlines()):
        for sequence, bananas in get_bananas_by_sequence(seed).items():
            bananas_by_sequence[sequence] += bananas
    return max(bananas_by_sequence.values())


def get_secrets(seed: int, n: int) -> list[int]:
    secrets = [seed]
    for _ in range(n):
        secrets.append(next_secret(secrets[-1]))
    return secrets


def next_secret(secret: int) -> int:
    n = secret * 64
    secret = mix(secret, n)
    secret = prune(secret)

    n = secret // 32
    secret = mix(secret, n)
    secret = prune(secret)

    n = secret * 2048
    secret = mix(secret, n)
    secret = prune(secret)

    return secret


def mix(secret: int, n: int):
    secret ^= n
    return secret


def prune(secret: int):
    secret %= 16777216
    return secret


type Sequence = tuple[int, int, int, int]


def get_bananas_by_sequence(secret: int) -> dict[Sequence, int]:
    bananas_by_sequence = {}

    secrets = get_secrets(secret, 2000)

    prices = [secret % 10 for secret in secrets]

    for i in range(4, len(prices)):
        sequence: Sequence = (
            prices[i - 3] - prices[i - 4],
            prices[i - 2] - prices[i - 3],
            prices[i - 1] - prices[i - 2],
            prices[i] - prices[i - 1],
        )

        if sequence in bananas_by_sequence:
            continue
        else:
            bananas_by_sequence[sequence] = prices[i]

    return bananas_by_sequence
