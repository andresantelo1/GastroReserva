import { useEffect, useRef, useState } from 'react';

// No hay reintentos automáticos de escrituras: ante un timeout, consultar el servidor.
export function useAppMutation() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);
  async function run<T>(accion: (signal: AbortSignal) => Promise<T>, alCompletar: (v: T) => void) {
    if (request.current) return;
    const c = new AbortController(); request.current = c; setBusy(true); setError('');
    try { const valor = await accion(c.signal); if (request.current === c) alCompletar(valor); }
    catch (e) { if (request.current === c) setError(e instanceof Error ? e.message : 'No se pudo completar la operación.'); }
    finally { if (request.current === c) { request.current = null; setBusy(false); } }
  }
  return { busy, error, setError, run };
}
