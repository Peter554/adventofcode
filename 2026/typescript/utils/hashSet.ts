import { map, pipe } from "remeda";

interface Hashable {
  hash(): string | number;
}

export class HashSet<T extends Hashable> implements Iterable<T> {
  private readonly entries: Map<string | number, T>;

  constructor(entries: Iterable<T>) {
    this.entries = pipe(
      Array.from(entries),
      map((e): [string | number, T] => [e.hash(), e]),
      (entries) => new Map(entries),
    );
  }

  add(e: T): this {
    this.entries.set(e.hash(), e);
    return this;
  }

  has(e: T): boolean {
    return this.entries.has(e.hash());
  }

  *[Symbol.iterator](): Generator<T> {
    for (const e of this.entries.values()) yield e;
  }
}
