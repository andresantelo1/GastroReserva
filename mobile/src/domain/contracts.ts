import type { Cliente, Reserva } from '../models/gastroreserva';

/** Puerto de lectura: declara qué obtener, no dónde ni cómo se almacena. */
export interface GastroReservaRepository {
  listarClientes(): Promise<Cliente[]>;
  buscarCliente(id: number): Promise<Cliente | null>;
  listarReservas(clienteId?: number): Promise<Reserva[]>;
}
