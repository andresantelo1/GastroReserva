import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppState, Text, Text as MockText } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import LoginScreen from '../src/app/login';
import { RemoteGate } from '../src/app/remoto/_layout';
import { RemoteSessionProvider, useRemoteSession } from '../src/state/RemoteSessionContext';
import { API_URL } from '../src/infra/http/apiClient';
import { restaurarSesion, type SesionRemota } from '../src/infra/http/authApi';

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: jest.fn() }), Stack: () => null,
  Redirect: ({ href }: { href: string }) => <MockText>Destino {href}</MockText> }));
const originalFetch = globalThis.fetch;
const mockFetch = jest.fn();
let context!: ReturnType<typeof useRemoteSession>;
let almacen: string | null;
const sesion = (): SesionRemota => ({ usuarioId: 7, token: 'prueba-segura', nombre: 'Operador', rol: 'HOST', expiresAt: Date.now() + 60000 });
const respuesta = (status: number, body: unknown) => ({ status, ok: status === 200, text: async () => JSON.stringify(body) });
function Probe() { context = useRemoteSession(); return <RemoteGate><Text>Área privada</Text></RemoteGate>; }
beforeEach(() => {
  mockFetch.mockReset(); globalThis.fetch = mockFetch; almacen = null;
  jest.mocked(SecureStore.getItemAsync).mockReset().mockImplementation(async () => almacen);
  jest.mocked(SecureStore.setItemAsync).mockReset().mockImplementation(async (_key, value) => { almacen = value; });
  jest.mocked(SecureStore.deleteItemAsync).mockReset().mockImplementation(async () => { almacen = null; });
});
afterEach(() => { globalThis.fetch = originalFetch; jest.useRealTimers(); jest.restoreAllMocks(); });
function guardar() { almacen = JSON.stringify({ ...sesion(), apiUrl: API_URL }); }

