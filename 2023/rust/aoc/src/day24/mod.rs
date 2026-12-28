use anyhow::{Result, bail};
use itertools::Itertools;
use nalgebra::{Matrix2, Vector2};
use std::{fs, path::Path};
use z3::{SatResult, Solver, ast::Int};

pub fn part1(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;
    let hailstones = parse_input(&input);

    let mut count = 0;
    for (a, b) in hailstones.iter().tuple_combinations() {
        // - x = v * t + c for both hailstone a and b
        // - set x equal and solve for t_a and t_b
        // - v_a * t_a + c_a = v_b * t_b + c_b

        let m =
            Matrix2::new(a.velocity.x, -b.velocity.x, a.velocity.y, -b.velocity.y).cast::<f64>();
        let v = Vector2::new(
            b.initial_position.x - a.initial_position.x,
            b.initial_position.y - a.initial_position.y,
        )
        .cast::<f64>();

        if let Some(t) = m.lu().solve(&v) {
            let t_a = t[0];
            let t_b = t[1];
            let x = a.velocity.x as f64 * t_a + a.initial_position.x as f64;
            let y = a.velocity.y as f64 * t_a + a.initial_position.y as f64;

            if (200000000000000f64..=400000000000000f64).contains(&x)
                && (200000000000000f64..=400000000000000f64).contains(&y)
                && t_a >= 0f64
                && t_b >= 0f64
            {
                count += 1;
            }
        }
    }

    Ok(count)
}

pub fn part2(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;
    let hailstones = parse_input(&input);

    let solver = Solver::new();

    let x = Int::new_const("x");
    let y = Int::new_const("y");
    let z = Int::new_const("z");
    let vx = Int::new_const("vx");
    let vy = Int::new_const("vy");
    let vz = Int::new_const("vz");

    // 3 hailstones is enough to determine the solution - more just makes things slow.
    for (idx, hailstone) in hailstones.iter().take(3).enumerate() {
        let t = Int::new_const(format!("t_{}", idx));
        solver.assert(t.ge(0));
        solver.assert((&vx * &t + &x).eq(hailstone.velocity.x * &t + hailstone.initial_position.x));
        solver.assert((&vy * &t + &y).eq(hailstone.velocity.y * &t + hailstone.initial_position.y));
        solver.assert((&vz * &t + &z).eq(hailstone.velocity.z * &t + hailstone.initial_position.z));
    }

    match solver.check() {
        SatResult::Sat => {
            let model = solver.get_model().unwrap();
            let x = model.eval(&x, true).unwrap().as_i64().unwrap();
            let y = model.eval(&y, true).unwrap().as_i64().unwrap();
            let z = model.eval(&z, true).unwrap().as_i64().unwrap();
            Ok(x + y + z)
        }
        _ => bail!("No solution found"),
    }
}

#[derive(Debug, Clone, PartialEq)]
struct Point3D {
    x: i64,
    y: i64,
    z: i64,
}

#[derive(Debug)]
struct Hailstone {
    initial_position: Point3D,
    velocity: Point3D,
}

fn parse_input(input: &str) -> Vec<Hailstone> {
    let mut hailstones = vec![];
    for line in input.trim().lines() {
        let (position_part, velocity_part) = line.split_once(" @ ").unwrap();
        let (x, y, z) = position_part
            .split(",")
            .map(|s| s.trim().parse::<i64>().unwrap())
            .collect_tuple()
            .unwrap();
        let (vx, vy, vz) = velocity_part
            .split(",")
            .map(|s| s.trim().parse::<i64>().unwrap())
            .collect_tuple()
            .unwrap();
        hailstones.push(Hailstone {
            initial_position: Point3D { x, y, z },
            velocity: Point3D {
                x: vx,
                y: vy,
                z: vz,
            },
        });
    }
    hailstones
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    #[test]
    fn test_part1() {
        let input_path = Path::new("./src/day24/input");
        assert_eq!(part1(input_path).unwrap(), 20361);
    }

    #[test]
    fn test_part2() {
        let input_path = Path::new("./src/day24/input");
        assert_eq!(part2(input_path).unwrap(), 558415252330828);
    }
}
