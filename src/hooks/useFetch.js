import { useCallback, useEffect, useState } from 'react';

/**
 * Runs `fetcher({ signal })` on mount and whenever `deps` change; the request is
 * aborted on unmount or when it is superseded.
 *
 * `fetcher` may be an inline function: it is intentionally not a dependency,
 * so list anything it reads (an id, for example) in `deps`.
 *
 * @returns {{ data: any, loading: boolean, error: unknown, retry: () => void }}
 */
export default function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });

    fetcher({ signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error?.name === 'AbortError') return;
        setState({ data: null, loading: false, error });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry };
}
