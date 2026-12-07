import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import Lista from '../src/app/remoto/offline';
import Editor from '../src/app/remoto/offline/[id]';
import type { CopiaCliente } from '../src/offline/cache';

jest.setTimeout(15000);

const dto = { id: 42, nombre: 'Rosa', email: 'rosa@ejemplo.test', telefono: null, activo: true, usuarioId: null, version: 2, creadoEn: '2026-12-06T10:00:00Z', actualizadoEn: '2026-12-06T10:00:00Z' };
const copia: CopiaCliente = { cliente: dto, descargadoEn: '2026-12-06T10:00:00Z', pendiente: null };
const datos = { nombre: 'Rosa pendiente', email: dto.email, telefono: '', activo: true };
const pendiente: CopiaCliente = { ...copia, pendiente: { datos, version: 1 } };
const mockCache = { listar: jest.fn(), guardar: jest.fn(), descartar: jest.fn(), descargar: jest.fn(), sincronizar: jest.fn() };
const mockRouter = { replace: jest.fn(), push: jest.fn() };
let mockParams = { id: '42' };
jest.mock('../src/offline/useOfflineCache', () => ({ useOfflineCache: () => mockCache }));
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, useLocalSearchParams: () => mockParams,
  useFocusEffect: (callback: () => void) => require('react').useEffect(callback, [callback]),
}));
beforeEach(() => {
  jest.clearAllMocks(); Object.values(mockCache).forEach(m => m.mockReset()); mockParams = { id: '42' };
  mockCache.listar.mockResolvedValue([copia]); mockCache.guardar.mockResolvedValue(undefined);
  mockCache.descargar.mockResolvedValue(1); mockCache.descartar.mockResolvedValue(undefined);
  mockCache.sincronizar.mockResolvedValue({ correctos: 1, fallidos: [] });
});
afterEach(() => jest.restoreAllMocks());

