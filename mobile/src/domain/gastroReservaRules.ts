import type { Cliente, EstadoReserva, EventoReservaLocal, Reserva } from '../models/gastroreserva';

/** Reglas puras: no conocen React, pantallas, datos de ejemplo ni HTTP. */
export const clienteExiste = (id: number, clientes: readonly Cliente[]) => clientes.some(c => c.id === id);
export const clienteEstaActivo = (id: number | null, clientes: readonly Cliente[]) => clientes.some(c => c.id === id && c.activo);
export const reservasDe = (clienteId: number, reservas: readonly Reserva[]): Reserva[] => reservas.filter(r => r.clienteId === clienteId);
export const normalizarCorreo = (correo: string) => correo.trim().toLowerCase();
export const correoOcupado = (correo: string, clientes: readonly Cliente[], exceptoId?: number) =>
  clientes.some(c => c.id !== exceptoId && normalizarCorreo(c.email) === normalizarCorreo(correo));

export function puedeEliminarCliente(clienteId: number, reservas: readonly Reserva[], historial: readonly EventoReservaLocal[]): boolean {
  return !reservas.some(r => r.clienteId === clienteId)
    && !historial.some(e => e.antes?.clienteId === clienteId || e.despues.clienteId === clienteId);
}

export const consumeCapacidad = (estado: EstadoReserva) => ['SOLICITADA', 'CONFIRMADA', 'SENTADA'].includes(estado);
export const permiteCancelar = (estado: EstadoReserva) => estado === 'SOLICITADA' || estado === 'CONFIRMADA';
export const permiteCorregir = (estado: EstadoReserva) => estado === 'SOLICITADA';

// UTC sólo como eje de cálculo para fechas/horas de calendario, no como zona del restaurante.
export function intervaloLocal(fecha: string, horaInicio: string, horaFin: string) {
  const inicio = Date.parse(`${fecha}T${horaInicio}:00Z`);
  let fin = Date.parse(`${fecha}T${horaFin}:00Z`);
  if (fin <= inicio) fin += 24 * 60 * 60 * 1000;
  return { inicio, fin };
}

export function mesaOcupada(mesaId: number, intervalo: { inicio: number; fin: number }, reservas: readonly Reserva[]): boolean {
  return reservas.some(r => {
    if (r.mesaId !== mesaId || !consumeCapacidad(r.estado)) return false;
    const otro = intervaloLocal(r.fecha, r.horaInicio, r.horaFin);
    return otro.inicio < intervalo.fin && otro.fin > intervalo.inicio;
  });
}
