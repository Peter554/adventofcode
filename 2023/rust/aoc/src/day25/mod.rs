use anyhow::{Context, Result, bail};
use itertools::Itertools;
use slotmap::{SecondaryMap, SlotMap, new_key_type};
use std::{
    collections::{HashMap, HashSet, VecDeque},
    fs,
    path::Path,
};

pub fn part1(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;

    let mut graph = Graph::new();
    for line in input.trim().lines() {
        let (from_node, to_nodes) = line.split_once(": ").context("invalid line")?;
        let from_node = graph.add_node(from_node);
        for to_node in to_nodes.split_whitespace() {
            let to_node = graph.add_node(to_node);
            graph.add_edge(from_node, to_node);
            graph.add_edge(to_node, from_node);
        }
    }

    // Idea:
    // Max-flow / Min-cut
    // Take pairs of Graph nodes (S, T), then:
    // - Find 3 different edge-disjoint paths from S -> T
    // - Try to find a 4th path
    //   - 4th path found => S and T are on same side of cut, try another (S, T)
    //   - No path found => S and T are on different sides of the cut.
    //     A BFS from S excluding the 3 paths will find the size of the component containing S.
    let s = graph.nodes.keys().next().context("graph is empty")?;
    for t in graph.nodes.keys() {
        if s == t {
            continue;
        }
        let mut excluded_edges = HashSet::new();
        for _ in 0..3 {
            let bfs = graph.bfs(s, &excluded_edges)?;
            let path = bfs.path(t);
            let path = match path {
                // None means we couldn't find a path.
                None => bail!("failed to find 3 paths"),
                Some(path) => path,
            };
            // Add the path to the excluded edges.
            for (a, b) in path.iter().tuple_windows() {
                if excluded_edges.contains(&(*b, *a)) {
                    // If the edge b -> a is already in the excluded_edges
                    // then remove it. We want to find edge-disjoint paths from s to t.
                    // 1st path found: s -> b -> a -> t
                    // 2nd path found s -> a -> b -> t
                    // These paths are not edge-disjoint.
                    // By removing b -> a from excluded_edges it's as if we had originally found:
                    // 1st path found: s -> b -> t
                    // 2nd path found s -> a -> t
                    excluded_edges.remove(&(*b, *a));
                } else {
                    excluded_edges.insert((*a, *b));
                }
            }
        }

        let bfs = graph.bfs(s, &excluded_edges)?;
        let path = bfs.path(t);
        match path {
            // If we find a 4th path then S and T are on the same side of the cut. Continue and try a different pair.
            Some(_) => continue,
            // No path => S and T are on different sides of the cut.
            None => {
                let first_component_size = bfs.parents.len();
                let product = first_component_size * (graph.nodes.len() - first_component_size);
                return Ok(product as i64);
            }
        }
    }

    bail!("failed to solve");
}

new_key_type! { struct NodeKey; }

#[derive(Debug, Default)]
struct Graph {
    index: HashMap<String, NodeKey>,
    nodes: SlotMap<NodeKey, String>,
    edges: SecondaryMap<NodeKey, HashSet<NodeKey>>,
}

impl Graph {
    fn new() -> Self {
        Self::default()
    }

    fn add_node(&mut self, name: &str) -> NodeKey {
        if let Some(&node) = self.index.get(name) {
            // Already in the graph
            return node;
        }
        let node = self.nodes.insert(name.to_string());
        self.index.insert(name.to_string(), node);
        self.edges.insert(node, HashSet::new());
        node
    }

    fn add_edge(&mut self, a: NodeKey, b: NodeKey) {
        self.edges[a].insert(b);
        self.edges[b].insert(a);
    }

    fn bfs(&self, s: NodeKey, excluded_edges: &HashSet<(NodeKey, NodeKey)>) -> Result<Bfs> {
        let mut parents: HashMap<NodeKey, NodeKey> = HashMap::from([(s, s)]);
        let mut queue = VecDeque::from([s]);
        while let Some(node) = queue.pop_front() {
            for neighbour in &self.edges[node] {
                if excluded_edges.contains(&(node, *neighbour)) {
                    // excluded_edges is directed, so only check for node -> neighbour.
                    continue;
                }
                if !parents.contains_key(neighbour) {
                    parents.insert(*neighbour, node);
                    queue.push_back(*neighbour);
                }
            }
        }

        Ok(Bfs { source: s, parents })
    }
}

#[derive(Debug, Default)]
struct Bfs {
    source: NodeKey,
    parents: HashMap<NodeKey, NodeKey>,
}

impl Bfs {
    fn path(&self, t: NodeKey) -> Option<Vec<NodeKey>> {
        self.parents.get(&t)?;
        let mut path = vec![t];
        loop {
            let parent = self.parents[path.last().unwrap()];
            path.push(parent);
            if parent == self.source {
                break;
            }
        }
        Some(path.into_iter().rev().collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    #[test]
    fn test_part1() {
        let input_path = Path::new("./src/day25/input");
        assert_eq!(part1(input_path).unwrap(), 592171);
    }
}
