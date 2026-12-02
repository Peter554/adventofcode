import { map, pipe, sort, zip } from "remeda";

export const part1 = (input: string): number => {
  const waypoints = pipe(
    ["r", ...input.trim()],
    map((wp) => "roygbv".indexOf(wp)),
  );
  return pipe(waypoints, getDistance);
};

export const part2 = (input: string): number => {
  // Idea: Descending is best, but we have to start with "r" (boundary condition).
  // So re-map "r" to 5 so that it comes first.
  const waypoints = pipe(
    ["r", ...input.trim()],
    map((wp) => "oygbvr".indexOf(wp)),
    sort((a, b) => b - a), // Descending
  );
  return pipe(waypoints, getDistance);
};

const getDistance = (waypoints: number[]): number => {
  const pairs = zip(waypoints, waypoints.slice(1));
  return pairs.reduce(
    (distance, [previousWp, nextWp]) =>
      nextWp > previousWp
        ? distance + (nextWp - previousWp)
        : distance + (6 - (previousWp - nextWp)),
    0,
  );
};
