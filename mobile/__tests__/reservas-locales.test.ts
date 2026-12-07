import { crearEstadoInicial, gastroReservaReducer as reducir } from '../src/state/gastroReservaReducer';
import { puedeEliminarCliente } from '../src/domain/gastroReservaRules';
import { errorAltaReserva, errorCorreccionReserva } from '../src/domain/reservasLocales';
import { mesasFormDemo, turnosFormDemo } from '../src/data/reservaFormOptions';
import type { ReservaRevisada } from '../src/domain/validaciones';
import type { EstadoReserva } from '../src/models/gastroreserva';

const instante = '2026-11-27T20:00:00.000Z';
const datos: ReservaRevisada = { clienteId: 4, turnoId: 21, mesaId: 12, fecha: '2026-12-20', cantidadPersonas: 2, observaciones: ' Ventana ' };
const crear = (payload = datos) => ({ type: 'RESERVA_CREAR' as const, payload, instante });

test('alta normalizada, ID 106, estado solicitado y snapshot de creación sin mutar semillas', () => {
  const original = crearEstadoInicial();
  Object.freeze(original.reservas);
  original.reservas.forEach(Object.freeze);
  const siguiente = reducir(original, crear());
  expect(siguiente.reservas).toHaveLength(6);
  expect(siguiente.reservas[5]).toMatchObject({ id: 106, clienteId: 4, mesaId: 12, mesaNumero: 2, estado: 'SOLICITADA', version: 0, observaciones: 'Ventana' });
  expect(siguiente.historialReservas[0]).toMatchObject({ tipo: 'CREACION', antes: null, despues: siguiente.reservas[5], creadoEn: instante });
  expect(original.reservas).toHaveLength(5);
  expect(reducir(siguiente, crear())).toBe(siguiente); // doble envío no duplica
});

test.each([
  { clienteId: 999 }, { clienteId: 3 }, { mesaId: 999 }, { turnoId: 999 },
  { cantidadPersonas: 0 }, { cantidadPersonas: 3 }, { cantidadPersonas: 1.5 },
  { fecha: '2026-02-30' }, { observaciones: 'x'.repeat(501) }, { mesaId: 11 },
])('alta inválida no toca datos ni historial: %j', cambio => {
  const estado = crearEstadoInicial();
  expect(reducir(estado, crear({ ...datos, ...cambio }))).toBe(estado);
});

test('capacidad de turno se controla aunque la mesa tenga lugar', () => {
  const estado = crearEstadoInicial();
  const reservas = estado.reservas.map(r => r.id === 103 ? { ...r, cantidadPersonas: 5 } : r);
  expect(errorAltaReserva(datos, { clientes: estado.clientes, mesas: mesasFormDemo, turnos: turnosFormDemo }, reservas)).toMatch(/1 lugares libres/);
  expect(reducir({ ...estado, reservas }, crear()).reservas).toBe(reservas);
});

test('detecta cruces de medianoche, pero permite intervalos contiguos', () => {
  const estado = crearEstadoInicial();
  const noche = { ...estado.reservas[0], fecha: '2026-12-20', horaInicio: '22:00', horaFin: '02:00' };
  const madrugada = { ...turnosFormDemo[0], horaInicio: '01:00', horaFin: '03:00' };
  const entrada = { ...datos, fecha: '2026-12-21', mesaId: 11 };
  const catalogos = { clientes: estado.clientes, mesas: mesasFormDemo, turnos: [madrugada] };
  expect(errorAltaReserva(entrada, catalogos, [noche])).toMatch(/solapa/);
  expect(errorAltaReserva(entrada, { ...catalogos, turnos: [{ ...madrugada, horaInicio: '02:00' }] }, [noche])).toBeNull();
});

test('corrección cambia FK sin duplicar, registra antes/después y protege al antiguo cliente', () => {
  const creado = reducir(crearEstadoInicial(), crear());
  const accion = { type: 'RESERVA_CORREGIR' as const, payload: { id: 106, clienteId: 1, observaciones: ' Otra nota ', motivo: ' Titular corregido ', version: 0 }, instante };
  const corregido = reducir(creado, accion);
  expect(corregido.reservas).toHaveLength(6);
  expect(corregido.reservas[5]).toEqual({ ...creado.reservas[5], clienteId: 1, observaciones: 'Otra nota', version: 1 });
  expect(corregido.reservas.filter(r => r.clienteId === 4)).toHaveLength(0);
  expect(corregido.reservas.filter(r => r.clienteId === 1)).toHaveLength(3);
  expect(corregido.historialReservas[1]).toMatchObject({ motivo: 'Titular corregido', antes: { clienteId: 4, observaciones: 'Ventana' }, despues: { clienteId: 1, observaciones: 'Otra nota' } });
  expect(corregido.historialReservas[0].despues.clienteId).toBe(4);
  expect(puedeEliminarCliente(4, corregido.reservas, corregido.historialReservas)).toBe(false);
  expect(reducir(corregido, { type: 'CLIENTE_ELIMINAR', payload: { id: 4 } })).toBe(corregido);
  expect(reducir(corregido, accion)).toBe(corregido); // no repite auditoría
});

