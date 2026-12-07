import { act, fireEvent, render, screen } from '@testing-library/react-native';
import Diagnostico from '../src/app/diagnostico';
import { API_URL } from '../src/infra/http/apiClient';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: () => false };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
const originalFetch = globalThis.fetch;
const mockFetch = jest.fn();
beforeEach(() => { jest.clearAllMocks(); globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { globalThis.fetch = originalFetch; });
const ok = () => ({ status: 200, ok: true, text: async () => 'GastroReserva API funcionando' });

test('pantalla muestra URL real, límites y volver; no consulta automáticamente', async () => {
  await render(<Diagnostico />);
  expect(screen.getByText(`URL efectiva: ${API_URL}/health`)).toBeOnTheScreen();
  expect(screen.getByText(/no que la base de datos esté disponible/)).toBeOnTheScreen();
  expect(mockFetch).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(mockRouter.replace).toHaveBeenCalledWith('/');
});

test('un botón hace una sola consulta, muestra espera, resultado real y permite repetir', async () => {
  let resolver!: (value: ReturnType<typeof ok>) => void;
  mockFetch.mockImplementationOnce(() => new Promise(resolve => { resolver = resolve; })).mockResolvedValue(ok());
  await render(<Diagnostico />);
  await fireEvent.press(screen.getByRole('button', { name: 'Probar GET /health' }));
  expect(screen.getByRole('button', { name: 'Consultando…' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Consultando…' }));
  expect(mockFetch).toHaveBeenCalledTimes(1);
  await act(async () => { resolver(ok()); });
  expect(screen.getByText('HTTP 200 — GastroReserva API funcionando')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Probar GET /health' })).toBeEnabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Probar GET /health' }));
  expect(mockFetch).toHaveBeenCalledTimes(2);
});

test('error de red visible y recuperación sin salir de la pantalla', async () => {
  mockFetch.mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(ok());
  await render(<Diagnostico />);
  await fireEvent.press(screen.getByRole('button', { name: 'Probar GET /health' }));
  expect(screen.getByText(/No se pudo conectar/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Probar GET /health' }));
  expect(screen.getByText('HTTP 200 — GastroReserva API funcionando')).toBeOnTheScreen();
  expect(screen.queryByText(/No se pudo conectar/)).not.toBeOnTheScreen();
});

test.each([
  [{ status: 404, ok: false, text: async () => '<html>No</html>' }, /HTTP 404/],
  [{ status: 200, ok: true, text: async () => '<html>Otra web</html>' }, /no es el mensaje de salud esperado/],
])('respuesta incorrecta conserva navegación y permite reintentar', async (response, mensaje) => {
  mockFetch.mockResolvedValue(response);
  await render(<Diagnostico />);
  await fireEvent.press(screen.getByRole('button', { name: 'Probar GET /health' }));
  expect(screen.getByText(mensaje)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Probar GET /health' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Volver' })).toBeOnTheScreen();
});

test('salir cancela la consulta pendiente', async () => {
  let signal!: AbortSignal;
  mockFetch.mockImplementation((_url, options: RequestInit) => new Promise((_resolve, reject) => {
    signal = options.signal!;
    signal.addEventListener('abort', () => reject(new Error('Aborted')));
  }));
  const vista = await render(<Diagnostico />);
  await fireEvent.press(screen.getByRole('button', { name: 'Probar GET /health' }));
  await vista.unmount();
  expect(signal.aborted).toBe(true);
});
