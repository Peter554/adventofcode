export const part1 = (input: string): string => {
  const { seed, passwordStart, passwordLength } = parseInput(input);
  return getPassword(seed, passwordStart, passwordLength);
};

export const part2 = (input: string): string => {
  const { seed, passwordStart, passwordLength } = parseInput(input);
  return getPassword(seed, passwordStart + 100000000000000, passwordLength);
};

const parseInput = (
  input: string,
): { seed: string; passwordStart: number; passwordLength: number } => {
  let seed: string | undefined = undefined;
  let passwordStart: number | undefined = undefined;
  let passwordLength: number | undefined = undefined;

  for (const line of input.trim().split("\n")) {
    if (line.startsWith("Seed:")) {
      seed = line.split(":")[1]!.trim();
    }
    if (line.startsWith("Password start:")) {
      passwordStart = Number(line.split(":")[1]!.trim());
    }
    if (line.startsWith("Password length:")) {
      passwordLength = Number(line.split(":")[1]!.trim());
    }
  }

  if (
    seed === undefined ||
    passwordStart === undefined ||
    passwordLength === undefined
  )
    throw new Error("Invalid input");

  return {
    seed,
    passwordStart,
    passwordLength,
  };
};

const getPassword = (seed: string, start: number, length: number): string => {
  let password = "";
  for (let offset = 0; offset < length; offset++) {
    password += characterAtPosition(seed, start + offset);
  }
  return password;
};

const characterAtPosition = (seed: string, n: number): string => {
  // Base case: n within seed, just return it.
  if (n <= seed.length) return seed[n - 1]!;

  // To find c(n):
  //
  // Let l(m) be length of string at the end of step m.
  // l(m) = seed.length + m(m+1)/2.
  //
  // Let s(m) be the string at the end of step m.
  //
  // Find N such that l(N-1) < n <= l(N).
  // => c(n) is generated in step N from s(N-1).
  //
  // => c(n) = c(2N - (n - l(N-1)))
  //
  // Recurse, but we need N.
  //
  // N can be determined from n using quadratic formula.

  const N = Math.ceil(stepForStringLength(seed, n));

  return characterAtPosition(seed, 2 * N - (n - stringLength(seed, N - 1)));
};

const stringLength = (seed: string, step: number): number => {
  return seed.length + (step * (step + 1)) / 2;
};

const stepForStringLength = (seed: string, stringLength: number): number => {
  // Quadratic formula
  return -1 / 2 + Math.sqrt(1 / 4 - 2 * (seed.length - stringLength));
};
