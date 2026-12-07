import type { MesaOpcion, TurnoOpcion } from '../domain/validaciones';

// Catálogos ficticios para la simulación en memoria. No son disponibilidad del restaurante.
// El ID de una mesa no es su número visible ni debe asumirse igual al de PostgreSQL.
export const mesasFormDemo: readonly MesaOpcion[] = [
  { id: 11, numero: 1, capacidad: 4, activa: true },
  { id: 12, numero: 2, capacidad: 2, activa: true },
  { id: 13, numero: 3, capacidad: 6, activa: true },
];
export const turnosFormDemo: readonly TurnoOpcion[] = [
  { id: 21, nombre: 'Almuerzo (12:00–15:30)', activo: true, horaInicio: '12:00', horaFin: '15:30', capacidadMaxima: 10 },
  { id: 22, nombre: 'Cena (19:00–22:00)', activo: true, horaInicio: '19:00', horaFin: '22:00', capacidadMaxima: 10 },
];
