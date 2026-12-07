import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import { crearClientesApi } from '../infra/http/clientesApi';
import { crearReservasApi } from '../infra/http/reservasApi';
import { crearFotosApi } from '../infra/http/fotosApi';
import { restaurarSesion, type SesionRemota } from '../infra/http/authApi';
import { ApiError } from '../infra/http/apiClient';
import { tokenStorage } from '../security/tokenStorage';
import { crearClienteAppApi } from '../infra/http/clienteAppApi';
import { crearMeseroApi } from '../infra/http/meseroApi';

type Problema = { accion: 'restaurar' | 'borrar'; mensaje: string } | null;
type Valor = {
  sesion: SesionRemota | null; cargando: boolean; problema: Problema;
  entrar: (sesion: SesionRemota, signal?: AbortSignal) => Promise<void>;
  salir: () => Promise<void>; reintentar: () => Promise<void>;
  clientesApi: ReturnType<typeof crearClientesApi>;
  reservasApi: ReturnType<typeof crearReservasApi>;
  fotosApi: ReturnType<typeof crearFotosApi>;
  clienteAppApi: ReturnType<typeof crearClienteAppApi>;
  meseroApi: ReturnType<typeof crearMeseroApi>;
};
const Contexto = createContext<Valor | null>(null);
export function RemoteSessionProvider({ children }: PropsWithChildren) {
  const [sesion, setSesion] = useState<SesionRemota | null>(null);
  const [cargando, setCargando] = useState(true);
  const [problema, setProblema] = useState<Problema>(null);
  const actual = useRef<SesionRemota | null>(null);
  const generacion = useRef(0);
  const montado = useRef(true);
  const consulta = useRef<AbortController | null>(null);
  const publicar = useCallback((s: SesionRemota | null) => {
    actual.current = s;
    if (montado.current) setSesion(s);
  }, []);

  const salir = useCallback(async () => {
    const turno = ++generacion.current;
    consulta.current?.abort();
    publicar(null); // Cierra pantallas aunque falle el almacenamiento.
    setCargando(true); setProblema(null);
    try { await tokenStorage.borrar(); }
    catch {
      if (montado.current && turno === generacion.current) setProblema({ accion: 'borrar', mensaje: 'El acceso está bloqueado, pero no pudimos borrar la sesión del dispositivo. Reintentá antes de cerrar la app o volver a ingresar.' });
    } finally {
      if (montado.current && turno === generacion.current) setCargando(false);
    }
  }, [publicar]);

  const restaurar = useCallback(async () => {
    const turno = ++generacion.current;
    consulta.current?.abort();
    const controller = new AbortController(); consulta.current = controller;
    publicar(null); setCargando(true); setProblema(null);
    try {
      const acceso = await tokenStorage.leer();
      if (turno !== generacion.current || !montado.current) return;
      if (acceso) {
        const vigente = await restaurarSesion(acceso, controller.signal);
        if (turno === generacion.current && montado.current) publicar(vigente);
      }
    } catch (e) {
      if (turno !== generacion.current || !montado.current) return;
      if (e instanceof ApiError && (e.status === 401 || e.status === 403 || e.kind === 'formato')) {
        await salir();
      } else {
        setProblema({ accion: 'restaurar', mensaje: 'No pudimos comprobar la sesión guardada. Revisá la conexión y el backend, y reintentá. También podés descartarla para iniciar sesión de nuevo.' });
      }
    } finally {
      if (turno === generacion.current && montado.current) setCargando(false);
    }
  }, [publicar, salir]);

  const entrar = useCallback(async (s: SesionRemota, signal?: AbortSignal) => {
    const turno = ++generacion.current;
    consulta.current?.abort();
    if (signal?.aborted) throw new ApiError('cancelado', 'Acceso cancelado.');
    try { await tokenStorage.guardar(s); }
    catch {
      if (turno === generacion.current) {
        publicar(null);
        try { await tokenStorage.borrar(); }
        catch {
          if (montado.current && turno === generacion.current) setProblema({ accion: 'borrar', mensaje: 'No se pudo guardar ni limpiar el acceso del dispositivo. Reintentá borrar la sesión antes de volver a ingresar.' });
        }
      }
      throw new Error('No se pudo guardar el acceso de forma segura. No se abrió la sesión. Reintentá en Android.');
    }
    if (signal?.aborted || !montado.current || turno !== generacion.current || s.expiresAt <= Date.now()) {
      // Un logout/otro login ya tiene su operación encolada después del guardado.
      if (turno === generacion.current) await tokenStorage.borrar();
      throw new ApiError('cancelado', 'Acceso cancelado.');
    }
    setProblema(null); setCargando(false); publicar(s);
  }, [publicar]);

  useEffect(() => {
    montado.current = true;
    void restaurar();
    return () => { montado.current = false; ++generacion.current; consulta.current?.abort(); };
  }, [restaurar]);

  useEffect(() => {
    if (!sesion) return;
    let timer: ReturnType<typeof setTimeout>;
    const comprobar = () => {
      if (actual.current !== sesion) return;
      const restante = sesion.expiresAt - Date.now();
      if (restante <= 0) { void salir(); return; }
      clearTimeout(timer);
      timer = setTimeout(comprobar, Math.min(restante, 2_147_483_647));
    };
    comprobar();
    const listener = AppState.addEventListener('change', estado => { if (estado === 'active') comprobar(); });
    return () => { clearTimeout(timer); listener.remove(); };
  }, [sesion, salir]);
  const alVencer = useCallback(() => {
    // Un 401 tardío no borra el acceso de otra persona.
    if (sesion && actual.current === sesion) void salir();
  }, [sesion, salir]);
  const clientesApi = useMemo(() => crearClientesApi(sesion?.token ?? '', alVencer), [sesion, alVencer]);
  const reservasApi = useMemo(() => crearReservasApi(sesion?.token ?? '', alVencer), [sesion, alVencer]);
  const fotosApi = useMemo(() => crearFotosApi(sesion?.token ?? '', alVencer), [sesion, alVencer]);
  const clienteAppApi = useMemo(() => crearClienteAppApi(sesion?.token ?? '', alVencer), [sesion, alVencer]);
  const meseroApi = useMemo(() => crearMeseroApi(sesion?.token ?? '', alVencer), [sesion, alVencer]);
  const reintentar = problema?.accion === 'borrar' ? salir : restaurar;
  const valor = useMemo(() => ({ sesion, cargando, problema, entrar, salir, reintentar, clientesApi, reservasApi, fotosApi, clienteAppApi, meseroApi }), [sesion, cargando, problema, entrar, salir, reintentar, clientesApi, reservasApi, fotosApi, clienteAppApi, meseroApi]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
export function useRemoteSession() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('Falta RemoteSessionProvider.');
  return valor;
}
