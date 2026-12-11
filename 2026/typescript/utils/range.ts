import Denque from "denque";

// An inclusive range of integers.
export class Range {
  constructor(
    public readonly start: number,
    public readonly end: number,
  ) {
    if (end < start) throw new Error(`Invalid range: ${start}..${end}`);
  }

  get size(): number {
    return this.end - this.start + 1;
  }
}

export const rangeSortKey = (a: Range, b: Range): number => {
  if (a.start !== b.start) return a.start - b.start;
  return a.end - b.end;
};

export const mergeRanges = (ranges: Range[]): Range[] => {
  if (ranges.length === 0) return [];

  const sortedRanges = new Denque(ranges.toSorted(rangeSortKey));
  const merged: Range[] = [sortedRanges.shift()!];
  while (sortedRanges.length > 0) {
    const top = merged[merged.length - 1]!;
    const toMerge = sortedRanges.shift()!;
    if (top.end + 1 < toMerge.start) {
      // No overlap
      merged.push(toMerge);
    } else {
      // Overlap
      merged[merged.length - 1] = new Range(
        top.start,
        Math.max(top.end, toMerge.end),
      );
    }
  }
  return merged;
};
