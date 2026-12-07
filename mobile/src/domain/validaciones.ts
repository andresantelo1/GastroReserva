import type { Cliente } from '../models/gastroreserva';
import { clienteEstaActivo, correoOcupado } from './gastroReservaRules';

// El texto escrito y el objeto revisado son distintos: los IDs/personas salen como números.
export type ReservaFormValue = {
  clienteId: number | null;
  turnoId: number | null;
  mesaId: number | null;
  fecha: string;
  cantidadPersonas: string;
  observaciones: string;
};
export type ReservaFormErrores = Partial<Record<keyof ReservaFormValue, string>>;
export type ReservaRevisada = Omit<ReservaFormValue, 'clienteId' | 'turnoId' | 'mesaId' | 'cantidadPersonas'> & {
  clienteId: number; turnoId: number; mesaId: number; cantidadPersonas: number;
};
export type MesaOpcion = Readonly<{ id: number; numero: number; capacidad: number; activa: boolean }>;
export type TurnoOpcion = Readonly<{ id: number; nombre: string; activo: boolean; horaInicio: string; horaFin: string; capacidadMaxima: number }>;
export type CatalogosReserva = {
  clientes: readonly Cliente[];
  mesas: readonly MesaOpcion[];
  turnos: readonly TurnoOpcion[];
};

export function esFechaValida(texto: string): boolean {
  const fecha = texto.trim();
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fecha) || fecha.startsWith('0000')) return false;
  const instante = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(instante.getTime()) && instante.toISOString().slice(0, 10) === fecha;
}

/** Reglas locales puras. No consultan disponibilidad ni sustituyen al servidor. */
export function validarReserva(entrada: ReservaFormValue, catalogos: CatalogosReserva): ReservaFormErrores {
  const errores: ReservaFormErrores = {};
  if (!clienteEstaActivo(entrada.clienteId, catalogos.clientes)) {
    errores.clienteId = 'Seleccioná un cliente activo de la lista.';
  }
  if (!catalogos.turnos.some(t => t.id === entrada.turnoId && t.activo)) {
    errores.turnoId = 'Seleccioná un turno activo de ejemplo.';
  }
  const mesa = catalogos.mesas.find(m => m.id === entrada.mesaId && m.activa);
  if (!mesa) errores.mesaId = 'Seleccioná una mesa activa de ejemplo.';
  if (!esFechaValida(entrada.fecha)) errores.fecha = 'Escribí una fecha real: AAAA-MM-DD (ejemplo: 2026-12-20).';
  const personas = Number(entrada.cantidadPersonas.trim());
  if (!/^[0-9]+$/.test(entrada.cantidadPersonas.trim()) || !Number.isSafeInteger(personas) || personas < 1 || personas > 2147483647) {
    errores.cantidadPersonas = 'Escribí una cantidad entera mayor que cero.';
  } else if (mesa && personas > mesa.capacidad) {
    errores.cantidadPersonas = `La mesa de ejemplo admite hasta ${mesa.capacidad} personas.`;
  }
  if (entrada.observaciones.trim().length > 500) errores.observaciones = 'Máximo 500 caracteres.';
  return errores;
}

/** Llamar sólo después de validar; no genera ID, estado ni inserta una reserva. */
export function normalizarReserva(entrada: ReservaFormValue): ReservaRevisada {
  return {
    clienteId: entrada.clienteId!, turnoId: entrada.turnoId!, mesaId: entrada.mesaId!,
    fecha: entrada.fecha.trim(), cantidadPersonas: Number(entrada.cantidadPersonas.trim()),
    observaciones: entrada.observaciones.trim(),
  };
}

// Nombres y límites del DTO ClienteCreateRequest; unicidad local, no reemplaza al servidor.
export type ClienteFormValue = { nombre: string; email: string; telefono: string };
export type ClienteFormErrores = Partial<Record<keyof ClienteFormValue, string>>;
export function validarCliente(entrada: ClienteFormValue, clientes: readonly Cliente[] = [], idActual?: number): ClienteFormErrores {
  const errores: ClienteFormErrores = {};
  if (!entrada.nombre.trim() || entrada.nombre.trim().length > 120) errores.nombre = 'Nombre obligatorio, máximo 120 caracteres.';
  if (entrada.email.trim().length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entrada.email.trim())) errores.email = 'Escribí un correo válido, máximo 255 caracteres.';
  if (entrada.telefono.trim().length > 30) errores.telefono = 'Máximo 30 caracteres.';
  if (correoOcupado(entrada.email, clientes, idActual)) {
    errores.email = 'Ya existe un cliente con ese correo.';
  }
  return errores;
}
