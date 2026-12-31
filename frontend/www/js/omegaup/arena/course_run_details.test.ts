import { createCourseRunDetailsLoader } from './course_run_details';

describe('course run details', () => {
  it('clears old details before the next request finishes', async () => {
    const load = createCourseRunDetailsLoader();
    let displayed: string | null = 'old submission';
    let resolveRequest: (value: string) => void = () => {};
    const pending = new Promise<string>((resolve) => {
      resolveRequest = resolve;
    });

    const result = load(
      () => (displayed = null),
      () => pending,
      (details) => (displayed = details),
    );
    expect(displayed).toBeNull();

    resolveRequest('new submission');
    await result;
    expect(displayed).toBe('new submission');
  });

  it('ignores an older response after a newer request', async () => {
    const load = createCourseRunDetailsLoader();
    const show = jest.fn();
    let resolveFirst: (value: string) => void = () => {};
    const first = new Promise<string>((resolve) => {
      resolveFirst = resolve;
    });
    const firstResult = load(
      () => {},
      () => first,
      show,
    );
    await load(
      () => {},
      () => Promise.resolve('second'),
      show,
    );
    resolveFirst('first');
    await firstResult;
    expect(show.mock.calls).toEqual([['second']]);
  });
  it('ignores an older failure but reports the latest failure', async () => {
    const load = createCourseRunDetailsLoader();
    let rejectFirst: (reason: Error) => void = () => {};
    const first = new Promise<string>((_, reject) => {
      rejectFirst = reject;
    });
    const firstResult = load(
      () => {},
      () => first,
      () => {},
    );
    await load(
      () => {},
      () => Promise.resolve('second'),
      () => {},
    );
    rejectFirst(new Error('old failure'));
    await expect(firstResult).resolves.toBeUndefined();

    const error = new Error('latest failure');
    await expect(
      load(
        () => {},
        () => Promise.reject(error),
        () => {},
      ),
    ).rejects.toBe(error);
  });
});