test.each([{ clienteId: 999 }, { clienteId: 3 }, { motivo: ' ' }, { motivo: 'x'.repeat(501) }, { version: 99 }, { observaciones: 'x'.repeat(501) }, { id: 999 }])('rechaza corrección inválida %j', cambio => {
  const creado = reducir(crearEstadoInicial(), crear());
  const payload = { id: 106, clienteId: 1, motivo: 'Corrección', observaciones: '', version: 0, ...cambio };
  expect(reducir(creado, { type: 'RESERVA_CORREGIR', payload, instante })).toBe(creado);
  expect(errorCorreccionReserva(payload, creado.reservas.find(r => r.id === payload.id), creado.clientes)).not.toBeNull();
});

test.each(['CONFIRMADA', 'SENTADA', 'FINALIZADA', 'CANCELADA', 'NO_SHOW'] as EstadoReserva[])('no corrige estado %s', estadoReserva => {
  const inicial = crearEstadoInicial();
  const estado = { ...inicial, reservas: inicial.reservas.map(r => r.id === 102 ? { ...r, estado: estadoReserva } : r) };
  expect(reducir(estado, { type: 'RESERVA_CORREGIR', payload: { id: 102, clienteId: 4, motivo: 'No permitido', observaciones: '', version: 0 }, instante })).toBe(estado);
});

test('corrección ignora campos no permitidos y no genera eventos si nada cambia', () => {
  const estado = reducir(crearEstadoInicial(), crear());
  const payload = { id: 106, clienteId: 1, observaciones: '', motivo: 'Corregir', version: 0, mesaId: 11, fecha: '2030-01-01', estado: 'CONFIRMADA' };
  const corregido = reducir(estado, { type: 'RESERVA_CORREGIR', payload, instante });
  expect(corregido.reservas[5]).toMatchObject({ mesaId: 12, fecha: '2026-12-20', estado: 'SOLICITADA' });
  expect(reducir(corregido, { type: 'RESERVA_CORREGIR', payload: { ...payload, version: 1 }, instante })).toBe(corregido);
});

test.each(['SOLICITADA', 'CONFIRMADA'] as EstadoReserva[])('cancela %s, libera horario, preserva historial e incrementa próximo ID', estadoReserva => {
  const creado = reducir(crearEstadoInicial(), crear());
  const estado = { ...creado, reservas: creado.reservas.map(r => r.id === 106 ? { ...r, estado: estadoReserva } : r) };
  const accion = { type: 'RESERVA_CANCELAR' as const, payload: { id: 106, version: 0 }, instante };
  const cancelado = reducir(estado, accion);
  expect(cancelado.reservas).toHaveLength(6);
  expect(cancelado.reservas[5]).toMatchObject({ estado: 'CANCELADA', version: 1 });
  expect(cancelado.historialReservas.at(-1)).toMatchObject({ tipo: 'CANCELACION', antes: { estado: estadoReserva }, despues: { estado: 'CANCELADA' } });
  expect(reducir(cancelado, accion)).toBe(cancelado);
  expect(reducir(cancelado, crear()).reservas[6]).toMatchObject({ id: 107, estado: 'SOLICITADA' });
});

test.each(['SENTADA', 'FINALIZADA', 'CANCELADA', 'NO_SHOW'] as EstadoReserva[])('no cancela %s', estadoReserva => {
  const inicial = crearEstadoInicial();
  const estado = { ...inicial, reservas: inicial.reservas.map(r => r.id === 101 ? { ...r, estado: estadoReserva } : r) };
  expect(reducir(estado, { type: 'RESERVA_CANCELAR', payload: { id: 101, version: 0 }, instante })).toBe(estado);
});

test('cancelación inexistente u obsoleta no genera un evento', () => {
  const estado = crearEstadoInicial();
  for (const payload of [{ id: 999, version: 0 }, { id: 101, version: 12 }]) {
    expect(reducir(estado, { type: 'RESERVA_CANCELAR', payload, instante })).toBe(estado);
  }
});
