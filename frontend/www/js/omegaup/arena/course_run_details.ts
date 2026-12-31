// Only show the result of the most recent request when requests overlap.
export function createCourseRunDetailsLoader() {
  let latestRequest = 0;
  return async function load<T>(
    clear: () => void,
    fetch: () => Promise<T>,
    show: (details: T) => void,
  ): Promise<void> {
    const request = ++latestRequest;
    clear();
    const details = await fetch();
    if (request === latestRequest) {
      show(details);
    }
  };
}
