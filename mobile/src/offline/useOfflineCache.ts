import { useEffect, useMemo, useRef } from 'react';
import { API_URL } from '../infra/http/apiClient';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { ambitoCache, crearCache } from './cache';
import { abrirCache } from './database';
const almacen = crearCache(abrirCache);

export function useOfflineCache() {
  const { sesion, clientesApi } = useRemoteSession();
  const sesionActual = useRef(sesion);
  sesionActual.current = sesion;
  const montado = useRef(true);
  const controles = useRef(new Set<AbortController>());
  useEffect(() => {
    montado.current = true;
    const activos = controles.current;
    return () => { montado.current = false; activos.forEach(c => c.abort()); activos.clear(); };
  }, [sesion]);
  return useMemo(() => {
    async function ejecutar<T>(accion: (ambito: string, signal: AbortSignal) => Promise<T>) {
      if (!sesion || sesionActual.current !== sesion || sesion.expiresAt <= Date.now() || !montado.current) throw new Error('Iniciá sesión nuevamente. Los pendientes se conservan para la misma cuenta.');
      const control = new AbortController(); controles.current.add(control);
      try { return await accion(ambitoCache(API_URL, sesion.usuarioId), control.signal); }
      finally { controles.current.delete(control); }
    }
    return {
      listar: () => ejecutar((a, s) => almacen.listar(a, s)),
      guardar: (id: number, version: number, valor: Parameters<typeof almacen.guardar>[3]) => ejecutar((a, s) => almacen.guardar(a, id, version, valor, s)),
      descartar: (id: number) => ejecutar((a, s) => almacen.descartar(a, id, s)),
      descargar: () => ejecutar((a, s) => almacen.descargar(a, clientesApi, s)),
      sincronizar: () => ejecutar((a, s) => almacen.sincronizar(a, clientesApi, s)),
    };
  }, [sesion, clientesApi]);
}
