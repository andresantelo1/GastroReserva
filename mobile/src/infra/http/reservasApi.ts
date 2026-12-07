import { ApiError, jsonBody } from './apiClient';
import { crearPeticionAutenticada } from './authenticatedRequest';
import type { EstadoReserva } from '../../models/gastroreserva';
import type { MesaOpcion, TurnoOpcion, ReservaRevisada } from '../../domain/validaciones';

export type ReservaDto = Readonly<{
  id: number; cliente: { id: number; nombre: string; email: string; telefono: string | null };
  mesa: { id: number; numero: number; capacidad: number; zona: { id: number; nombre: string; activa: boolean } };
  turno: { id: number; nombre: string; horaInicio: string; horaFin: string; capacidadMaxima: number };
  fecha: string; inicio: string; fin: string; cantidadPersonas: number; estado: EstadoReserva;
  observaciones: string | null; version: number; creadoPorUsuarioId: number; creadoEn: string; actualizadoEn: string;
}>;
export type HistorialReservaDto = Readonly<{
  id: number; tipoEvento: 'CREACION' | 'CAMBIO_ESTADO' | 'CHECK_IN' | 'REASIGNACION' | 'CORRECCION_CLIENTE';
  estadoAnterior: EstadoReserva | null; estadoNuevo: EstadoReserva;
  motivo: string | null; cambiadoPorUsuarioId: number; cambiadoPorNombre: string; creadoEn: string;
  clienteAnteriorId: number | null; clienteNuevoId: number | null;
  observacionesAnteriores: string | null; observacionesNuevas: string | null;
}>;
export type CorreccionReserva = { clienteId: number; observaciones: string; motivo: string; version: number };
const estados: readonly string[] = ['SOLICITADA', 'CONFIRMADA', 'SENTADA', 'FINALIZADA', 'CANCELADA', 'NO_SHOW'];
const fallo = () => new ApiError('formato', 'La respuesta no coincide con el contrato de reservas de GastroReserva.');
function objeto(v: unknown): Record<string, unknown> { if (!v || typeof v !== 'object' || Array.isArray(v)) throw fallo(); return v as Record<string, unknown>; }
function texto(v: unknown): string { if (typeof v !== 'string') throw fallo(); return v; }
function entero(v: unknown, minimo = 1): number { if (!Number.isSafeInteger(v) || Number(v) < minimo) throw fallo(); return v as number; }
function booleano(v: unknown): boolean { if (typeof v !== 'boolean') throw fallo(); return v; }
function nullable<T>(v: unknown, leer: (v: unknown) => T): T | null { return v === null ? null : leer(v); }
function lista<T>(v: unknown, leer: (v: unknown) => T): T[] { if (!Array.isArray(v)) throw fallo(); return v.map(leer); }
function estado(v: unknown): EstadoReserva { if (!estados.includes(texto(v))) throw fallo(); return v as EstadoReserva; }
function turno(v: unknown): ReservaDto['turno'] {
  const t = objeto(v); return { id: entero(t.id), nombre: texto(t.nombre), horaInicio: texto(t.horaInicio), horaFin: texto(t.horaFin), capacidadMaxima: entero(t.capacidadMaxima) };
}
export function reservaDto(v: unknown): ReservaDto {
  const r = objeto(v), c = objeto(r.cliente), m = objeto(r.mesa), z = objeto(m.zona);
  return { id: entero(r.id), cliente: { id: entero(c.id), nombre: texto(c.nombre), email: texto(c.email), telefono: nullable(c.telefono, texto) },
    mesa: { id: entero(m.id), numero: entero(m.numero), capacidad: entero(m.capacidad), zona: { id: entero(z.id), nombre: texto(z.nombre), activa: booleano(z.activa) } },
    turno: turno(r.turno), fecha: texto(r.fecha), inicio: texto(r.inicio), fin: texto(r.fin), cantidadPersonas: entero(r.cantidadPersonas),
    estado: estado(r.estado), observaciones: nullable(r.observaciones, texto), version: entero(r.version, 0),
    creadoPorUsuarioId: entero(r.creadoPorUsuarioId), creadoEn: texto(r.creadoEn), actualizadoEn: texto(r.actualizadoEn) };
}
function eventoDto(v: unknown): HistorialReservaDto {
  const e = objeto(v), tipo = texto(e.tipoEvento);
  if (!['CREACION', 'CAMBIO_ESTADO', 'CHECK_IN', 'REASIGNACION', 'CORRECCION_CLIENTE'].includes(tipo)) throw fallo();
  // Proyección de los campos usados por esta pantalla; no modifica el DTO del backend.
  return { id: entero(e.id), tipoEvento: tipo as HistorialReservaDto['tipoEvento'], estadoAnterior: nullable(e.estadoAnterior, estado), estadoNuevo: estado(e.estadoNuevo),
    motivo: nullable(e.motivo, texto), cambiadoPorUsuarioId: entero(e.cambiadoPorUsuarioId), cambiadoPorNombre: texto(e.cambiadoPorNombre), creadoEn: texto(e.creadoEn),
    clienteAnteriorId: nullable(e.clienteAnteriorId, entero), clienteNuevoId: nullable(e.clienteNuevoId, entero),
    observacionesAnteriores: nullable(e.observacionesAnteriores, texto), observacionesNuevas: nullable(e.observacionesNuevas, texto) };
}
function idValido(id: number) { if (!Number.isSafeInteger(id) || id < 1) throw new ApiError('configuracion', 'ID de reserva o cliente inválido.'); return id; }
export function crearReservasApi(token: string, alVencer?: () => void) {
  const enviar = crearPeticionAutenticada(token, alVencer);
  const ruta = (id: number) => `/reservas/${idValido(id)}`;
  return {
    async listar(clienteId?: number, signal?: AbortSignal) {
      const filtro = clienteId === undefined ? '' : `?clienteId=${idValido(clienteId)}`;
      return lista(await enviar(`/reservas${filtro}`, { signal }), reservaDto);
    },
    async obtener(id: number, signal?: AbortSignal) { return reservaDto(await enviar(ruta(id), { signal })); },
    async historial(id: number, signal?: AbortSignal) { return lista(await enviar(`${ruta(id)}/historial`, { signal }), eventoDto); },
    async crear(v: ReservaRevisada) {
      return reservaDto(await enviar('/reservas/operativas', { method: 'POST', ...jsonBody({ clienteId: v.clienteId, fecha: v.fecha.trim(), turnoId: v.turnoId, mesaId: v.mesaId, cantidadPersonas: v.cantidadPersonas, observaciones: v.observaciones.trim() }) }));
    },
    async corregir(id: number, v: CorreccionReserva) {
      if (!Number.isSafeInteger(v.version) || v.version < 0) throw new ApiError('configuracion', 'Falta una versión válida de la reserva. Volvé a consultar.');
      return reservaDto(await enviar(`${ruta(id)}/datos-cliente`, { method: 'PUT', ...jsonBody({ clienteId: idValido(v.clienteId), observaciones: v.observaciones.trim(), motivo: v.motivo.trim(), version: v.version }) }));
    },
    async cancelar(id: number, motivo: string) {
      return reservaDto(await enviar(`${ruta(id)}/estado`, { method: 'PATCH', ...jsonBody({ estado: 'CANCELADA', motivo: motivo.trim() }) }));
    },
    async mesas(signal?: AbortSignal): Promise<MesaOpcion[]> {
      return lista(await enviar('/mesas?activa=true', { signal }), v => { const m = objeto(v); return { id: entero(m.id), numero: entero(m.numero), capacidad: entero(m.capacidad), activa: booleano(m.activa) }; });
    },
    async turnos(signal?: AbortSignal): Promise<TurnoOpcion[]> {
      return lista(await enviar('/turnos?activo=true', { signal }), v => { const t = objeto(v); return { ...turno(t), activo: booleano(t.activo) }; });
    },
  };
}
