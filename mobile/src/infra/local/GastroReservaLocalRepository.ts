import type { GastroReservaRepository } from '../../domain/contracts';
import { reservasDe } from '../../domain/gastroReservaRules';
import type { Cliente, Reserva } from '../../models/gastroreserva';
import { clientesDemo, reservasDemo } from '../../data/demoData';

/** Ejemplo de adaptador de lectura de semillas, NO del estado editable del proveedor.
 * No se conecta a las pantallas CRUD: hacerlo perdería los cambios de la sesión.
 * Cada consulta entrega copias de los registros para no exponer las semillas.
 */
export class GastroReservaLocalRepository implements GastroReservaRepository {
  async listarClientes(): Promise<Cliente[]> {
    return clientesDemo.map(cliente => ({ ...cliente }));
  }

  async buscarCliente(id: number): Promise<Cliente | null> {
    const cliente = clientesDemo.find(c => c.id === id);
    return cliente ? { ...cliente } : null;
  }

  async listarReservas(clienteId?: number): Promise<Reserva[]> {
    const reservas = clienteId === undefined ? reservasDemo : reservasDe(clienteId, reservasDemo);
    return reservas.map(reserva => ({ ...reserva }));
  }
}