test('copia vacía no descarga sola y no permite sincronizar', async () => {
  mockCache.listar.mockResolvedValue([]); await render(<Lista />);
  expect(await screen.findByText(/No hay clientes descargados/)).toBeOnTheScreen();
  expect(screen.getByText('Sincronizar pendientes')).toBeDisabled();
  expect(mockCache.descargar).not.toHaveBeenCalled(); expect(mockCache.sincronizar).not.toHaveBeenCalled();
});
test('distingue copia confirmada y pendiente; abre id correcto', async () => {
  mockCache.listar.mockResolvedValue([pendiente]); await render(<Lista />);
  expect(await screen.findByText(/PENDIENTE: Rosa pendiente/)).toBeOnTheScreen();
  expect(screen.getByText(/Última copia confirmada: v2/)).toBeOnTheScreen();
  expect(screen.getByText(/versión base 1/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Editar copia de Rosa'));
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/remoto/offline/[id]', params: { id: '42' } });
});
test('leer copia local no llama a HTTP; descargar sólo por acción explícita', async () => {
  await render(<Lista />); await screen.findByText('Rosa');
  await fireEvent.press(screen.getByText('Leer copia local'));
  expect(mockCache.listar).toHaveBeenCalledTimes(2); expect(mockCache.descargar).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Descargar clientes'));
  expect(await screen.findByText(/1 clientes descargados/)).toBeOnTheScreen();
  expect(mockCache.descargar).toHaveBeenCalledTimes(1);
});
test('error local visible y reintento recupera la copia', async () => {
  mockCache.listar.mockRejectedValueOnce(new Error('SQLite no disponible')); await render(<Lista />);
  expect(await screen.findByText('SQLite no disponible')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Reintentar')); expect(await screen.findByText('Rosa')).toBeOnTheScreen();
});
test('sincronización bloquea doble envío y muestra éxito sólo después de resolver', async () => {
  let resolver!: (v: { correctos: number; fallidos: string[] }) => void;
  mockCache.listar.mockResolvedValue([pendiente]);
  mockCache.sincronizar.mockImplementationOnce(() => new Promise(r => { resolver = r; }));
  await render(<Lista />); await screen.findByText('Rosa');
  await fireEvent.press(screen.getByText('Sincronizar pendientes')); await fireEvent.press(screen.getByText('Sincronizar pendientes'));
  expect(mockCache.sincronizar).toHaveBeenCalledTimes(1); expect(screen.getByText('Procesando…')).toBeOnTheScreen();
  mockCache.listar.mockResolvedValue([copia]); await act(async () => resolver({ correctos: 1, fallidos: [] }));
  expect(await screen.findByText(/1 cambios confirmados por el servidor/)).toBeOnTheScreen();
  expect(screen.getByText('Pendientes: 0')).toBeOnTheScreen();
});
test('conflicto 409 conserva pendiente y muestra error sin forzar', async () => {
  mockCache.listar.mockResolvedValue([pendiente]); mockCache.sincronizar.mockResolvedValue({ correctos: 0, fallidos: ['Cliente 42: HTTP 409: Copia antigua'] });
  await render(<Lista />); await screen.findByText('Rosa'); await fireEvent.press(screen.getByText('Sincronizar pendientes'));
  expect(await screen.findByText(/0 cambios confirmados.*servidor[\s\S]*HTTP 409/)).toBeOnTheScreen();
  expect(screen.getByText('Pendientes: 1')).toBeOnTheScreen(); expect(mockCache.descartar).not.toHaveBeenCalled();
});
test('error de descarga conserva tarjetas existentes', async () => {
  mockCache.descargar.mockRejectedValue(new Error('Sin conexión')); await render(<Lista />); await screen.findByText('Rosa');
  await fireEvent.press(screen.getByText('Descargar clientes')); expect(await screen.findByText('Sin conexión')).toBeOnTheScreen();
  expect(screen.getByText('Rosa')).toBeOnTheScreen();
});
test('descartar requiere confirmación y no se ejecuta al abrir el aviso', async () => {
  const aviso = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  mockCache.listar.mockResolvedValue([pendiente]); await render(<Lista />); await screen.findByText('Rosa');
  await fireEvent.press(screen.getByText('Descartar pendiente de Rosa'));
  expect(mockCache.descartar).not.toHaveBeenCalled();
  const botones = aviso.mock.calls[0][2]!;
  expect(botones[0].style).toBe('cancel');
  mockCache.listar.mockResolvedValue([copia]); await act(async () => botones[1].onPress!());
  expect(mockCache.descartar).toHaveBeenCalledWith(42);
});
test.each(['abc', '0'])('editor rechaza id %s sin leer SQLite', async id => {
  mockParams = { id }; await render(<Editor />); expect(await screen.findByText('ID de cliente inválido.')).toBeOnTheScreen();
  expect(mockCache.listar).not.toHaveBeenCalled();
});
test('editor inexistente ofrece volver, sin spinner permanente', async () => {
  mockCache.listar.mockResolvedValue([]); await render(<Editor />);
  expect(await screen.findByText(/Este cliente no está descargado/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Volver a la copia local')); expect(mockRouter.replace).toHaveBeenCalledWith('/remoto/offline');
});
test('guardar mantiene versión original y sólo encola, sin PUT ni descarga', async () => {
  mockCache.listar.mockResolvedValue([pendiente]); await render(<Editor />);
  expect(await screen.findByDisplayValue('Rosa pendiente')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa siguiente');
  await fireEvent.press(screen.getByText('Guardar cambio PENDIENTE'));
  expect(mockCache.guardar).toHaveBeenCalledWith(42, 1, { ...datos, nombre: 'Rosa siguiente' });
  expect(mockCache.sincronizar).not.toHaveBeenCalled(); expect(mockCache.descargar).not.toHaveBeenCalled();
  expect(mockRouter.replace).toHaveBeenCalledWith('/remoto/offline');
});
test('error al guardar mantiene lo escrito y no navega', async () => {
  mockCache.guardar.mockRejectedValue(new Error('No se pudo guardar en SQLite')); await render(<Editor />);
  await screen.findByDisplayValue('Rosa'); await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa local');
  await fireEvent.press(screen.getByText('Guardar cambio PENDIENTE'));
  expect(await screen.findByText(/No se pudo guardar en SQLite/)).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Rosa local')).toBeOnTheScreen(); expect(mockRouter.replace).not.toHaveBeenCalled();
});
