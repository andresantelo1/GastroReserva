import { API_URL } from '../src/infra/http/apiClient';
import { crearReservasApi, reservaDto } from '../src/infra/http/reservasApi';
import { reserva, evento } from '../test-fixtures/reservaRemota';
const original = globalThis.fetch;
const mockFetch = jest.fn();
const response = (status: number, body: unknown) => ({ status, ok: status >= 200 && status < 300, text: async () => JSON.stringify(body) });
beforeEach(() => { globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { globalThis.fetch = original; });

test('GET filtrado usa clienteId numérico y Bearer; DTO incluye cliente sin N+1', async () => {
  mockFetch.mockResolvedValue(response(200, [reserva]));
  expect(await crearReservasApi('prueba').listar(42)).toEqual([{ ...reserva, cliente: { id: 42, nombre: 'Rosa API', email: 'rosa@ejemplo.test', telefono: null } }]);
  expect(mockFetch).toHaveBeenCalledTimes(1);
  expect(mockFetch.mock.calls[0][0]).toBe(`${API_URL}/reservas?clienteId=42`);
  expect(new Headers(mockFetch.mock.calls[0][1].headers).get('Authorization')).toBe('Bearer prueba');
  mockFetch.mockResolvedValue(response(200, []));
  expect(await crearReservasApi('prueba').listar()).toEqual([]);
});
test.each([0, -1, 1.1, NaN])('filtro inválido %s no se omite ni consulta toda la base', async id => {
  await expect(crearReservasApi('t').listar(id)).rejects.toHaveProperty('kind', 'configuracion');
  await expect(crearReservasApi('t').obtener(id)).rejects.toHaveProperty('kind', 'configuracion');
  expect(mockFetch).not.toHaveBeenCalled();
});
test('POST sólo selecciona campos del contrato; ID y estado vienen del servidor', async () => {
  mockFetch.mockResolvedValue(response(201, reserva));
  const entrada = { clienteId: 42, mesaId: 12, turnoId: 5, fecha: ' 2030-12-20 ', cantidadPersonas: 2, observaciones: ' Ventana ', id: 999, estado: 'CONFIRMADA' };
  expect((await crearReservasApi('t').crear(entrada)).id).toBe(81);
  expect(mockFetch.mock.calls[0][0]).toBe(`${API_URL}/reservas/operativas`);
  expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'POST', body: JSON.stringify({ clienteId: 42, fecha: '2030-12-20', turnoId: 5, mesaId: 12, cantidadPersonas: 2, observaciones: 'Ventana' }) });
});
test('PUT transporta versión, cliente, observaciones y motivo; no cambia programación', async () => {
  mockFetch.mockResolvedValue(response(200, { ...reserva, version: 4 }));
  const entrada = { clienteId: 43, observaciones: ' Nueva ', motivo: ' Corrección ', version: 3, mesaId: 999 };
  expect((await crearReservasApi('t').corregir(81, entrada)).version).toBe(4);
  expect(mockFetch.mock.calls[0][0]).toBe(`${API_URL}/reservas/81/datos-cliente`);
  expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'PUT', body: JSON.stringify({ clienteId: 43, observaciones: 'Nueva', motivo: 'Corrección', version: 3 }) });
});
test('versión inválida no se inventa', async () => {
  await expect(crearReservasApi('t').corregir(81, { clienteId: 42, observaciones: '', motivo: 'QA', version: -1 })).rejects.toHaveProperty('kind', 'configuracion');
  expect(mockFetch).not.toHaveBeenCalled();
});
test('cancelar usa PATCH y recibe DTO; nunca DELETE ni espera 204', async () => {
  mockFetch.mockResolvedValue(response(200, { ...reserva, estado: 'CANCELADA' }));
  expect((await crearReservasApi('t').cancelar(81, ' Pedido cliente ')).estado).toBe('CANCELADA');
  expect(mockFetch.mock.calls[0][0]).toBe(`${API_URL}/reservas/81/estado`);
  expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'PATCH', body: JSON.stringify({ estado: 'CANCELADA', motivo: 'Pedido cliente' }) });
});
test('catálogos e historial vienen de rutas reales y aceptan null legítimos', async () => {
  mockFetch.mockResolvedValueOnce(response(200, [{ ...reserva.mesa, activa: true }])).mockResolvedValueOnce(response(200, [{ ...reserva.turno, activo: true }])).mockResolvedValueOnce(response(200, [evento]));
  const api = crearReservasApi('t');
  expect(await api.mesas()).toEqual([{ id: 12, numero: 7, capacidad: 4, activa: true }]);
  expect(await api.turnos()).toEqual([{ ...reserva.turno, activo: true }]);
  expect(await api.historial(81)).toEqual([evento]);
  expect(mockFetch.mock.calls.map(c => c[0])).toEqual([`${API_URL}/mesas?activa=true`, `${API_URL}/turnos?activo=true`, `${API_URL}/reservas/81/historial`]);
});
test.each([400, 401, 403, 404, 409, 422, 500])('HTTP %s conserva motivo y sólo 401 vence sesión', async status => {
  mockFetch.mockResolvedValue(response(status, { message: 'Rechazo controlado' })); const vencer = jest.fn();
  await expect(crearReservasApi('t', vencer).obtener(81)).rejects.toMatchObject({ status, message: `HTTP ${status}: Rechazo controlado` });
  expect(vencer).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
});
test.each([null, {}, { ...reserva, cliente: 42 }, { ...reserva, version: '3' }, { ...reserva, estado: 'PAGADA' }])('rechaza respuestas incompatibles', dato => { expect(() => reservaDto(dato)).toThrow(); });
test('sin sesión no consulta; red caída no genera datos de ejemplo', async () => {
  await expect(crearReservasApi('').listar()).rejects.toHaveProperty('status', 401);
  expect(mockFetch).not.toHaveBeenCalled();
  mockFetch.mockRejectedValue(new TypeError('Network request failed'));
  await expect(crearReservasApi('t').listar()).rejects.toHaveProperty('kind', 'red');
});
