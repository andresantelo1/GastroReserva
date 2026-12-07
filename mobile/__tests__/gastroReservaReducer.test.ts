import { crearEstadoInicial, gastroReservaReducer as reducir, type DatosCliente } from '../src/state/gastroReservaReducer';
import { clientesDemo, reservasDemo } from '../src/data/demoData';

const rosa: DatosCliente = { nombre: ' Rosa López ', email: ' ROSA@ejemplo.test ', telefono: ' 123 ', activo: true };

test('cada montaje copia las semillas y calcula siguiente ID', () => {
  const a = crearEstadoInicial(), b = crearEstadoInicial();
  expect(a).toEqual(b);
  expect(a.clientes).not.toBe(b.clientes);
  expect(a.clientes[0]).not.toBe(clientesDemo[0]);
  expect(a.reservas[0]).not.toBe(reservasDemo[0]);
  expect(a.siguienteClienteId).toBe(5);
});

test('crear/editar/eliminar son inmutables y no reutilizan IDs ni cambian reservas', () => {
  const original = crearEstadoInicial();
  Object.freeze(original.clientes);
  original.clientes.forEach(Object.freeze);
  const creado = reducir(original, { type: 'CLIENTE_CREAR', payload: rosa });
  expect(creado.clientes).toHaveLength(5);
  expect(creado.clientes[4]).toEqual({ id: 5, nombre: 'Rosa López', email: 'rosa@ejemplo.test', telefono: '123', activo: true });
  const editado = reducir(creado, { type: 'CLIENTE_EDITAR', payload: { ...rosa, id: 5, nombre: 'Rosa actualizada', activo: false } });
  expect(editado.clientes[4]).toMatchObject({ id: 5, nombre: 'Rosa actualizada', activo: false });
  expect(creado.clientes[4].nombre).toBe('Rosa López');
  const borrado = reducir(editado, { type: 'CLIENTE_ELIMINAR', payload: { id: 5 } });
  expect(borrado.clientes).toHaveLength(4);
  const siguiente = reducir(borrado, { type: 'CLIENTE_CREAR', payload: rosa });
  expect(siguiente.clientes[4].id).toBe(6);
  expect(siguiente.reservas).toBe(original.reservas);
  expect(original.clientes).toHaveLength(4);
  expect(clientesDemo).toHaveLength(4);
});

test.each([1, 2, 3])('impide borrar cliente %i con reservas, incluidas las históricas', id => {
  const estado = crearEstadoInicial();
  expect(reducir(estado, { type: 'CLIENTE_ELIMINAR', payload: { id } })).toBe(estado);
});

test.each([
  { ...rosa, nombre: ' ' }, { ...rosa, email: 'sin-arroba' },
  { ...rosa, email: ' ANA@ejemplo.test ' }, { ...rosa, telefono: '1'.repeat(31) },
])('reducer también rechaza datos inválidos o duplicados %j', payload => {
  const estado = crearEstadoInicial();
  expect(reducir(estado, { type: 'CLIENTE_CREAR', payload })).toBe(estado);
  expect(reducir(estado, { type: 'CLIENTE_EDITAR', payload: { ...payload, id: 4 } })).toBe(estado);
});

test('editar no cambia ID/FK y no exige cambiar el correo propio', () => {
  const estado = crearEstadoInicial();
  const actualizado = reducir(estado, { type: 'CLIENTE_EDITAR', payload: { ...estado.clientes[0], telefono: '', nombre: 'Ana nueva', activo: false } });
  expect(actualizado.clientes[0]).toMatchObject({ id: 1, nombre: 'Ana nueva', activo: false });
  expect(actualizado.reservas).toBe(estado.reservas);
  expect(actualizado.reservas.filter(r => r.clienteId === 1)).toHaveLength(2);
});

test('un ID que no existe no agrega ni elimina registros', () => {
  const estado = crearEstadoInicial();
  expect(reducir(estado, { type: 'CLIENTE_EDITAR', payload: { ...rosa, id: 999 } })).toBe(estado);
  expect(reducir(estado, { type: 'CLIENTE_ELIMINAR', payload: { id: 999 } })).toBe(estado);
});
