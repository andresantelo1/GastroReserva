import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text, Text as MockText } from 'react-native';
import { RemoteGate } from '../src/app/remoto/_layout';
import LoginScreen from '../src/app/login';
import * as SecureStore from 'expo-secure-store';
import { RemoteSessionProvider, useRemoteSession } from '../src/state/RemoteSessionContext';
import type { SesionRemota } from '../src/infra/http/authApi';
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: jest.fn() }), Stack: () => null,
  Redirect: ({ href }: { href: string }) => <MockText>Redirigir: {href}</MockText> }));
const originalFetch = globalThis.fetch;
const mockFetch = jest.fn();
let context!: ReturnType<typeof useRemoteSession>;
const sesion = (): SesionRemota => ({ usuarioId: 7, token: 'prueba', nombre: 'Operador', rol: 'HOST', expiresAt: Date.now() + 60000 });
function Probe() { context = useRemoteSession(); return <Text>{context.sesion ? context.sesion.nombre : 'Sin sesión'}</Text>; }
let almacen: string | null;
beforeEach(() => {
  mockFetch.mockReset(); globalThis.fetch = mockFetch; almacen = null;
  jest.mocked(SecureStore.getItemAsync).mockImplementation(async () => almacen);
  jest.mocked(SecureStore.setItemAsync).mockImplementation(async (_key, value) => { almacen = value; });
  jest.mocked(SecureStore.deleteItemAsync).mockImplementation(async () => { almacen = null; });
});
afterEach(() => { globalThis.fetch = originalFetch; jest.useRealTimers(); });
test('salir borra acceso; remontar sin logout restaura identidad desde backend', async () => {
  const vista = await render(<Probe />, { wrapper: RemoteSessionProvider });
  await act(() => context.entrar(sesion())); expect(screen.getByText('Operador')).toBeOnTheScreen();
  await act(() => context.salir()); expect(screen.getByText('Sin sesión')).toBeOnTheScreen();
  expect(almacen).toBeNull();
  await act(() => context.entrar(sesion())); await vista.unmount();
  mockFetch.mockResolvedValueOnce({ status: 200, ok: true, text: async () => JSON.stringify({ id: 7, nombre: 'Nombre vigente', rol: 'HOST', activo: true }) });
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  expect(await screen.findByText('Nombre vigente')).toBeOnTheScreen();
  expect(mockFetch.mock.calls[0][0]).toMatch(/\/auth\/me$/);
  expect(new Headers(mockFetch.mock.calls[0][1].headers).get('Authorization')).toBe('Bearer prueba');
});
test('vencimiento cierra sesión y limpia temporizador', async () => {
  jest.useFakeTimers();
  const timer = jest.spyOn(globalThis, 'setTimeout');
  const limpiar = jest.spyOn(globalThis, 'clearTimeout');
  const vista = await render(<Probe />, { wrapper: RemoteSessionProvider });
  await act(() => context.entrar(sesion()));
  const indice = timer.mock.calls.findIndex(call => call[1] === 60000);
  expect(indice).toBeGreaterThanOrEqual(0);
  const expiracion = timer.mock.results[indice].value;
  await act(async () => { await jest.advanceTimersByTimeAsync(60001); });
  expect(screen.getByText('Sin sesión')).toBeOnTheScreen();
  await vista.unmount(); expect(limpiar).toHaveBeenCalledWith(expiracion);
  timer.mockRestore(); limpiar.mockRestore();
});
test('401 de sesión vieja no cierra la nueva; 401 actual sí', async () => {
  await render(<Probe />, { wrapper: RemoteSessionProvider });
  await act(() => context.entrar(sesion())); const vieja = context.clientesApi;
  await act(() => context.entrar({ ...sesion(), token: 'nueva' }));
  mockFetch.mockResolvedValue({ status: 401, ok: false, text: async () => '{"message":"Expirada"}' });
  await act(async () => { await vieja.listar().catch(() => {}); });
  expect(context.sesion?.token).toBe('nueva');
  await act(async () => { await context.clientesApi.listar().catch(() => {}); });
  expect(context.sesion).toBeNull();
});
test('guardia no monta contenido privado antes de login; errores no dejan pasar', async () => {
  const vista = await render(<RemoteGate><Text>Contenido privado</Text></RemoteGate>, { wrapper: RemoteSessionProvider });
  expect(screen.queryByText('Contenido privado')).not.toBeOnTheScreen();
  expect(mockFetch).not.toHaveBeenCalled();
  expect(await screen.findByText('Redirigir: /login')).toBeOnTheScreen();
  await vista.unmount();
  await render(<LoginScreen />, { wrapper: RemoteSessionProvider });
  await fireEvent.press(screen.getByText('Iniciar sesión'));
  expect(screen.getByText('Completá correo y contraseña.')).toBeOnTheScreen();
  mockFetch.mockResolvedValueOnce({ status: 401, ok: false, text: async () => '{"message":"Credenciales inválidas"}' });
  await fireEvent.changeText(screen.getByLabelText('Correo de acceso'), 'admin@ejemplo.test');
  await fireEvent.changeText(screen.getByLabelText('Contraseña de acceso'), 'prueba');
  await fireEvent.press(screen.getByText('Iniciar sesión'));
  expect(await screen.findByText('HTTP 401: Credenciales inválidas')).toBeOnTheScreen();
  expect(screen.getByLabelText('Contraseña de acceso').props.value).toBe('');
  expect(screen.queryByText('Contenido privado')).not.toBeOnTheScreen();
});
test('login correcto monta pantalla protegida', async () => {
  mockFetch.mockResolvedValueOnce({ status: 200, ok: true, text: async () => JSON.stringify({ accessToken: 'prueba', tokenType: 'Bearer', expiresAt: new Date(Date.now() + 60000).toISOString(), usuario: { id: 7, activo: true, nombre: 'Operador', rol: 'HOST' } }) });
  await render(<LoginScreen />, { wrapper: RemoteSessionProvider });
  await fireEvent.changeText(screen.getByLabelText('Correo de acceso'), 'host@ejemplo.test');
  await fireEvent.changeText(screen.getByLabelText('Contraseña de acceso'), 'prueba');
  await fireEvent.press(screen.getByText('Iniciar sesión'));
  expect(await screen.findByText('Redirigir: /remoto')).toBeOnTheScreen();
  expect(almacen).not.toBeNull();
  expect(screen.queryByLabelText('Contraseña de acceso')).not.toBeOnTheScreen();
});
