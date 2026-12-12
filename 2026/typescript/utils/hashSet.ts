import { map, pipe } from "remeda";

interface Hashable {
  hash(): string | number;
}

export class ReadonlyHashSet<T extends Hashable> implements Iterable<T> {
  protected readonly entries: Map<string | number, T>;

  constructor(entries?: Iterable<T>) {
    this.entries = pipe(
      Array.from(entries ?? []),
      map((e): [string | number, T] => [e.hash(), e]),
      (entries) => new Map(entries),
    );
  }

  has(e: T): boolean {
    return this.entries.has(e.hash());
  }

  *[Symbol.iterator](): Generator<T> {
    for (const e of this.entries.values()) yield e;
  }

  *keys(): Generator<T> {
    for (const e of this.entries.values()) yield e;
  }

  get size(): number {
    return this.entries.size;
  }

  intersection(other: HashSet<T>): HashSet<T> {
    const commonEntries = [...this.entries.values()].filter((e) =>
      other.has(e),
    );
    return new HashSet(commonEntries);
  }

  union(other: HashSet<T>): HashSet<T> {
    const allEntries = [...this.entries.values(), ...other.entries.values()];
    return new HashSet(allEntries);
  }
}

export class HashSet<T extends Hashable> extends ReadonlyHashSet<T> {
  add(e: T): this {
    this.entries.set(e.hash(), e);
    return this;
  }

  delete(e: T): boolean {
    return this.entries.delete(e.hash());
  }

  clear(): void {
    this.entries.clear();
  }

  pop(): T | undefined {
    const firstEntry = this.entries.values().next().value;
    if (firstEntry === undefined) return undefined;
    this.entries.delete(firstEntry.hash());
    return firstEntry;
  }
}
