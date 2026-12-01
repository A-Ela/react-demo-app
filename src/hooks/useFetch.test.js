import { renderHook, waitFor, act } from '@testing-library/react';
import useFetch from './useFetch';

describe('useFetch', () => {
  test('starts in the loading state', async () => {
    const fetcher = jest.fn().mockResolvedValue([]);
    const { result } = renderHook(() => useFetch(fetcher));
    expect(result.current).toMatchObject({ data: null, loading: true, error: null });
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test('resolves with data', async () => {
    const fetcher = jest.fn().mockResolvedValue([1, 2]);
    const { result } = renderHook(() => useFetch(fetcher));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current).toMatchObject({ data: [1, 2], error: null });
  });

  test('exposes the error message on failure', async () => {
    const fetcher = jest.fn().mockRejectedValue(new Error('Boom'));
    const { result } = renderHook(() => useFetch(fetcher));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeNull();
    expect(result.current.error).toEqual(new Error('Boom'));
  });

  test('keeps non-Error rejections as they were thrown', async () => {
    const fetcher = jest.fn().mockRejectedValue('nope');
    const { result } = renderHook(() => useFetch(fetcher));
    await waitFor(() => expect(result.current.error).toBe('nope'));
  });

  test('retry runs the fetcher again and can recover', async () => {
    const fetcher = jest.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce('ok');
    const { result } = renderHook(() => useFetch(fetcher));
    await waitFor(() => expect(result.current.error).toEqual(new Error('x')));

    act(() => result.current.retry());
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe('ok'));
    expect(result.current.error).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  test('refetches when a dependency changes', async () => {
    const fetcher = jest.fn().mockResolvedValue('data');
    const { rerender, result } = renderHook(({ id }) => useFetch(fetcher, [id]), {
      initialProps: { id: 1 },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    rerender({ id: 2 });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test('aborts the in-flight request on unmount', async () => {
    let received;
    const fetcher = jest.fn(({ signal }) => {
      received = signal;
      return new Promise(() => {});
    });
    const { unmount } = renderHook(() => useFetch(fetcher));
    expect(received.aborted).toBe(false);
    unmount();
    expect(received.aborted).toBe(true);
  });

  test('ignores AbortError rejections (no error state)', async () => {
    const abortError = Object.assign(new Error('aborted'), { name: 'AbortError' });
    const fetcher = jest.fn().mockRejectedValue(abortError);
    const { result } = renderHook(() => useFetch(fetcher));
    await act(async () => {});
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(true);
  });
});
