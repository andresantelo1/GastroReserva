import { ApiError, jsonBody } from './apiClient';
import { crearPeticionAutenticada } from './authenticatedRequest';
import type { ClienteFormValue } from '../../domain/validaciones';

// ClienteResponse: desde V10 incluye versión; nunca se inventa una para un servidor antiguo.
export type ClienteDto = Readonly<{
  id: number; nombre: string; email: string; telefono: string | null; activo: boolean;
  usuarioId: number | null; creadoEn: string; actualizadoEn: string; version: number;
}>;
export type ClienteUpdate = ClienteFormValue & { activo: boolean };
export function clienteDto(valor: unknown): ClienteDto {
  if (!valor || typeof valor !== 'object') throw new ApiError('formato', 'La API no devolvió un cliente válido.');
  const c = valor as Record<string, unknown>;
  if (!Number.isSafeInteger(c.id) || Number(c.id) <= 0 || typeof c.nombre !== 'string' || typeof c.email !== 'string'
    || !(c.telefono === null || typeof c.telefono === 'string') || typeof c.activo !== 'boolean'
    || !(c.usuarioId === null || (Number.isSafeInteger(c.usuarioId) && Number(c.usuarioId) > 0))
    || typeof c.creadoEn !== 'string' || typeof c.actualizadoEn !== 'string'
    || !Number.isSafeInteger(c.version) || Number(c.version) < 0) {
    throw new ApiError('formato', 'La respuesta no coincide con ClienteResponse. Reiniciá el backend actualizado con la migración V10.');
  }
  return { id: c.id as number, nombre: c.nombre, email: c.email, telefono: c.telefono, activo: c.activo,
    usuarioId: c.usuarioId as number | null, creadoEn: c.creadoEn, actualizadoEn: c.actualizadoEn, version: c.version as number };
}

export function crearClientesApi(token: string, alVencer?: () => void) {
  const enviar = crearPeticionAutenticada(token, alVencer);
  function ruta(id: number) {
    if (!Number.isSafeInteger(id) || id <= 0) throw new ApiError('configuracion', 'ID de cliente inválido.');
    return `/clientes/${id}`;
  }
  // Selección explícita: no enviar id, usuarioId, timestamps, version ni campos extra.
  const datos = (v: ClienteFormValue) => ({ nombre: v.nombre.trim(), email: v.email.trim().toLowerCase(), telefono: v.telefono.trim() });
  return {
    async listar(signal?: AbortSignal) {
      const lista = await enviar('/clientes', { signal });
      if (!Array.isArray(lista)) throw new ApiError('formato', 'La API no devolvió una lista de clientes.');
      return lista.map(clienteDto);
    },
    async obtener(id: number, signal?: AbortSignal) { return clienteDto(await enviar(ruta(id), { signal })); },
    async crear(valor: ClienteFormValue) { return clienteDto(await enviar('/clientes', { method: 'POST', ...jsonBody(datos(valor)) })); },
    async editar(id: number, valor: ClienteUpdate) {
      return clienteDto(await enviar(ruta(id), { method: 'PUT', ...jsonBody({ ...datos(valor), activo: valor.activo }) }));
    },
    async sincronizar(id: number, valor: ClienteUpdate, version: number, signal?: AbortSignal) {
      if (!Number.isSafeInteger(version) || version < 0) throw new ApiError('configuracion', 'Falta una versión válida para sincronizar.');
      return clienteDto(await enviar(`${ruta(id)}/sincronizar`, { method: 'PUT', signal,
        ...jsonBody({ ...datos(valor), activo: valor.activo, version }) }));
    },
    async desactivar(id: number) {
      await enviar(ruta(id), { method: 'DELETE' }); // 204, baja lógica: no borra reservas ni historial.
    },
  };
}
