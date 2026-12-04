export const orFail =
  (message: string) =>
  <T>(result: T | undefined): T => {
    if (result === undefined) {
      throw new Error(message);
    }
    return result;
  };
