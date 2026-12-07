import { init } from "z3-solver";
import type { Arith, Model } from "z3-solver";

import { Point } from "../utils/point";

const { Context } = await init();
const { Solver, Real, isIntVal, isRealVal } = new Context("main");

export const part2 = async (input: string): Promise<Point> => {
  // Z3 solver.
  const solver = new Solver();
  for (const line of input.trim().split("\n")) {
    // X is at 123,456
    if (line.includes("is at")) {
      const [name, , , xy] = line.split(" ");
      const X = makeLight(name!);
      const [x, y] = xy!.split(",").map(Number);
      solver.add(X.x.eq(x!));
      solver.add(X.y.eq(y!));
    }
    // Z is between X and Y
    else if (line.includes("is between")) {
      const [z, , , x, , y] = line.split(" ");
      const [Z, X, Y] = [makeLight(z!), makeLight(x!), makeLight(y!)];
      solver.add(Z.x.mul(2).eq(X.x.add(Y.x)));
      solver.add(Z.y.mul(2).eq(X.y.add(Y.y)));
    }
    // Y is -2,+8 from X
    else {
      const [y, , delta, , x] = line.split(" ");
      const [dx, dy] = delta!.split(",").map(Number);
      const [X, Y] = [makeLight(x!), makeLight(y!)];
      solver.add(Y.x.eq(X.x.add(dx!)));
      solver.add(Y.y.eq(X.y.add(dy!)));
    }
  }

  await solver.check();
  const model = solver.model();

  const X = makeLight("X");
  return new Point(toNumber(model, X.x), toNumber(model, X.y));
};

type Light = { x: Arith; y: Arith };

const makeLight = (name: string): Light => ({
  x: Real.const(`${name}_x`),
  y: Real.const(`${name}_y`),
});

const toNumber = (model: Model, variable: Arith): number => {
  const value = model.eval(variable);
  // Z3 may report a whole number as either an integer or a rational literal.
  if (isIntVal(value)) return Number(value.value());
  if (isRealVal(value)) return value.asNumber();
  throw new Error(`not a number: ${value}`);
};
