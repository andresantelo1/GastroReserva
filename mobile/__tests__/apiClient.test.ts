import { API_URL, ApiError, apiRequest, apiTextRequest, jsonBody } from '../src/infra/http/apiClient';
import { consultarSalud } from '../src/infra/http/healthService';

const mockFetch = jest.fn();
const originalFetch = globalThis.fetch;
const respuesta = (status: number, body: string) => ({ status, ok: status >= 200 && status < 300, text: async () => body });
beforeEach(() => { jest.useFakeTimers(); globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { expect(jest.getTimerCount()).toBe(0); jest.useRealTimers(); globalThis.fetch = originalFetch; });

test('GET de salud usa texto y contrato real, no inventa JSON UP', async () => {
  mockFetch.mockResolvedValue(respuesta(200, 'GastroReserva API funcionando'));
  expect(await consultarSalud()).toEqual({ status: 200, mensaje: 'GastroReserva API funcionando' });
  expect(mockFetch.mock.calls[0][0]).toBe(`${API_URL}/health`);
  const options = mockFetch.mock.calls[0][1] as RequestInit;
  expect(options.method).toBe('GET');
  expect(new Headers(options.headers).get('Accept')).toBe('text/plain');
  expect(new Headers(options.headers).has('Authorization')).toBe(false);
});

test.each(['<html>Otra aplicación</html>', '', '{"status":"UP"}', 'Otro backend'])('salud rechaza respuesta de otro contrato: %s', async body => {
  mockFetch.mockResolvedValue(respuesta(200, body));
  await expect(consultarSalud()).rejects.toMatchObject({ kind: 'formato', status: 200 });
});

test('cliente JSON y jsonBody conservan método y cabeceras', async () => {
  mockFetch.mockResolvedValue(respuesta(201, '{"id":7}'));
  expect(await apiRequest('/prueba', { ...jsonBody({ nombre: 'Prueba' }), method: 'POST' })).toEqual({ id: 7 });
  const options = mockFetch.mock.calls[0][1] as RequestInit;
  expect(options.body).toBe('{"nombre":"Prueba"}');
  expect(options.method).toBe('POST');
  expect(new Headers(options.headers).get('Content-Type')).toBe('application/json');
  expect(new Headers(options.headers).get('Accept')).toBe('application/json');
});

test('soporta Headers explícito sin perderlo', async () => {
  mockFetch.mockResolvedValue(respuesta(200, '{}'));
  await apiRequest('/prueba', { headers: new Headers({ Accept: 'application/custom+json', 'X-Prueba': 'local' }) });
  expect(new Headers(mockFetch.mock.calls[0][1].headers).get('Accept')).toBe('application/custom+json');
  expect(new Headers(mockFetch.mock.calls[0][1].headers).get('X-Prueba')).toBe('local');
});

test.each([204, 205])('HTTP %s vacío no intenta leer JSON', async status => {
  mockFetch.mockResolvedValue(respuesta(status, ''));
  await expect(apiRequest<void>('/prueba')).resolves.toBeUndefined();
});

test.each([401, 403, 404, 422, 500])('HTTP %s conserva estado y mensaje del servidor', async status => {
  mockFetch.mockResolvedValue(respuesta(status, '{"message":"Rechazado por el servidor"}'));
  await expect(apiRequest('/prueba')).rejects.toMatchObject({ kind: 'http', status, message: `HTTP ${status}: Rechazado por el servidor` });
});

test('HTML con error 404 no se confunde con JSON inválido ni se muestra crudo', async () => {
  mockFetch.mockResolvedValue(respuesta(404, '<html>no encontrado</html>'));
  await expect(apiTextRequest('/prueba')).rejects.toMatchObject({ kind: 'http', status: 404, message: expect.not.stringContaining('<html>') });
});

test.each(['<html>ok</html>', '', '{mal'])('éxito HTTP pero JSON inválido: %s', async body => {
  mockFetch.mockResolvedValue(respuesta(200, body));
  await expect(apiRequest('/prueba')).rejects.toMatchObject({ kind: 'formato', status: 200 });
});

test('red caída permite reintentar sin sustituir la respuesta por datos de ejemplo', async () => {
  mockFetch.mockRejectedValueOnce(new TypeError('Network request failed')).mockResolvedValueOnce(respuesta(200, 'GastroReserva API funcionando'));
  await expect(consultarSalud()).rejects.toMatchObject({ kind: 'red', status: null });
  await expect(consultarSalud()).resolves.toHaveProperty('status', 200);
});

function esperarAbort() {
  mockFetch.mockImplementation((_url, options: RequestInit) => new Promise((_resolve, reject) => {
    options.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
  }));
}

test('timeout a los diez segundos aborta y limpia el temporizador', async () => {
  esperarAbort();
  const resultado = consultarSalud().catch(error => error as ApiError);
  await jest.advanceTimersByTimeAsync(9999);
  expect(mockFetch.mock.calls[0][1].signal.aborted).toBe(false);
  await jest.advanceTimersByTimeAsync(1);
  expect(await resultado).toMatchObject({ kind: 'timeout', status: null });
  expect(mockFetch.mock.calls[0][1].signal.aborted).toBe(true);
});

test('cancelar al salir no se clasifica como timeout y retira el listener', async () => {
  esperarAbort();
  const controller = new AbortController();
  const remove = jest.spyOn(controller.signal, 'removeEventListener');
  const resultado = consultarSalud(controller.signal).catch(error => error);
  controller.abort();
  expect(await resultado).toMatchObject({ kind: 'cancelado' });
  expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
});

test('señal ya cancelada no inicia fetch', async () => {
  const controller = new AbortController();
  controller.abort();
  await expect(consultarSalud(controller.signal)).rejects.toMatchObject({ kind: 'cancelado' });
  expect(mockFetch).not.toHaveBeenCalled();
});

test('el límite de espera también cubre la lectura del cuerpo', async () => {
  mockFetch.mockImplementation((_url, options: RequestInit) => Promise.resolve({
    status: 200, ok: true, text: () => new Promise((_resolve, reject) => {
      options.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
    }),
  }));
  const resultado = consultarSalud().catch(error => error);
  await jest.advanceTimersByTimeAsync(10000);
  expect(await resultado).toMatchObject({ kind: 'timeout' });
});

test.each(['https://otro.test/health', '//otro.test/health', 'health'])('rechaza ruta no relativa %s antes de consultar', async ruta => {
  await expect(apiRequest(ruta)).rejects.toMatchObject({ kind: 'configuracion' });
  expect(mockFetch).not.toHaveBeenCalled();
});