test('mientras lee SecureStore no monta datos privados ni permite login', async () => {
  let terminar!: (value: null) => void;
  jest.mocked(SecureStore.getItemAsync).mockImplementationOnce(() => new Promise(resolve => { terminar = resolve; }));
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  expect(screen.getByLabelText('Comprobando sesión')).toBeOnTheScreen();
  expect(screen.queryByText('Área privada')).toBeNull();
  await act(async () => terminar(null));
  expect(await screen.findByText('Destino /login')).toBeOnTheScreen();
});
test.each([401, 403])('restauración HTTP %s borra token y exige login', async status => {
  guardar(); mockFetch.mockResolvedValue(respuesta(status, { message: 'Rechazado' }));
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  expect(await screen.findByText('Destino /login')).toBeOnTheScreen();
  expect(almacen).toBeNull(); expect(context.sesion).toBeNull();
});
test.each(['CLIENTE', 'MESERO'])('rol actual %s no abre directorio administrativo', async rol => {
  guardar(); mockFetch.mockResolvedValue(respuesta(200, { id: 7, nombre: 'Actual', activo: true, rol }));
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  expect(await screen.findByText(`Destino ${rol === 'CLIENTE' ? '/mi' : '/atencion'}`)).toBeOnTheScreen();
  expect(screen.queryByText('Área privada')).toBeNull();
  expect(context.sesion?.rol).toBe(rol);
});
test('sin red retiene acceso pero bloquea rutas; reintentar consulta de nuevo', async () => {
  guardar(); mockFetch.mockRejectedValueOnce(new Error('sin red'));
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  expect(await screen.findByText('Reintentar comprobación')).toBeOnTheScreen();
  expect(context.sesion).toBeNull(); expect(almacen).not.toBeNull();
  mockFetch.mockResolvedValueOnce(respuesta(200, { id: 7, nombre: 'Vigente', activo: true, rol: 'HOST' }));
  await fireEvent.press(screen.getByText('Reintentar comprobación'));
  expect(await screen.findByText('Área privada')).toBeOnTheScreen();
  expect(context.sesion?.nombre).toBe('Vigente');
});
test('lectura nativa fallida muestra recuperación, no contenido privado', async () => {
  jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error('nativo'));
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  expect(await screen.findByText('Descartar sesión guardada')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Descartar sesión guardada'));
  expect(await screen.findByText('Destino /login')).toBeOnTheScreen();
});
test('fallo al guardar no publica sesión', async () => {
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('secreto-no-mostrar'));
  await act(async () => { await expect(context.entrar(sesion())).rejects.toThrow('No se pudo guardar'); });
  expect(context.sesion).toBeNull(); expect(almacen).toBeNull();
});
test('fallo al borrar bloquea rutas y permite reintentar, sin fingir logout completo', async () => {
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  await act(() => context.entrar(sesion()));
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('nativo'));
  await act(() => context.salir());
  expect(context.sesion).toBeNull(); expect(almacen).not.toBeNull();
  expect(screen.getByText('Reintentar borrar sesión')).toBeOnTheScreen();
  expect(screen.queryByText('Área privada')).toBeNull();
  await fireEvent.press(screen.getByText('Reintentar borrar sesión'));
  expect(await screen.findByText('Destino /login')).toBeOnTheScreen();
  expect(almacen).toBeNull();
});
test('logout durante restauración ignora una respuesta tardía', async () => {
  guardar(); let terminar!: (r: unknown) => void;
  mockFetch.mockImplementationOnce(() => new Promise(resolve => { terminar = resolve; }));
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  await waitFor(() => expect(mockFetch).toHaveBeenCalled());
  await act(() => context.salir());
  await act(async () => terminar(respuesta(200, { id: 7, nombre: 'Viejo', rol: 'HOST', activo: true })));
  expect(context.sesion).toBeNull(); expect(almacen).toBeNull();
});
test('logout durante guardado impide resucitar la sesión', async () => {
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  let terminar!: () => void;
  jest.mocked(SecureStore.setItemAsync).mockImplementationOnce((_key, value) => new Promise(resolve => { terminar = () => { almacen = value; resolve(); }; }));
  let ingreso!: Promise<void>;
  await act(async () => { ingreso = context.entrar(sesion()).catch(() => {}); await Promise.resolve(); });
  await act(async () => { const salida = context.salir(); terminar(); await Promise.all([ingreso, salida]); });
  expect(almacen).toBeNull(); expect(context.sesion).toBeNull();
});
test('cancelar login durante guardado elimina el acceso no publicado', async () => {
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  const controller = new AbortController();
  jest.mocked(SecureStore.setItemAsync).mockImplementationOnce(async (_key, value) => { almacen = value; controller.abort(); });
  await act(async () => { await expect(context.entrar(sesion(), controller.signal)).rejects.toHaveProperty('kind', 'cancelado'); });
  expect(context.sesion).toBeNull(); expect(almacen).toBeNull();
});
test('al volver de segundo plano comprueba vencimiento sin esperar timer suspendido', async () => {
  const listener = jest.spyOn(AppState, 'addEventListener');
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  await act(() => context.entrar(sesion()));
  const cambio = listener.mock.calls.filter(c => c[0] === 'change').at(-1)![1];
  jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 60001);
  await act(async () => { cambio('active'); });
  expect(context.sesion).toBeNull(); expect(almacen).toBeNull();
});
test('login bloquea doble pulsación y espera persistencia segura', async () => {
  let terminar!: (r: unknown) => void;
  mockFetch.mockImplementationOnce(() => new Promise(resolve => { terminar = resolve; }));
  await render(<LoginScreen />, { wrapper: RemoteSessionProvider });
  await fireEvent.changeText(screen.getByLabelText('Correo de acceso'), 'host@ejemplo.test');
  await fireEvent.changeText(screen.getByLabelText('Contraseña de acceso'), 'clave-ficticia');
  await fireEvent.press(screen.getByText('Iniciar sesión'));
  await fireEvent.press(screen.getByText('Ingresando…'));
  expect(mockFetch).toHaveBeenCalledTimes(1);
  await act(async () => terminar(respuesta(200, { accessToken: 'prueba', tokenType: 'Bearer', expiresAt: new Date(Date.now() + 60000).toISOString(), usuario: { id: 7, activo: true, nombre: 'Actual', rol: 'HOST' } })));
  expect(await screen.findByText('Destino /remoto')).toBeOnTheScreen();
  expect(almacen).not.toContain('clave-ficticia');
});
test('token vencido no se envía y respuesta de identidad malformada se rechaza', async () => {
  await expect(restaurarSesion({ token: 'x', expiresAt: 1 })).rejects.toHaveProperty('status', 401);
  expect(mockFetch).not.toHaveBeenCalled();
  mockFetch.mockResolvedValue(respuesta(200, { id: 7, nombre: 'X', activo: false, rol: 'HOST' }));
  await expect(restaurarSesion(sesion())).rejects.toHaveProperty('kind', 'formato');
});
