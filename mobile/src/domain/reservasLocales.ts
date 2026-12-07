import type { Cliente, Reserva } from '../models/gastroreserva';
import { validarReserva, type CatalogosReserva, type ReservaRevisada } from './validaciones';
import { clienteEstaActivo, consumeCapacidad, intervaloLocal, mesaOcupada, permiteCorregir } from './gastroReservaRules';

export type CorreccionReserva = { id: number; clienteId: number; observaciones: string; motivo: string; version: number };

/** Simulación RN-01/RN-02 con datos locales; el servidor seguirá siendo la autoridad final. */
export function errorAltaReserva(datos: ReservaRevisada, catalogos: CatalogosReserva, reservas: readonly Reserva[]): string | null {
  const campos = validarReserva({ ...datos, cantidadPersonas: String(datos.cantidadPersonas) }, catalogos);
  if (Object.keys(campos).length) return Object.values(campos)[0]!;
  const turno = catalogos.turnos.find(t => t.id === datos.turnoId)!;
  const intervalo = intervaloLocal(datos.fecha.trim(), turno.horaInicio, turno.horaFin);
  const activas = reservas.filter(r => consumeCapacidad(r.estado));
  if (mesaOcupada(datos.mesaId, intervalo, reservas)) return 'La mesa ya tiene una reserva que se solapa con ese horario de ejemplo.';
  const ocupadas = activas.filter(r => r.fecha === datos.fecha.trim() && r.turnoId === datos.turnoId)
    .reduce((total, r) => total + r.cantidadPersonas, 0);
  if (ocupadas + datos.cantidadPersonas > turno.capacidadMaxima) return `El turno de ejemplo sólo tiene ${Math.max(0, turno.capacidadMaxima - ocupadas)} lugares libres.`;
  return null;
}

export function errorCorreccionReserva(datos: CorreccionReserva, reserva: Reserva | undefined, clientes: readonly Cliente[]): string | null {
  if (!reserva) return 'Reserva no encontrada.';
  if (!permiteCorregir(reserva.estado)) return 'Sólo una reserva SOLICITADA permite corregir cliente y observaciones.';
  if (reserva.version !== datos.version) return 'La reserva cambió. Volvé a abrir su ficha antes de guardar.';
  if (!clienteEstaActivo(datos.clienteId, clientes)) return 'Seleccioná un cliente activo de la lista.';
  if (!datos.motivo.trim() || datos.motivo.trim().length > 500) return 'Explicá el motivo de la corrección (máximo 500 caracteres).';
  if (datos.observaciones.trim().length > 500) return 'Observaciones: máximo 500 caracteres.';
  return null;
}
