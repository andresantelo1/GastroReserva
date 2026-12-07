import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import Lista from '../src/app/remoto/clientes/index';
import Nuevo from '../src/app/remoto/clientes/nuevo';
import Editar from '../src/app/remoto/clientes/editar/[id]';
import Detalle from '../src/app/remoto/clientes/[id]';
import type { ClienteDto } from '../src/infra/http/clientesApi';

jest.setTimeout(15000);
const dto: ClienteDto = { id: 42, nombre: 'Rosa real', email: 'rosa@ejemplo.test', telefono: null, activo: true, usuarioId: null, version: 0, creadoEn: '2026-11-27T10:00:00Z', actualizadoEn: '2026-11-27T10:00:00Z' };
let mockParams = { id: '42' };
const mockRouter = { push: jest.fn(), replace: jest.fn() };
const mockApi = { listar: jest.fn(), obtener: jest.fn(), crear: jest.fn(), editar: jest.fn(), desactivar: jest.fn() };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter, useLocalSearchParams: () => mockParams,
  // La prueba ejercita limpieza/recarga; no sustituye una prueba de navegación nativa.
  useFocusEffect: (callback: () => void) => require('react').useEffect(callback, [callback]),
}));
jest.mock('../src/state/RemoteSessionContext', () => ({ useRemoteSession: () => ({ clientesApi: mockApi }) }));
beforeEach(() => {
  jest.clearAllMocks(); Object.values(mockApi).forEach(mock => mock.mockReset()); mockParams = { id: '42' };
  mockApi.listar.mockResolvedValue([dto]); mockApi.obtener.mockResolvedValue(dto);
  mockApi.crear.mockResolvedValue(dto); mockApi.editar.mockResolvedValue(dto); mockApi.desactivar.mockResolvedValue(undefined);
});
afterEach(() => jest.restoreAllMocks());

