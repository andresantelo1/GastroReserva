import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
export function useRemoteQuery<T>(fetcher: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  const reload = useCallback(() => {
    active.current?.abort();
    const controller = new AbortController(); active.current = controller;
    setLoading(true); setError(''); setData(null);
    void fetcher(controller.signal).then(value => { if (active.current === controller) setData(value); })
      .catch(e => { if (active.current === controller) setError(e instanceof Error ? e.message : 'No se pudieron cargar los datos.'); })
      .finally(() => { if (active.current === controller) setLoading(false); });
  }, [fetcher]);
  useFocusEffect(useCallback(() => {
    reload();
    return () => { active.current?.abort(); active.current = null; };
  }, [reload]));
  return { data, loading, error, reload };
}
