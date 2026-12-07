import type { Cliente, Reserva } from '../models/gastroreserva';

// Datos ficticios. No son usuarios ni reservas de PostgreSQL.
export const clientesDemo: readonly Cliente[] = [
  { id: 1, nombre: 'Ana Rojas', email: 'ana@ejemplo.test', activo: true },
  { id: 2, nombre: 'Luis Pérez', email: 'luis@ejemplo.test', activo: true },
  { id: 3, nombre: 'Marta López', email: 'marta@ejemplo.test', activo: false },
  { id: 4, nombre: 'Diego Castro', email: 'diego@ejemplo.test', activo: true },
];

export const reservasDemo: readonly Reserva[] = [
  { id: 101, clienteId: 1, mesaId: 11, turnoId: 21, mesaNumero: 1, fecha: '2026-12-20', horaInicio: '12:00', horaFin: '15:30', cantidadPersonas: 4, estado: 'CONFIRMADA', observaciones: '', version: 0 },
  { id: 102, clienteId: 1, mesaId: 12, turnoId: 22, mesaNumero: 2, fecha: '2026-12-21', horaInicio: '19:00', horaFin: '22:00', cantidadPersonas: 2, estado: 'SOLICITADA', observaciones: '', version: 0 },
  { id: 103, clienteId: 2, mesaId: 13, turnoId: 21, mesaNumero: 3, fecha: '2026-12-20', horaInicio: '12:00', horaFin: '15:30', cantidadPersonas: 3, estado: 'CONFIRMADA', observaciones: '', version: 0 },
  // La baja lógica del cliente conserva su historial; no habilita nuevas reservas.
  { id: 104, clienteId: 3, mesaId: 11, turnoId: 21, mesaNumero: 1, fecha: '2026-10-10', horaInicio: '12:00', horaFin: '15:30', cantidadPersonas: 2, estado: 'FINALIZADA', observaciones: '', version: 0 },
  { id: 105, clienteId: 3, mesaId: 12, turnoId: 22, mesaNumero: 2, fecha: '2026-10-15', horaInicio: '19:00', horaFin: '22:00', cantidadPersonas: 4, estado: 'CANCELADA', observaciones: '', version: 0 },
];
