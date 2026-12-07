import { clientesDemo, reservasDemo } from '../src/data/demoData';
import { clienteExiste, clienteEstaActivo, correoOcupado, intervaloLocal, mesaOcupada, puedeEliminarCliente, reservasDe } from '../src/domain/gastroReservaRules';
import type { GastroReservaRepository } from '../src/domain/contracts';
import { GastroReservaLocalRepository } from '../src/infra/local/GastroReservaLocalRepository';
import { crearEstadoInicial, gastroReservaReducer } from '../src/state/gastroReservaReducer';

test('reglas puras distinguen existencia, actividad, relación y correo normalizado', () => {
  expect(clienteExiste(3, clientesDemo)).toBe(true);
  expect(clienteEstaActivo(3, clientesDemo)).toBe(false);
  expect(clienteExiste(999, clientesDemo)).toBe(false);
  expect(clienteEstaActivo(null, clientesDemo)).toBe(false);
  expect(reservasDe(1, reservasDemo).map(r => r.id)).toEqual([101, 102]);
  expect(reservasDe(4, reservasDemo)).toEqual([]);
  expect(correoOcupado(' ANA@ejemplo.test ', clientesDemo)).toBe(true);
  expect(correoOcupado(' ANA@ejemplo.test ', clientesDemo, 1)).toBe(false);
  expect(puedeEliminarCliente(1, reservasDemo, [])).toBe(false);
  expect(puedeEliminarCliente(3, reservasDemo, [])).toBe(false); // También historia cancelada/finalizada
  expect(puedeEliminarCliente(4, reservasDemo, [])).toBe(true);
});

test('misma regla de mesa: rechaza solapamiento y permite intervalo contiguo', () => {
  expect(mesaOcupada(11, intervaloLocal('2026-12-20', '12:00', '15:30'), reservasDemo)).toBe(true);
  expect(mesaOcupada(11, intervaloLocal('2026-12-20', '15:30', '18:00'), reservasDemo)).toBe(false);
  expect(mesaOcupada(12, intervaloLocal('2026-12-20', '12:00', '15:30'), reservasDemo)).toBe(false);
  expect(mesaOcupada(12, intervaloLocal('2026-10-15', '19:00', '22:00'), reservasDemo)).toBe(false);
});

const repo: GastroReservaRepository = new GastroReservaLocalRepository();

test('adaptador satisface el contrato asíncrono sin hacer HTTP', async () => {
  const fetchSpy = jest.spyOn(globalThis, 'fetch');
  try {
    const resultado = repo.listarClientes();
    expect(resultado).toBeInstanceOf(Promise);
    expect(await resultado).toEqual(clientesDemo);
    expect(await repo.buscarCliente(1)).toEqual(clientesDemo[0]);
    expect(await repo.listarReservas()).toEqual(reservasDemo);
    expect((await repo.listarReservas(1)).map(r => r.id)).toEqual([101, 102]);
    expect(fetchSpy).not.toHaveBeenCalled();
  } finally { fetchSpy.mockRestore(); }
});

test.each([0, -1, 999, NaN])('repositorio maneja ID ausente %s sin devolver todas las reservas', async id => {
  expect(await repo.buscarCliente(id)).toBeNull();
  expect(await repo.listarReservas(id)).toEqual([]);
});

test('cada resultado es independiente; modificar una copia no corrompe semillas', async () => {
  const a = await repo.listarClientes(), b = await repo.listarClientes();
  expect(a).not.toBe(b);
  expect(a[0]).not.toBe(b[0]);
  Object.assign(a[0], { nombre: 'Copia modificada' });
  a.pop();
  const cliente = await repo.buscarCliente(1);
  expect(cliente?.nombre).toBe('Ana Rojas');
  Object.assign(cliente!, { nombre: 'Otra copia' });
  expect((await repo.buscarCliente(1))?.nombre).toBe('Ana Rojas');
  const reservas = await repo.listarReservas();
  Object.assign(reservas[0], { clienteId: 999 });
  expect((await repo.listarReservas())[0].clienteId).toBe(1);
  expect(clientesDemo).toHaveLength(4);
  expect(clientesDemo[0].nombre).toBe('Ana Rojas');
});

test('el repositorio sigue leyendo las semillas, NO el estado CRUD actual', async () => {
  const estado = gastroReservaReducer(crearEstadoInicial(), {
    type: 'CLIENTE_CREAR', payload: { nombre: 'Rosa', email: 'rosa@ejemplo.test', telefono: '', activo: true },
  });
  expect(estado.clientes).toHaveLength(5);
  expect(await repo.listarClientes()).toHaveLength(4);
  expect(await repo.buscarCliente(5)).toBeNull();
});
