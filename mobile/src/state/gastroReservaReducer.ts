import { clientesDemo, reservasDemo } from '../data/demoData';
import { validarCliente, type ClienteFormValue, type ReservaRevisada } from '../domain/validaciones';
import { errorAltaReserva, errorCorreccionReserva, type CorreccionReserva } from '../domain/reservasLocales';
import { clienteExiste, normalizarCorreo, puedeEliminarCliente, permiteCancelar } from '../domain/gastroReservaRules';
import { mesasFormDemo, turnosFormDemo } from '../data/reservaFormOptions';
import type { Cliente, EventoReservaLocal, Reserva } from '../models/gastroreserva';

export type DatosCliente = ClienteFormValue & { activo: boolean };
export type GastroReservaState = Readonly<{
  clientes: readonly Cliente[];
  reservas: readonly Reserva[];
  siguienteClienteId: number;
  siguienteReservaId: number;
  historialReservas: readonly EventoReservaLocal[];
}>;
export type GastroReservaAction =
  | { type: 'CLIENTE_CREAR'; payload: DatosCliente }
  | { type: 'CLIENTE_EDITAR'; payload: DatosCliente & { id: number } }
  | { type: 'CLIENTE_ELIMINAR'; payload: { id: number } }
  | { type: 'RESERVA_CREAR'; payload: ReservaRevisada; instante: string }
  | { type: 'RESERVA_CORREGIR'; payload: CorreccionReserva; instante: string }
  | { type: 'RESERVA_CANCELAR'; payload: { id: number; version: number }; instante: string };

// Una copia por montaje; las semillas nunca se modifican. Recargar reinicia la práctica.
export function crearEstadoInicial(): GastroReservaState {
  return {
    clientes: clientesDemo.map(c => ({ ...c })),
    reservas: reservasDemo.map(r => ({ ...r })),
    siguienteClienteId: Math.max(0, ...clientesDemo.map(c => c.id)) + 1,
    siguienteReservaId: Math.max(0, ...reservasDemo.map(r => r.id)) + 1,
    historialReservas: [],
  };
}

function normalizar(datos: DatosCliente): DatosCliente {
  return { nombre: datos.nombre.trim(), email: normalizarCorreo(datos.email), telefono: datos.telefono.trim(), activo: datos.activo };
}

function evento(estado: GastroReservaState, tipo: EventoReservaLocal['tipo'], antes: Reserva | null, despues: Reserva, motivo: string, creadoEn: string): EventoReservaLocal {
  return { id: estado.historialReservas.length + 1, reservaId: despues.id, tipo, antes: antes ? { ...antes } : null, despues: { ...despues }, motivo, creadoEn, actor: 'DEMO_LOCAL' };
}

/** CRUD exclusivamente en memoria. Nunca elimina reservas ni llama al backend. */
export function gastroReservaReducer(estado: GastroReservaState, accion: GastroReservaAction): GastroReservaState {
  switch (accion.type) {
    case 'CLIENTE_CREAR': {
      if (Object.keys(validarCliente(accion.payload, estado.clientes)).length) return estado;
      const cliente = { ...normalizar(accion.payload), id: estado.siguienteClienteId };
      return { ...estado, clientes: [...estado.clientes, cliente], siguienteClienteId: cliente.id + 1 };
    }
    case 'CLIENTE_EDITAR': {
      const { id } = accion.payload;
      if (!clienteExiste(id, estado.clientes) || Object.keys(validarCliente(accion.payload, estado.clientes, id)).length) return estado;
      return { ...estado, clientes: estado.clientes.map(c => c.id === id ? { ...c, ...normalizar(accion.payload) } : c) };
    }
    case 'CLIENTE_ELIMINAR': {
      const { id } = accion.payload;
      // Incluso las reservas finalizadas/canceladas conservan su cliente e historial (RN-03).
      if (!puedeEliminarCliente(id, estado.reservas, estado.historialReservas) || !clienteExiste(id, estado.clientes)) return estado;
      return { ...estado, clientes: estado.clientes.filter(c => c.id !== id) };
    }
    case 'RESERVA_CREAR': {
      const datos = accion.payload;
      if (errorAltaReserva(datos, { clientes: estado.clientes, mesas: mesasFormDemo, turnos: turnosFormDemo }, estado.reservas)) return estado;
      const turno = turnosFormDemo.find(t => t.id === datos.turnoId)!;
      const mesa = mesasFormDemo.find(m => m.id === datos.mesaId)!;
      const reserva: Reserva = { ...datos, id: estado.siguienteReservaId, mesaNumero: mesa.numero,
        fecha: datos.fecha.trim(), observaciones: datos.observaciones.trim(),
        horaInicio: turno.horaInicio, horaFin: turno.horaFin, estado: 'SOLICITADA', version: 0 };
      return { ...estado, reservas: [...estado.reservas, reserva], siguienteReservaId: reserva.id + 1,
        historialReservas: [...estado.historialReservas, evento(estado, 'CREACION', null, reserva, 'Reserva creada en práctica local', accion.instante)] };
    }
    case 'RESERVA_CORREGIR': {
      const datos = accion.payload;
      const anterior = estado.reservas.find(r => r.id === datos.id);
      if (errorCorreccionReserva(datos, anterior, estado.clientes) || !anterior) return estado;
      const observaciones = datos.observaciones.trim();
      if (anterior.clienteId === datos.clienteId && anterior.observaciones === observaciones) return estado;
      // No copiar el payload completo: nunca reprogramar ni cambiar mesa/estado por esta acción.
      const nueva = { ...anterior, clienteId: datos.clienteId, observaciones, version: anterior.version + 1 };
      return { ...estado, reservas: estado.reservas.map(r => r.id === nueva.id ? nueva : r),
        historialReservas: [...estado.historialReservas, evento(estado, 'CORRECCION_CLIENTE', anterior, nueva, datos.motivo.trim(), accion.instante)] };
    }
    case 'RESERVA_CANCELAR': {
      const anterior = estado.reservas.find(r => r.id === accion.payload.id);
      if (!anterior || !permiteCancelar(anterior.estado) || anterior.version !== accion.payload.version) return estado;
      const nueva: Reserva = { ...anterior, estado: 'CANCELADA', version: anterior.version + 1 };
      return { ...estado, reservas: estado.reservas.map(r => r.id === nueva.id ? nueva : r),
        historialReservas: [...estado.historialReservas, evento(estado, 'CANCELACION', anterior, nueva, 'Cancelada en práctica local', accion.instante)] };
    }
  }
}
