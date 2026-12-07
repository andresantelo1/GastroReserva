import { esFechaValida } from './validaciones';
import type { EstadoReserva } from '../models/gastroreserva';
import type { EstadoPedido } from '../models/pedido';
export const puedeCancelar = (estado: EstadoReserva) => estado === 'SOLICITADA' || estado === 'CONFIRMADA';
export const puedeOpinar = (estado: EstadoReserva, opinada: boolean) => estado === 'FINALIZADA' && !opinada;
export function enteroTexto(v: string, max = 2147483647) { return /^\d+$/.test(v.trim()) && Number.isSafeInteger(Number(v)) && Number(v) >= 1 && Number(v) <= max; }
export function validarConsulta(fecha: string, personas: string, turnoId: number | null): string {
  if (!esFechaValida(fecha)) return 'Escribí una fecha real con formato AAAA-MM-DD.';
  if (!enteroTexto(personas)) return 'Ingresá una cantidad de personas entera y mayor que cero.';
  if (!turnoId) return 'Elegí un turno.';
  return '';
}
export function validarRegistro(nombre: string, email: string, password: string, repetida: string): string {
  if (!nombre.trim() || nombre.trim().length > 120) return 'Escribí tu nombre (hasta 120 caracteres).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 255) return 'Escribí un correo válido.';
  if (!password.trim() || password.length < 8 || password.length > 72) return 'La contraseña debe tener entre 8 y 72 caracteres.';
  if (password !== repetida) return 'Las contraseñas no coinciden.';
  return '';
}
export const etiquetasEstado: Record<EstadoReserva | EstadoPedido, string> = {
  SOLICITADA: 'Pendiente de confirmación', CONFIRMADA: 'Confirmada', SENTADA: 'En atención', FINALIZADA: 'Visita finalizada', CANCELADA: 'Cancelada', NO_SHOW: 'No asistió',
  ABIERTO: 'Abierto', EN_PREPARACION: 'En preparación', SERVIDO: 'Servido', CERRADO: 'Cerrado', CANCELADO: 'Cancelado',
};
export const siguientesPedido: Record<EstadoPedido, readonly EstadoPedido[]> = { ABIERTO: ['EN_PREPARACION', 'CANCELADO'], EN_PREPARACION: ['SERVIDO', 'CANCELADO'], SERVIDO: ['CERRADO'], CERRADO: [], CANCELADO: [] };
