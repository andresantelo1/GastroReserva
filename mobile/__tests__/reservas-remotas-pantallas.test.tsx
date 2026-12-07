import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import Lista from '../src/app/remoto/reservas/index';
import Nuevo from '../src/app/remoto/reservas/nuevo';
import Editar from '../src/app/remoto/reservas/editar/[id]';
import Detalle from '../src/app/remoto/reservas/[id]';
import { cliente, reserva, evento } from '../test-fixtures/reservaRemota';
import type { ReservaDto } from '../src/infra/http/reservasApi';
const mockRouter = { push: jest.fn(), replace: jest.fn() };
let mockParams: { id?: string; clienteId?: string } = { id: '81' };
const mockClientes = { listar: jest.fn() };
const mockApi = { listar: jest.fn(), obtener: jest.fn(), historial: jest.fn(), crear: jest.fn(), corregir: jest.fn(), cancelar: jest.fn(), mesas: jest.fn(), turnos: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, useLocalSearchParams: () => mockParams, useFocusEffect: (cb: () => void) => require('react').useEffect(cb, [cb]) }));
jest.mock('../src/state/RemoteSessionContext', () => ({ useRemoteSession: () => ({ clientesApi: mockClientes, reservasApi: mockApi }) }));
beforeEach(() => {
  jest.clearAllMocks(); Object.values(mockApi).forEach(m => m.mockReset()); mockClientes.listar.mockReset(); mockParams = { id: '81' };
  mockClientes.listar.mockResolvedValue([cliente, { ...cliente, id: 43, nombre: 'Luis API' }]);
  mockApi.listar.mockResolvedValue([reserva]); mockApi.obtener.mockResolvedValue(reserva); mockApi.historial.mockResolvedValue([evento]);
  mockApi.crear.mockResolvedValue(reserva); mockApi.corregir.mockResolvedValue({ ...reserva, version: 4 }); mockApi.cancelar.mockResolvedValue({ ...reserva, estado: 'CANCELADA' });
  mockApi.mesas.mockResolvedValue([{ ...reserva.mesa, activa: true }]); mockApi.turnos.mockResolvedValue([{ ...reserva.turno, activo: true }]);
});
afterEach(() => jest.restoreAllMocks());
async function completarNueva() {
  await fireEvent.press(await screen.findByRole('radio', { name: 'Rosa API' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'Almuerzo API' }));
  await fireEvent.press(screen.getByRole('radio', { name: /Mesa 7/ }));
  await fireEvent.changeText(screen.getByLabelText('Fecha'), '2030-12-20');
  await fireEvent.changeText(screen.getByLabelText('Cantidad de personas'), '2');
}
test('lista filtra por cliente en servidor, no pide clientes por cada reserva y abre ID real', async () => {
  mockParams = { clienteId: '42' }; await render(<Lista />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Ver reserva real 81' }));
  expect(mockApi.listar).toHaveBeenCalledWith(42, expect.anything()); expect(mockClientes.listar).not.toHaveBeenCalled();
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/remoto/reservas/[id]', params: { id: '81' } });
});
test('lista distingue error de vacío y permite reintentar', async () => {
  mockApi.listar.mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValueOnce([]);
  await render(<Lista />); expect(await screen.findByText('Sin conexión')).toBeOnTheScreen();
  expect(screen.queryByText('No hay reservas para esta consulta.')).not.toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Reintentar')); expect(await screen.findByText('No hay reservas para esta consulta.')).toBeOnTheScreen();
});
test('clienteId mal formado no se convierte en listado general', async () => {
  mockParams = { clienteId: 'abc' }; await render(<Lista />);
  expect(await screen.findByText('ID de cliente inválido.')).toBeOnTheScreen(); expect(mockApi.listar).not.toHaveBeenCalled();
});
test.each([Detalle, Editar])('id de reserva mal formado no consulta', async Pagina => {
  mockParams = { id: 'abc' }; await render(<Pagina />);
  expect(await screen.findByText('ID de reserva inválido.')).toBeOnTheScreen(); expect(mockApi.obtener).not.toHaveBeenCalled();
});
test('sin clientes activos no muestra formulario ni inventa propietarios', async () => {
  mockClientes.listar.mockResolvedValue([]); await render(<Nuevo />);
  expect(await screen.findByText(/Necesitás al menos un cliente/)).toBeOnTheScreen(); expect(screen.queryByLabelText('Fecha')).not.toBeOnTheScreen();
});
test('catálogos caídos muestran error, no un falso vacío', async () => {
  mockApi.mesas.mockRejectedValueOnce(new Error('HTTP 500: Catálogo caído')); await render(<Nuevo />);
  expect(await screen.findByText('HTTP 500: Catálogo caído')).toBeOnTheScreen(); expect(screen.queryByText(/Necesitás al menos un cliente/)).not.toBeOnTheScreen();
});
test('POST usa IDs reales, espera confirmación y bloquea doble envío', async () => {
  let resolve!: (r: ReservaDto) => void; mockApi.crear.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
  await render(<Nuevo />); await completarNueva(); await fireEvent.press(screen.getByText('Guardar reserva en PostgreSQL'));
  await fireEvent.press(screen.getByText('Guardando…')); expect(mockApi.crear).toHaveBeenCalledTimes(1);
  expect(mockApi.crear).toHaveBeenCalledWith({ clienteId: 42, turnoId: 5, mesaId: 12, fecha: '2030-12-20', cantidadPersonas: 2, observaciones: '' });
  expect(mockRouter.replace).not.toHaveBeenCalled(); expect(screen.getByLabelText('Fecha')).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Volver a reservas reales' })).toBeDisabled();
  await act(async () => resolve(reserva)); expect(mockRouter.replace).toHaveBeenCalledWith({ pathname: '/remoto/reservas/[id]', params: { id: '81' } });
});
test.each([404, 422])('POST rechazado %s conserva datos sin navegar', async status => {
  mockApi.crear.mockRejectedValueOnce(new Error(`HTTP ${status}: Rechazo real`)); await render(<Nuevo />); await completarNueva();
  await fireEvent.press(screen.getByText('Guardar reserva en PostgreSQL')); expect(await screen.findByText(`HTTP ${status}: Rechazo real`)).toBeOnTheScreen();
  expect(screen.getByDisplayValue('2030-12-20')).toBeOnTheScreen(); expect(mockRouter.replace).not.toHaveBeenCalled();
});
test('corrección manda versión original y nuevo cliente, sin programación editable', async () => {
  await render(<Editar />); await fireEvent.press(await screen.findByRole('radio', { name: 'Luis API' }));
  expect(screen.queryByLabelText('Fecha')).not.toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Observaciones'), ' Nueva nota '); await fireEvent.changeText(screen.getByLabelText('Motivo'), ' Cliente correcto ');
  await fireEvent.press(screen.getByText('Guardar corrección en PostgreSQL'));
  expect(mockApi.corregir).toHaveBeenCalledWith(81, { clienteId: 43, observaciones: 'Nueva nota', motivo: 'Cliente correcto', version: 3 });
});
test('409 conserva borrador y sólo recarga versión al pedir descartar', async () => {
  mockApi.corregir.mockRejectedValueOnce(new Error('HTTP 409: Versión desactualizada')); await render(<Editar />);
  await fireEvent.changeText(await screen.findByLabelText('Observaciones'), 'Mi borrador'); await fireEvent.changeText(screen.getByLabelText('Motivo'), 'Cambio QA');
  await fireEvent.press(screen.getByText('Guardar corrección en PostgreSQL')); expect(await screen.findByText('HTTP 409: Versión desactualizada')).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Mi borrador')).toBeOnTheScreen(); expect(mockRouter.replace).not.toHaveBeenCalled();
  mockApi.obtener.mockResolvedValue({ ...reserva, version: 4, observaciones: 'Versión del servidor' });
  await fireEvent.press(screen.getByText('Descartar cambios y recargar del servidor'));
  expect(await screen.findByDisplayValue('Versión del servidor')).toBeOnTheScreen(); expect(screen.queryByDisplayValue('Mi borrador')).not.toBeOnTheScreen();
});
test('CONFIRMADA no ofrece corrección; CANCELADA no ofrece cancelar', async () => {
  mockApi.obtener.mockResolvedValue({ ...reserva, estado: 'CONFIRMADA' }); const view = await render(<Editar />);
  expect(await screen.findByText(/Sólo una reserva SOLICITADA/)).toBeOnTheScreen(); expect(screen.queryByLabelText('Motivo')).not.toBeOnTheScreen();
  await view.unmount(); mockApi.obtener.mockResolvedValue({ ...reserva, estado: 'CANCELADA' }); await render(<Detalle />);
  await screen.findByText('Reserva real #81'); expect(screen.queryByText('Cancelar reserva real')).not.toBeOnTheScreen();
});
test('cancelación exige motivo y confirmación; volver no escribe, confirmar sólo una vez', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {}); await render(<Detalle />); await screen.findByText('Reserva real #81');
  await fireEvent.press(screen.getByText('Cancelar reserva real')); expect(alert).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Motivo de cancelación'), ' Pedido cliente ');
  await fireEvent.press(screen.getByText('Cancelar reserva real')); await act(() => alert.mock.calls[0][2]![0].onPress?.()); expect(mockApi.cancelar).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Cancelar reserva real')); mockApi.obtener.mockResolvedValue({ ...reserva, estado: 'CANCELADA', version: 4 });
  await act(async () => { alert.mock.calls[1][2]![1].onPress?.(); alert.mock.calls[1][3]?.onDismiss?.(); alert.mock.calls[1][2]![1].onPress?.(); });
  expect(mockApi.cancelar).toHaveBeenCalledTimes(1); expect(mockApi.cancelar).toHaveBeenCalledWith(81, 'Pedido cliente');
  expect(await screen.findByText('CANCELADA · versión 4')).toBeOnTheScreen(); expect(screen.getByText('Reserva creada · Operador QA')).toBeOnTheScreen();
});
test('cancelación rechazada mantiene ficha y permite volver a consultar', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {}); mockApi.cancelar.mockRejectedValueOnce(new Error('HTTP 422: Estado cambió'));
  await render(<Detalle />); await fireEvent.changeText(await screen.findByLabelText('Motivo de cancelación'), 'QA');
  await fireEvent.press(screen.getByText('Cancelar reserva real')); await act(async () => alert.mock.calls[0][2]![1].onPress?.());
  expect(await screen.findByText(/HTTP 422: Estado cambió/)).toBeOnTheScreen(); expect(screen.getByText('SOLICITADA · versión 3')).toBeOnTheScreen();
});
