export class Point {
  constructor(
    readonly x: number,
    readonly y: number,
  ) {}

  hash(): string {
    return `${this.x},${this.y}`;
  }

  equal(other: Point): boolean {
    return this.x === other.x && this.y === other.y;
  }

  add(other: Point): Point {
    return new Point(this.x + other.x, this.y + other.y);
  }

  sub(other: Point): Point {
    return new Point(this.x - other.x, this.y - other.y);
  }

  rotateClockwise(): Point {
    return new Point(-this.y, this.x);
  }

  reflectX(): Point {
    return new Point(this.x, -this.y);
  }

  reflectY(): Point {
    return new Point(-this.x, this.y);
  }
}
