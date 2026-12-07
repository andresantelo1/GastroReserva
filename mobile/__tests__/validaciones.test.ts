import { clientesDemo } from '../src/data/demoData';
import { mesasFormDemo, turnosFormDemo } from '../src/data/reservaFormOptions';
import { esFechaValida, normalizarReserva, validarCliente, validarReserva, type ReservaFormValue } from '../src/domain/validaciones';

const catalogos = { clientes: clientesDemo, mesas: mesasFormDemo, turnos: turnosFormDemo };
const valido: ReservaFormValue = { clienteId: 1, turnoId: 21, mesaId: 11, fecha: '2026-12-20', cantidadPersonas: '4', observaciones: '' };

test.each([1, 2, 4])('acepta cliente activo %s, también si no tiene reservas', clienteId => {
  expect(validarReserva({ ...valido, clienteId }, catalogos)).toEqual({});
});
test.each([null, 999, 0, 3])('rechaza asociación inexistente/inactiva %s sin tocar datos', clienteId => {
  const entrada = { ...valido, clienteId };
  const copia = { ...entrada };
  expect(validarReserva(entrada, catalogos).clienteId).toBeDefined();
  expect(entrada).toEqual(copia);
});
test.each(['20261220', '2026-02-30', '2026-02-29', '2026-13-01', '0000-01-01', '2026-1-01', '', 'hola'])('rechaza fecha %s', fecha => {
  expect(validarReserva({ ...valido, fecha }, catalogos).fecha).toBeDefined();
});
test('acepta año bisiesto y normaliza espacios sin cambiar los originales', () => {
  expect(esFechaValida('2028-02-29')).toBe(true);
  const entrada = { ...valido, fecha: ' 2026-12-20 ', cantidadPersonas: ' 04 ', observaciones: '  Cerca de ventana  ' };
  expect(validarReserva(entrada, catalogos)).toEqual({});
  expect(normalizarReserva(entrada)).toEqual({ clienteId: 1, turnoId: 21, mesaId: 11, fecha: '2026-12-20', cantidadPersonas: 4, observaciones: 'Cerca de ventana' });
  expect(entrada.observaciones).toBe('  Cerca de ventana  ');
});
test.each(['', '0', '-1', '2.5', '2,5', '1e1', '4abc', '2147483648', '9007199254740993'])('rechaza cantidad %s', cantidadPersonas => {
  expect(validarReserva({ ...valido, cantidadPersonas }, catalogos).cantidadPersonas).toBeDefined();
});
test('controla capacidad individual, relación mesa/turno y observaciones', () => {
  expect(validarReserva({ ...valido, mesaId: 12 }, catalogos).cantidadPersonas).toMatch(/2 personas/);
  expect(validarReserva({ ...valido, mesaId: 999, turnoId: 999 }, catalogos)).toEqual({ mesaId: expect.any(String), turnoId: expect.any(String) });
  expect(validarReserva(valido, { ...catalogos, mesas: [{ ...mesasFormDemo[0], activa: false }], turnos: [{ ...turnosFormDemo[0], activo: false }] })).toHaveProperty('mesaId');
  expect(validarReserva({ ...valido, observaciones: 'a'.repeat(501) }, catalogos)).toHaveProperty('observaciones');
  expect(validarReserva({ ...valido, observaciones: 'a'.repeat(500) }, catalogos)).toEqual({});
});
test('validaciones preparatorias de cliente usan campos y límites del DTO', () => {
  expect(validarCliente({ nombre: 'Ana', email: 'ana@ejemplo.test', telefono: '' })).toEqual({});
  expect(Object.keys(validarCliente({ nombre: ' ', email: 'invalido', telefono: '1'.repeat(31) }))).toEqual(['nombre', 'email', 'telefono']);
});