test('listado remoto, enlace por id, recarga y vacío sin semillas', async () => {
  await render(<Lista />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Ver cliente real Rosa real' }));
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/remoto/clientes/[id]', params: { id: '42' } });
  mockApi.listar.mockResolvedValueOnce([]);
  await fireEvent.press(screen.getByText('Actualizar listado'));
  expect(await screen.findByText('No existen clientes en esta base.')).toBeOnTheScreen();
  expect(screen.queryByText('Rosa real')).not.toBeOnTheScreen();
});
test('error visible con reintento; no usa cuatro clientes locales como fallback', async () => {
  mockApi.listar.mockRejectedValueOnce(new Error('HTTP 500: Error controlado'));
  await render(<Lista />);
  expect(await screen.findByText('HTTP 500: Error controlado')).toBeOnTheScreen();
  expect(screen.queryByText('No existen clientes en esta base.')).not.toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Reintentar'));
  expect(await screen.findByText('Rosa real')).toBeOnTheScreen();
});
test('desmontar aborta y descarta una respuesta tardía', async () => {
  let resolve!: (data: ClienteDto[]) => void;
  mockApi.listar.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
  const vista = await render(<Lista />);
  expect(screen.getByLabelText('Cargando datos reales')).toBeOnTheScreen();
  const signal = mockApi.listar.mock.calls[0][0] as AbortSignal;
  await vista.unmount();
  expect(signal.aborted).toBe(true);
  await act(async () => resolve([dto]));
  expect(mockRouter.replace).not.toHaveBeenCalled();
});
test('respuesta de un id anterior nunca reemplaza la ficha actual', async () => {
  let resolve!: (data: ClienteDto) => void;
  mockApi.obtener.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
  const vista = await render(<Detalle />);
  const oldSignal = mockApi.obtener.mock.calls[0][1] as AbortSignal;
  mockParams = { id: '43' }; mockApi.obtener.mockResolvedValue({ ...dto, id: 43, nombre: 'Cliente siguiente' });
  await vista.rerender(<Detalle />);
  expect(await screen.findByText('Cliente siguiente')).toBeOnTheScreen();
  expect(oldSignal.aborted).toBe(true);
  await act(async () => resolve(dto));
  expect(screen.queryByText('Rosa real')).not.toBeOnTheScreen();
});
test.each([Detalle, Editar])('id inválido no consulta; ficha/error ofrecen regreso', async Pagina => {
  mockParams = { id: 'abc' };
  await render(<Pagina />);
  expect(await screen.findByText('ID de cliente inválido.')).toBeOnTheScreen();
  expect(mockApi.obtener).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Volver a clientes reales'));
  expect(mockRouter.replace).toHaveBeenCalledWith('/remoto/clientes');
});
test('404 muestra mensaje sin intentar editar un cliente inexistente', async () => {
  mockApi.obtener.mockRejectedValueOnce(new Error('HTTP 404: Cliente no encontrado'));
  await render(<Editar />);
  expect(await screen.findByText('HTTP 404: Cliente no encontrado')).toBeOnTheScreen();
  expect(screen.queryByLabelText('Nombre')).not.toBeOnTheScreen();
});
test('POST espera éxito antes de navegar y bloquea doble envío', async () => {
  let resolve!: (data: ClienteDto) => void;
  mockApi.crear.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
  await render(<Nuevo />);
  await fireEvent.changeText(screen.getByLabelText('Nombre'), ' Rosa real ');
  await fireEvent.changeText(screen.getByLabelText('Correo'), ' ROSA@ejemplo.test ');
  await fireEvent.press(screen.getByText('Guardar en PostgreSQL'));
  expect(screen.getByText('Guardando…')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Guardando…'));
  expect(mockApi.crear).toHaveBeenCalledTimes(1);
  expect(mockRouter.replace).not.toHaveBeenCalled();
  await act(async () => resolve(dto));
  expect(mockRouter.replace).toHaveBeenCalledWith('/remoto/clientes');
});
test('409 conserva formulario y permite corregir; no navega', async () => {
  mockApi.crear.mockRejectedValueOnce(new Error('HTTP 409: Correo duplicado'));
  await render(<Nuevo />);
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa real');
  await fireEvent.changeText(screen.getByLabelText('Correo'), 'rosa@ejemplo.test');
  await fireEvent.press(screen.getByText('Guardar en PostgreSQL'));
  expect(await screen.findByText(/HTTP 409: Correo duplicado/)).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Rosa real')).toBeOnTheScreen();
  expect(screen.getByLabelText('Correo')).toBeEnabled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Correo'), 'otra@ejemplo.test');
  await fireEvent.press(screen.getByText('Guardar en PostgreSQL'));
  expect(mockRouter.replace).toHaveBeenCalledWith('/remoto/clientes');
});
test('PUT precarga null como vacío, permite reactivar y sólo navega tras éxito', async () => {
  mockApi.obtener.mockResolvedValueOnce({ ...dto, activo: false });
  await render(<Editar />);
  await screen.findByDisplayValue('Rosa real');
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa editada');
  await fireEvent(screen.getByLabelText('Cliente activo'), 'valueChange', true);
  await fireEvent.press(screen.getByText('Actualizar en PostgreSQL'));
  expect(mockApi.editar).toHaveBeenCalledWith(42, { nombre: 'Rosa editada', email: dto.email, telefono: '', activo: true });
  expect(mockRouter.replace).toHaveBeenCalledWith({ pathname: '/remoto/clientes/[id]', params: { id: '42' } });
});
test('baja requiere confirmar; cancelar no envía; confirmar una sola vez y refresca', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render(<Detalle />); await screen.findByText('Rosa real');
  await fireEvent.press(screen.getByText('Desactivar cliente real'));
  await act(() => alert.mock.calls[0][2]![0].onPress?.());
  expect(mockApi.desactivar).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Desactivar cliente real'));
  mockApi.obtener.mockResolvedValue({ ...dto, activo: false });
  await act(async () => {
    alert.mock.calls[1][2]![1].onPress?.();
    alert.mock.calls[1][3]?.onDismiss?.();
    alert.mock.calls[1][2]![1].onPress?.();
  });
  expect(mockApi.desactivar).toHaveBeenCalledTimes(1);
  expect(await screen.findByText('Estado: Inactivo')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Desactivar cliente real' })).toBeDisabled();
});
test('baja rechazada conserva ficha y vuelve a habilitar acciones', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockApi.desactivar.mockRejectedValueOnce(new Error('HTTP 403: Sin permiso'));
  await render(<Detalle />); await screen.findByText('Rosa real');
  await fireEvent.press(screen.getByText('Desactivar cliente real'));
  await act(async () => alert.mock.calls[0][2]![1].onPress?.());
  expect(await screen.findByText('HTTP 403: Sin permiso')).toBeOnTheScreen();
  expect(screen.getByText('Estado: Activo')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Desactivar cliente real' })).toBeEnabled();
});
