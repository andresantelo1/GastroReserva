import { API_URL } from '../src/infra/http/apiClient';
import { crearClientesApi, clienteDto } from '../src/infra/http/clientesApi';
import { iniciarSesion } from '../src/infra/http/authApi';

const dto = { id: 42, nombre: 'Rosa', email: 'rosa@ejemplo.test', telefono: null, activo: true, usuarioId: null, version: 0, creadoEn: '2026-11-27T10:00:00Z', actualizadoEn: '2026-11-27T10:00:00Z' };
const valor = { nombre: ' Rosa ', email: ' ROSA@ejemplo.test ', telefono: '', activo: true };
const original = globalThis.fetch;
const mockFetch = jest.fn();
const response = (status: number, body: unknown) => ({ status, ok: status >= 200 && status < 300, text: async () => body === undefined ? '' : JSON.stringify(body) });
beforeEach(() => { globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { globalThis.fetch = original; });

test('lista con Bearer, contrato real y cancelación; nunca devuelve semillas', async () => {
  mockFetch.mockResolvedValue(response(200, [dto]));
  const controller = new AbortController();
  expect(await crearClientesApi('token-prueba').listar(controller.signal)).toEqual([dto]);
  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toBe(`${API_URL}/clientes`);
  expect(new Headers(options.headers).get('Authorization')).toBe('Bearer token-prueba');
  mockFetch.mockResolvedValue(response(200, []));
  expect(await crearClientesApi('token').listar()).toEqual([]);
});
test('POST normaliza y selecciona campos; id únicamente generado por backend', async () => {
  mockFetch.mockResolvedValue(response(201, dto));
  expect((await crearClientesApi('token').crear({ ...valor, id: 999 } as typeof valor)).id).toBe(42);
  expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'POST', body: JSON.stringify({ nombre: 'Rosa', email: 'rosa@ejemplo.test', telefono: '' }) });
});
test('PUT incluye activo, no inventa version; DELETE acepta 204 vacío', async () => {
  mockFetch.mockResolvedValueOnce(response(200, dto)).mockResolvedValueOnce(response(204, undefined));
  const api = crearClientesApi('token');
  await api.editar(42, { ...valor, activo: false });
  expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'PUT', body: JSON.stringify({ nombre: 'Rosa', email: 'rosa@ejemplo.test', telefono: '', activo: false }) });
  await expect(api.desactivar(42)).resolves.toBeUndefined();
  expect(mockFetch.mock.calls[1][1].method).toBe('DELETE');
});
test.each([0, -1, 1.5, NaN])('id inválido %s no llega al servidor', async id => {
  await expect(crearClientesApi('token').obtener(id)).rejects.toMatchObject({ kind: 'configuracion' });
  expect(mockFetch).not.toHaveBeenCalled();
});
test('sin token no consulta datos', async () => {
  await expect(crearClientesApi('').listar()).rejects.toHaveProperty('status', 401);
  expect(mockFetch).not.toHaveBeenCalled();
});
test.each([401, 403, 404, 409, 422, 500])('HTTP %s se conserva; sólo 401 invalida sesión', async status => {
  mockFetch.mockResolvedValue(response(status, { message: 'Rechazo del servidor' }));
  const vencer = jest.fn();
  await expect(crearClientesApi('token', vencer).crear(valor)).rejects.toMatchObject({ status, message: `HTTP ${status}: Rechazo del servidor` });
  expect(vencer).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
});
test.each([null, {}, { ...dto, id: '42' }, { ...dto, activo: 'true' }, { ...dto, usuarioId: -1 }])('rechaza DTO incompatible', valor => {
  expect(() => clienteDto(valor)).toThrow();
});
test('rechaza objeto en lugar de lista', async () => {
  mockFetch.mockResolvedValue(response(200, { content: [dto] }));
  await expect(crearClientesApi('token').listar()).rejects.toHaveProperty('kind', 'formato');
});

test('PUT de sincronización envía versión explícita y sólo campos editables', async () => {
  mockFetch.mockResolvedValue(response(200, { ...dto, version: 4 }));
  const api = crearClientesApi('token');
  expect((await api.sincronizar(42, { ...valor, id: 999 } as typeof valor, 3)).version).toBe(4);
  expect(mockFetch.mock.calls[0][0]).toBe(`${API_URL}/clientes/42/sincronizar`);
  expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'PUT', body: JSON.stringify({ nombre: 'Rosa', email: dto.email, telefono: '', activo: true, version: 3 }) });
});
test.each([-1, NaN, 1.5, undefined])('no inventa una versión para sincronizar: %s', async version => {
  await expect(crearClientesApi('token').sincronizar(42, valor, version as number)).rejects.toHaveProperty('kind', 'configuracion');
  expect(mockFetch).not.toHaveBeenCalled();
});
test.each([undefined, -1, '0'])('rechaza respuesta con versión inválida %s', version => {
  expect(() => clienteDto({ ...dto, version })).toThrow(/V10/);
});
test.each(['ADMINISTRADOR', 'HOST'])('login %s usa contrato real sin guardar contraseña', async rol => {
  const expiresAt = new Date(Date.now() + 60000).toISOString();
  mockFetch.mockResolvedValue(response(200, { accessToken: 'token', tokenType: 'Bearer', expiresAt, usuario: { id: 7, nombre: 'Operador', activo: true, rol } }));
  expect(await iniciarSesion(' ADMIN@ejemplo.test ', 'clave de prueba')).toEqual({ usuarioId: 7, token: 'token', expiresAt: Date.parse(expiresAt), nombre: 'Operador', rol });
  expect(mockFetch.mock.calls[0][1].body).toBe(JSON.stringify({ email: 'admin@ejemplo.test', password: 'clave de prueba' }));
  expect(new Headers(mockFetch.mock.calls[0][1].headers).has('Authorization')).toBe(false);
});
test.each(['CLIENTE', 'MESERO'])('rol %s no obtiene acceso al laboratorio', async rol => {
  mockFetch.mockResolvedValue(response(200, { accessToken: 'token', tokenType: 'Bearer', expiresAt: new Date(Date.now() + 60000).toISOString(), usuario: { id: 7, nombre: 'Persona', activo: true, rol } }));
  await expect(iniciarSesion('a@b.test', 'prueba')).rejects.toHaveProperty('status', 403);
});
test('rechaza sesión ya vencida', async () => {
  mockFetch.mockResolvedValue(response(200, { accessToken: 'token', tokenType: 'Bearer', expiresAt: '2020-01-01T00:00:00Z', usuario: { id: 7, nombre: 'Admin', activo: true, rol: 'ADMINISTRADOR' } }));
  await expect(iniciarSesion('a@b.test', 'prueba')).rejects.toHaveProperty('kind', 'formato');
});
