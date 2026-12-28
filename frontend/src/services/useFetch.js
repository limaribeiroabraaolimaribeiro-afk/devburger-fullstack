import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from './api.js';

/** GET com os três estados que toda tela precisa tratar: carregando, erro e dados. */
export function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(url, { signal: controller.signal })
      .then(({ data }) => setState({ data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ data: null, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => {
    setState({ data: null, error: null });
    setAttempt((value) => value + 1);
  }, []);

  return { ...state, loading: !state.data && !state.error, retry };
}
