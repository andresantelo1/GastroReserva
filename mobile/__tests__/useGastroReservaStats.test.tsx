import { act, renderHook } from '@testing-library/react-native';
import { GastroReservaProvider, useGastroReserva } from '../src/state/GastroReservaContext';
import { useGastroReservaStats } from '../src/hooks/useGastroReservaStats';
import { GastroReservaLocalRepository } from '../src/infra/local/GastroReservaLocalRepository';

jest.setTimeout(20000);
const instante = '2026-11-27T20:00:00.000Z';

test('indicadores reaccionan al CRUD actual, no al repositorio de semillas', async () => {
  const hook = await renderHook(() => ({ resumen: useGastroReservaStats(), dispatch: useGastroReserva().dispatch }), { wrapper: GastroReservaProvider });
  expect(hook.result.current.resumen).toEqual({ clientes: 4, reservas: 5, sinReservas: 1, vigentes: 3 });
  await act(() => hook.result.current.dispatch({ type: 'RESERVA_CREAR', instante,
    payload: { clienteId: 4, mesaId: 12, turnoId: 21, fecha: '2026-12-20', cantidadPersonas: 2, observaciones: '' } }));
  expect(hook.result.current.resumen).toEqual({ clientes: 4, reservas: 6, sinReservas: 0, vigentes: 4 });
  expect(await new GastroReservaLocalRepository().listarReservas()).toHaveLength(5);
  await act(() => hook.result.current.dispatch({ type: 'RESERVA_CORREGIR', instante,
    payload: { id: 106, clienteId: 1, observaciones: '', motivo: 'Corregir titular', version: 0 } }));
  expect(hook.result.current.resumen).toEqual({ clientes: 4, reservas: 6, sinReservas: 1, vigentes: 4 });
  await act(() => hook.result.current.dispatch({ type: 'RESERVA_CANCELAR', instante, payload: { id: 106, version: 1 } }));
  expect(hook.result.current.resumen).toEqual({ clientes: 4, reservas: 6, sinReservas: 1, vigentes: 3 });
  await act(() => hook.result.current.dispatch({ type: 'CLIENTE_CREAR', payload: { nombre: 'Rosa', email: 'rosa@ejemplo.test', telefono: '', activo: true } }));
  expect(hook.result.current.resumen).toEqual({ clientes: 5, reservas: 6, sinReservas: 2, vigentes: 3 });
  await act(() => hook.result.current.dispatch({ type: 'CLIENTE_ELIMINAR', payload: { id: 5 } }));
  expect(hook.result.current.resumen).toEqual({ clientes: 4, reservas: 6, sinReservas: 1, vigentes: 3 });
  await hook.unmount();
});

test('rechazos de FK y protección del padre no cambian indicadores', async () => {
  const hook = await renderHook(() => ({ resumen: useGastroReservaStats(), dispatch: useGastroReserva().dispatch }), { wrapper: GastroReservaProvider });
  const anterior = hook.result.current.resumen;
  await act(() => hook.result.current.dispatch({ type: 'RESERVA_CREAR', instante,
    payload: { clienteId: 999, mesaId: 12, turnoId: 21, fecha: '2026-12-20', cantidadPersonas: 2, observaciones: '' } }));
  await act(() => hook.result.current.dispatch({ type: 'CLIENTE_ELIMINAR', payload: { id: 1 } }));
  expect(hook.result.current.resumen).toEqual(anterior);
  await hook.unmount();
});

test('hook sin proveedor da un error explicativo', async () => {
  const consola = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    await expect(renderHook(() => useGastroReservaStats())).rejects.toThrow('useGastroReserva requiere GastroReservaProvider');
  } finally { consola.mockRestore(); }
});
