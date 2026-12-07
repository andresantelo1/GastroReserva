import { clientesDemo, reservasDemo } from '../src/data/demoData';

test('mantiene cuatro clientes, cinco reservas e identificadores únicos', () => {
  expect(clientesDemo).toHaveLength(4);
  expect(reservasDemo).toHaveLength(5);
  expect(new Set(clientesDemo.map((cliente) => cliente.id)).size).toBe(4);
  expect(new Set(reservasDemo.map((reserva) => reserva.id)).size).toBe(5);
});

test('cada reserva de ejemplo referencia un cliente existente', () => {
  for (const reserva of reservasDemo) {
    expect(clientesDemo.some((cliente) => cliente.id === reserva.clienteId)).toBe(true);
    expect(reserva.cantidadPersonas).toBeGreaterThan(0);
  }
});

test('el cliente inactivo sólo conserva reservas históricas terminales', () => {
  const inactivo = clientesDemo.find((cliente) => !cliente.activo)!;
  const historial = reservasDemo.filter((reserva) => reserva.clienteId === inactivo.id);
  expect(historial).toHaveLength(2);
  expect(historial.every((reserva) => ['FINALIZADA', 'CANCELADA', 'NO_SHOW'].includes(reserva.estado))).toBe(true);
});
