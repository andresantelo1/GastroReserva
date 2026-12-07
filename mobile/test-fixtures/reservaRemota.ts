import type { ReservaDto, HistorialReservaDto } from '../src/infra/http/reservasApi';
import type { ClienteDto } from '../src/infra/http/clientesApi';
export const cliente: ClienteDto = { id: 42, nombre: 'Rosa API', email: 'rosa@ejemplo.test', telefono: null, activo: true, usuarioId: null, version: 0, creadoEn: '2026-11-27T10:00:00Z', actualizadoEn: '2026-11-27T10:00:00Z' };
export const reserva: ReservaDto = {
  id: 81, cliente, mesa: { id: 12, numero: 7, capacidad: 4, zona: { id: 2, nombre: 'Terraza', activa: true } },
  turno: { id: 5, nombre: 'Almuerzo API', horaInicio: '12:00:00', horaFin: '15:00:00', capacidadMaxima: 40 },
  fecha: '2030-12-20', inicio: '2030-12-20T12:00:00', fin: '2030-12-20T15:00:00', cantidadPersonas: 2,
  estado: 'SOLICITADA', observaciones: null, version: 3, creadoPorUsuarioId: 1, creadoEn: '2026-11-27T10:00:00Z', actualizadoEn: '2026-11-27T10:00:00Z',
};
export const evento: HistorialReservaDto = { id: 9, tipoEvento: 'CREACION', estadoAnterior: null, estadoNuevo: 'SOLICITADA', motivo: 'Reserva creada', cambiadoPorUsuarioId: 1, cambiadoPorNombre: 'Operador QA', creadoEn: reserva.creadoEn, clienteAnteriorId: null, clienteNuevoId: null, observacionesAnteriores: null, observacionesNuevas: null };
