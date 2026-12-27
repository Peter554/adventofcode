use anyhow::Result;
use std::{fs, path::Path};

pub fn part1(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;
    Ok(42)
}

pub fn part2(input_path: &Path) -> Result<i64> {
    let input = fs::read_to_string(input_path)?;
    Ok(42)
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    #[test]
    fn test_part1() {
        let input_path = Path::new("./src/day25/input");
        assert_eq!(part1(input_path).unwrap(), 42);
    }

    #[test]
    fn test_part2() {
        let input_path = Path::new("./src/day25/input");
        assert_eq!(part2(input_path).unwrap(), 42);
    }
}
