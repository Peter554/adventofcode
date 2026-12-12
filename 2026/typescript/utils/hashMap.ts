import { map, pipe } from "remeda";

interface Hashable {
  hash(): string | number;
}

export class ReadonlyHashMap<K extends Hashable, V> implements Iterable<
  [K, V]
> {
  protected readonly entries: Map<string | number, [K, V]>;

  constructor(entries?: Iterable<[K, V]>) {
    this.entries = pipe(
      Array.from(entries ?? []),
      map((e): [string | number, [K, V]] => [e[0].hash(), e]),
      (entries) => new Map(entries),
    );
  }

  get(k: K): V | undefined {
    return this.entries.get(k.hash())?.[1];
  }

  has(k: K): boolean {
    return this.entries.has(k.hash());
  }

  *[Symbol.iterator](): Generator<[K, V]> {
    for (const e of this.entries.values()) yield e;
  }

  *keys(): Generator<K> {
    for (const e of this.entries.values()) yield e[0];
  }

  get size(): number {
    return this.entries.size;
  }
}

export class HashMap<K extends Hashable, V> extends ReadonlyHashMap<K, V> {
  set(k: K, v: V): this {
    this.entries.set(k.hash(), [k, v]);
    return this;
  }
}
