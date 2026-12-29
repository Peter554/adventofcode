use anyhow::{Context, Result, bail};
use std::{collections::HashSet, fs, path::Path};

use crate::utils::point2d::Point2D;

type Point = Point2D<i64>;

pub fn part1(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;
    let (start, garden_plots) = parse_input(&input)?;
    Ok(count_plots_reached(&garden_plots, &start, 64))
}

pub fn part2(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;
    let (start, garden_plots) = parse_input(&input)?;

    // Idea:
    // Withour rocks the reachable plots would expand as a perfect diamond
    // with a checkerboard pattern (parity). The number of reachable plots is proportional
    // to the area of this diamond, which is proportional to number of steps squared.
    // Our input is designed such that this property still holds.

    // Our input has width 131, with the start directly in the middle.
    let reachable_0 = count_plots_reached(&garden_plots, &start, 65);
    let reachable_1 = count_plots_reached(&garden_plots, &start, 65 + 131);
    let reachable_2 = count_plots_reached(&garden_plots, &start, 65 + 131 * 2);

    // 26501365 is 65 + 131 * 202300
    // So we are looking for reachable_202300
    // Fit a quadtratic to the three points we have, and then evaluate it at 202300.

    // y = a * x^2 + b * x + c
    // x=0: reachable_0 = c
    // x=1: reachable_1 = a + b + c
    // x=2: reachable_2 = 4a + 2b + c
    // reachable_2 - 2 * reachable_1 = 2a - reachable_0

    let c = reachable_0;
    let a = (reachable_2 - 2 * reachable_1 + reachable_0) / 2;
    let b = reachable_1 - a - c;

    Ok(a * 202300 * 202300 + b * 202300 + c)
}

fn parse_input(input: &str) -> Result<(Point, HashSet<Point>)> {
    let mut start = None;
    let mut garden_plots = HashSet::new();
    for (y, line) in input.lines().enumerate() {
        for (x, c) in line.chars().enumerate() {
            match c {
                '.' => {
                    garden_plots.insert(Point::new(x as i64, y as i64));
                }
                'S' => {
                    start = Some(Point::new(x as i64, y as i64));
                    garden_plots.insert(Point::new(x as i64, y as i64));
                }
                '#' => {}
                _ => bail!("Unexpected character: {}", c),
            }
        }
    }
    Ok((start.context("No start")?, garden_plots))
}

fn count_plots_reached(garden_plots: &HashSet<Point>, start: &Point, steps: i64) -> i64 {
    let mut plots_reached = HashSet::from([start.clone()]);
    for _ in 0..steps {
        let mut next_plots_reached = HashSet::new();
        for p in plots_reached {
            for n in p.neighbors4() {
                // 131 is our input width.
                let mapped_n = Point::new(n.x.rem_euclid(131), n.y.rem_euclid(131));
                if garden_plots.contains(&mapped_n) {
                    next_plots_reached.insert(n);
                }
            }
        }
        plots_reached = next_plots_reached;
    }
    plots_reached.len() as i64
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    #[test]
    fn test_part1() {
        let input_path = Path::new("./src/day21/input");
        assert_eq!(part1(input_path).unwrap(), 3847);
    }

    #[test]
    fn test_part2() {
        let input_path = Path::new("./src/day21/input");
        assert_eq!(part2(input_path).unwrap(), 637537341306357);
    }
}
