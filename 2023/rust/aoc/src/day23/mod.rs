use anyhow::{Context, Result, bail};
use std::{
    collections::{HashMap, HashSet},
    fs,
    path::Path,
};

use crate::utils::point2d;

type Point2D = point2d::Point2D<i64>;

pub fn part1(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;

    let map = parse_input(&input)?;
    let graph = to_graph(map);

    let start = graph
        .keys()
        .find(|p| p.y == 0)
        .context("graph is missing source")?;
    let y_max = graph.keys().map(|p| p.y).max().context("graph is empty")?;
    let target = graph
        .keys()
        .find(|p| p.y == y_max)
        .context("graph is missing target")?;

    longest_path_length(&graph, start, target)
}

pub fn part2(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;

    let map = parse_input(&input)?;

    // Flatten the terrain.
    let map = map.into_keys().map(|p| (p, Terrain::Flat)).collect();

    let graph = to_graph(map);

    let start = graph
        .keys()
        .find(|p| p.y == 0)
        .context("graph is missing source")?;
    let y_max = graph.keys().map(|p| p.y).max().context("graph is empty")?;
    let target = graph
        .keys()
        .find(|p| p.y == y_max)
        .context("graph is missing target")?;

    let graph = compress_graph(&graph, start, target);

    longest_path_length(&graph, start, target)
}

fn parse_input(input: &str) -> Result<HashMap<Point2D, Terrain>> {
    let mut map = HashMap::new();
    for (y, line) in input.trim().lines().enumerate() {
        for (x, c) in line.chars().enumerate() {
            if c == '#' {
                continue;
            }
            let terrain = match c {
                '.' => Terrain::Flat,
                '>' => Terrain::SlopeRight,
                '<' => Terrain::SlopeLeft,
                '^' => Terrain::SlopeUp,
                'v' => Terrain::SlopeDown,
                _ => bail!("unexpected terrain type"),
            };
            map.insert(Point2D::new(x as i64, y as i64), terrain);
        }
    }
    Ok(map)
}

#[derive(Debug)]
enum Terrain {
    Flat,
    SlopeLeft,
    SlopeRight,
    SlopeUp,
    SlopeDown,
}

type Graph = HashMap<Point2D, HashMap<Point2D, i64>>;

fn to_graph(map: HashMap<Point2D, Terrain>) -> Graph {
    let mut graph = HashMap::new();
    for p in map.keys() {
        graph.insert(p.clone(), HashMap::new());
    }
    for (p, terrain) in &map {
        let candidate_neighbours = match terrain {
            Terrain::Flat => vec![
                Point2D::new(p.x - 1, p.y),
                Point2D::new(p.x + 1, p.y),
                Point2D::new(p.x, p.y - 1),
                Point2D::new(p.x, p.y + 1),
            ],
            Terrain::SlopeLeft => vec![Point2D::new(p.x - 1, p.y)],
            Terrain::SlopeRight => vec![Point2D::new(p.x + 1, p.y)],
            Terrain::SlopeUp => vec![Point2D::new(p.x, p.y - 1)],
            Terrain::SlopeDown => vec![Point2D::new(p.x, p.y + 1)],
        };
        let neighbours = candidate_neighbours
            .into_iter()
            .filter(|np| map.contains_key(np))
            .map(|np| (np, 1))
            .collect();
        graph.insert(p.clone(), neighbours);
    }
    graph
}

fn longest_path_length(graph: &Graph, start: &Point2D, target: &Point2D) -> Result<i64> {
    dfs(graph, start, target, 0, &mut HashSet::from([start.clone()]))?.context("no path found")
}

fn dfs(
    graph: &Graph,
    p: &Point2D,
    target: &Point2D,
    distance_to_p: i64,
    seen: &mut HashSet<Point2D>,
) -> Result<Option<i64>> {
    let mut longest_path_length: Option<i64> = None;
    for (neighbour, edge_weight) in graph.get(p).context("node not found in graph")? {
        if seen.contains(neighbour) {
            continue;
        }
        seen.insert(neighbour.clone());
        if neighbour == target {
            longest_path_length = longest_path_length.max(Some(distance_to_p + edge_weight));
        } else {
            if let Some(path_length) =
                dfs(graph, neighbour, target, distance_to_p + edge_weight, seen)?
            {
                longest_path_length = longest_path_length.max(Some(path_length));
            }
        }
        seen.remove(neighbour);
    }
    Ok(longest_path_length)
}

fn compress_graph(graph: &Graph, start: &Point2D, target: &Point2D) -> Graph {
    let mut compressed_graph: Graph = HashMap::new();

    let junctions = graph
        .iter()
        .filter_map(|(p, neighbours)| {
            if neighbours.len() > 2 || p == start || p == target {
                Some(p)
            } else {
                None
            }
        })
        .cloned()
        .collect::<HashSet<_>>();

    for junction in &junctions {
        compressed_graph.insert(junction.clone(), HashMap::new());
    }

    for junction in &junctions {
        let junction_edges = compressed_graph.entry(junction.clone()).or_default();
        for neighbour in graph.get(junction).unwrap().keys() {
            let (next_junction, distance) =
                get_distance_to_next_junction(graph, junction, neighbour, &junctions);
            if next_junction == *junction {
                continue;
            }
            junction_edges.insert(
                next_junction.clone(),
                junction_edges
                    .get(&next_junction)
                    .cloned()
                    .max(Some(distance))
                    .unwrap(),
            );
        }
    }

    compressed_graph
}

fn get_distance_to_next_junction(
    graph: &Graph,
    junction: &Point2D,
    via: &Point2D,
    junctions: &HashSet<Point2D>,
) -> (Point2D, i64) {
    let mut distance = graph[junction][via];
    let mut path = vec![junction.clone(), via.clone()];
    loop {
        let current = path.last().unwrap();
        if junctions.contains(current) {
            return (current.clone(), distance);
        }
        let previous = path.get(path.len() - 2).unwrap();
        let mut current_edges = graph.get(current).unwrap().clone();
        current_edges.remove(previous); // Don't go back to the previous node
        let (next, edge_weight) = current_edges.iter().next().unwrap();
        path.push(next.clone());
        distance += edge_weight;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    #[test]
    fn test_part1() {
        let input_path = Path::new("./src/day23/input");
        assert_eq!(part1(input_path).unwrap(), 2250);
    }

    #[test]
    fn test_part2() {
        let input_path = Path::new("./src/day23/input");
        assert_eq!(part2(input_path).unwrap(), 6470);
    }
}
