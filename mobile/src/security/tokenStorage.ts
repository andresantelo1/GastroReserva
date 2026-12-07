import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../infra/http/apiClient';

const KEY = 'gastroreserva.access.v1';
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
export type AccesoGuardado = Readonly<{ token: string; expiresAt: number }>;

// Serializa lectura/escritura/borrado: un guardado lento no debe resucitar un logout.
let cola: Promise<unknown> = Promise.resolve();
function enOrden<T>(accion: () => Promise<T>): Promise<T> {
  const resultado = cola.then(accion, accion);
  cola = resultado.catch(() => undefined);
  return resultado;
}
export const tokenStorage = {
  leer: (): Promise<AccesoGuardado | null> => enOrden(async () => {
    const texto = await SecureStore.getItemAsync(KEY, OPTIONS);
    if (!texto) return null;
    let valor: unknown;
    try { valor = JSON.parse(texto); } catch { /* Se descarta el registro dañado abajo. */ }
    if (valor && typeof valor === 'object' && 'token' in valor && typeof valor.token === 'string'
      && valor.token.trim() && 'expiresAt' in valor && typeof valor.expiresAt === 'number'
      && Number.isFinite(valor.expiresAt) && valor.expiresAt > Date.now()
      && 'apiUrl' in valor && valor.apiUrl === API_URL) {
      return { token: valor.token, expiresAt: valor.expiresAt };
    }
    // Tampoco se envía una credencial guardada para otro servidor.
    await SecureStore.deleteItemAsync(KEY, OPTIONS);
    return null;
  }),
  guardar: (acceso: AccesoGuardado): Promise<void> => enOrden(async () => {
    if (!acceso.token.trim() || !Number.isFinite(acceso.expiresAt) || acceso.expiresAt <= Date.now()) {
      throw new Error('El acceso ya venció. Volvé a iniciar sesión.');
    }
    // Proyección explícita: nunca persistir password, correo, nombre o rol.
    await SecureStore.setItemAsync(KEY, JSON.stringify({ token: acceso.token, expiresAt: acceso.expiresAt, apiUrl: API_URL }), OPTIONS);
  }),
  borrar: (): Promise<void> => enOrden(() => SecureStore.deleteItemAsync(KEY, OPTIONS)),
};
