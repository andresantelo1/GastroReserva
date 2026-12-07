import { ApiError, apiRequest, jsonBody } from './apiClient';
import { crearPeticionAutenticada } from './authenticatedRequest';
import type { AccesoGuardado } from '../../security/tokenStorage';
export type RolApp = 'ADMINISTRADOR' | 'HOST' | 'CLIENTE' | 'MESERO';
export type SesionRemota = Readonly<{ token: string; expiresAt: number; usuarioId: number; nombre: string; rol: RolApp }>;
export const destinoSesion = (rol: RolApp) => rol === 'CLIENTE' ? '/mi' : rol === 'MESERO' ? '/atencion' : '/remoto';
function identidad(valor: unknown): Pick<SesionRemota, 'usuarioId' | 'nombre' | 'rol'> {
  if (!valor || typeof valor !== 'object' || !('nombre' in valor) || typeof valor.nombre !== 'string'
    || !('activo' in valor) || valor.activo !== true || !('rol' in valor)
    || !('id' in valor) || !Number.isSafeInteger(valor.id) || Number(valor.id) <= 0) {
    throw new ApiError('formato', 'Respuesta de sesión inválida o cuenta inactiva.');
  }
  if (!['ADMINISTRADOR', 'HOST', 'CLIENTE', 'MESERO'].includes(String(valor.rol))) {
    throw new ApiError('formato', 'El servidor devolvió un rol desconocido.');
  }
  return { usuarioId: valor.id as number, nombre: valor.nombre, rol: valor.rol as RolApp };
}
export async function iniciarSesion(email: string, password: string, signal?: AbortSignal): Promise<SesionRemota> {
  const sesion = await iniciarSesionApp(email, password, signal);
  if (sesion.rol !== 'ADMINISTRADOR' && sesion.rol !== 'HOST') throw new ApiError('http', 'Este laboratorio requiere ADMINISTRADOR o HOST. Usá el acceso principal para cliente o mesero.', 403);
  return sesion;
}
export async function registrarCliente(nombre: string, email: string, password: string, signal?: AbortSignal): Promise<void> {
  const usuario = await apiRequest<unknown>('/auth/register', { method: 'POST', signal, ...jsonBody({ nombre: nombre.trim(), email: email.trim().toLowerCase(), password }) });
  if (identidad(usuario).rol !== 'CLIENTE') throw new ApiError('formato', 'El registro no devolvió una cuenta de cliente.');
}
export async function iniciarSesionApp(email: string, password: string, signal?: AbortSignal): Promise<SesionRemota> {
  const valor = await apiRequest<unknown>('/auth/login', { method: 'POST', ...jsonBody({ email: email.trim().toLowerCase(), password }), signal });
  if (!valor || typeof valor !== 'object') throw new ApiError('formato', 'Respuesta de sesión inválida.');
  const v = valor as Record<string, unknown>;
  const u = v.usuario as Record<string, unknown> | undefined;
  if (typeof v.accessToken !== 'string' || !v.accessToken || v.tokenType !== 'Bearer' || typeof v.expiresAt !== 'string'
    || !Number.isFinite(Date.parse(v.expiresAt)) || Date.parse(v.expiresAt) <= Date.now()
    || !u || typeof u.nombre !== 'string' || u.activo !== true) throw new ApiError('formato', 'Respuesta de sesión inválida o vencida.');
  return { token: v.accessToken, expiresAt: Date.parse(v.expiresAt), ...identidad(u) };
}

export async function restaurarSesion(acceso: AccesoGuardado, signal?: AbortSignal): Promise<SesionRemota> {
  if (acceso.expiresAt <= Date.now()) throw new ApiError('http', 'La sesión venció. Iniciá sesión nuevamente.', 401);
  const usuario = await crearPeticionAutenticada(acceso.token)('/auth/me', { signal });
  if (acceso.expiresAt <= Date.now()) throw new ApiError('http', 'La sesión venció. Iniciá sesión nuevamente.', 401);
  // El rol vigente lo confirma el backend, nunca un rol guardado ni un JWT decodificado sin validar.
  return { ...acceso, ...identidad(usuario) };
}
