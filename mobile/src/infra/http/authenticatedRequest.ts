import { ApiError, apiRequest } from './apiClient';

// Una instancia por sesión. Nunca agregar el token al diagnóstico público de salud.
export function crearPeticionAutenticada(token: string, alVencer?: () => void) {
  return async (ruta: string, opciones: RequestInit = {}): Promise<unknown> => {
    if (!token) throw new ApiError('http', 'Iniciá sesión para consultar datos reales.', 401);
    const headers = new Headers(opciones.headers);
    headers.set('Authorization', `Bearer ${token}`);
    try { return await apiRequest<unknown>(ruta, { ...opciones, headers }); }
    catch (e) { if (e instanceof ApiError && e.status === 401) alVencer?.(); throw e; }
  };
}
