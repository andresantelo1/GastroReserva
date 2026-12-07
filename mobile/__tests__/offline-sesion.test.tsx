import { renderHook } from '@testing-library/react-native';
import { useOfflineCache } from '../src/offline/useOfflineCache';
import type { SesionRemota } from '../src/infra/http/authApi';
const mockAlmacen = { listar: jest.fn(), guardar: jest.fn(), descartar: jest.fn(), descargar: jest.fn(), sincronizar: jest.fn() };
let mockSesion: SesionRemota | null;
const mockApi = {};
jest.mock('../src/offline/database', () => ({ abrirCache: jest.fn() }));
jest.mock('../src/offline/cache', () => ({ crearCache: () => ({
  listar: (...args: unknown[]) => mockAlmacen.listar(...args),
  guardar: (...args: unknown[]) => mockAlmacen.guardar(...args),
  descartar: (...args: unknown[]) => mockAlmacen.descartar(...args),
  descargar: (...args: unknown[]) => mockAlmacen.descargar(...args),
  sincronizar: (...args: unknown[]) => mockAlmacen.sincronizar(...args),
}), ambitoCache: (api: string, id: number) => JSON.stringify([api, id]) }));
jest.mock('../src/state/RemoteSessionContext', () => ({ useRemoteSession: () => ({ sesion: mockSesion, clientesApi: mockApi }) }));
beforeEach(() => {
  jest.clearAllMocks(); mockAlmacen.listar.mockResolvedValue([]);
  mockSesion = { usuarioId: 7, token: 'solo-test', nombre: 'Operador', rol: 'HOST', expiresAt: Date.now() + 60000 };
});
test('sin sesión o vencida no abre la copia local', async () => {
  mockSesion = null; const h = await renderHook(() => useOfflineCache());
  await expect(h.result.current.listar()).rejects.toThrow(/Iniciá sesión/); expect(mockAlmacen.listar).not.toHaveBeenCalled();
});
test('vencimiento bloquea también acciones sobre SQLite', async () => {
  mockSesion = { ...mockSesion!, expiresAt: Date.now() - 1 }; const h = await renderHook(() => useOfflineCache());
  await expect(h.result.current.sincronizar()).rejects.toThrow(/Iniciá sesión/); expect(mockAlmacen.sincronizar).not.toHaveBeenCalled();
});
test('cambiar de cuenta invalida callbacks viejos y separa la copia nueva', async () => {
  const h = await renderHook(() => useOfflineCache()); const anterior = h.result.current;
  mockSesion = { ...mockSesion!, usuarioId: 8 }; await h.rerender(undefined);
  await expect(anterior.listar()).rejects.toThrow(/Iniciá sesión/);
  await h.result.current.listar(); expect(JSON.parse(mockAlmacen.listar.mock.calls[0][0])[1]).toBe(8);
});
test('desmontar aborta operación en curso, sin borrar pendientes', async () => {
  let resolver!: (v: never[]) => void;
  mockAlmacen.listar.mockImplementationOnce(() => new Promise(r => { resolver = r; }));
  const h = await renderHook(() => useOfflineCache()); const tarea = h.result.current.listar();
  const signal = mockAlmacen.listar.mock.calls[0][1] as AbortSignal;
  await h.unmount(); expect(signal.aborted).toBe(true); resolver([]); await tarea;
  expect(mockAlmacen.descartar).not.toHaveBeenCalled();
});
