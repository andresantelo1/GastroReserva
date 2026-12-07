import { crearClienteAppApi, disponibilidadDto, avisosDto, opinionDto } from '../src/infra/http/clienteAppApi';
import { crearMeseroApi, pedidoDto } from '../src/infra/http/meseroApi';
import { iniciarSesionApp, registrarCliente, destinoSesion } from '../src/infra/http/authApi';
import { puedeCancelar, puedeOpinar, enteroTexto, validarConsulta, validarRegistro, siguientesPedido } from '../src/domain/appRules';
import { cliente, disponibilidad, reserva, pedido, producto } from './app-fixtures';
const original = globalThis.fetch;
const mockFetch = jest.fn();
const answer = (body: unknown, status = 200) => ({ status, ok: status >= 200 && status < 300, text: async () => JSON.stringify(body) });
beforeEach(() => { globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { globalThis.fetch = original; });
const client = crearClienteAppApi('token-ficticio');
const mesero = crearMeseroApi('token-ficticio');
test.each(['CLIENTE', 'MESERO', 'ADMINISTRADOR', 'HOST'] as const)('login principal admite y dirige %s sin elevar permisos', async rol => {
  mockFetch.mockResolvedValue(answer({ accessToken: 'token-ficticio', tokenType: 'Bearer', expiresAt: new Date(Date.now() + 60000).toISOString(), usuario: { id: 2, nombre: 'Prueba', rol, activo: true } }));
  const s = await iniciarSesionApp(' PRUEBA@ejemplo.test ', 'no-real');
  expect(s.rol).toBe(rol); expect(destinoSesion(rol)).toBe(rol === 'CLIENTE' ? '/mi' : rol === 'MESERO' ? '/atencion' : '/remoto');
  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ email: 'prueba@ejemplo.test', password: 'no-real' });
});
test('registro sólo envía nombre/correo/contraseña y no guarda un JWT', async () => {
  mockFetch.mockResolvedValue(answer({ id: 2, nombre: 'Ana', rol: 'CLIENTE', activo: true }, 201));
  await expect(registrarCliente(' Ana ', ' ANA@ejemplo.test ', 'Ejemplo123')).resolves.toBeUndefined();
  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ nombre: 'Ana', email: 'ana@ejemplo.test', password: 'Ejemplo123' });
  expect(new Headers(mockFetch.mock.calls[0][1].headers).has('Authorization')).toBe(false);
});
test('mis reservas usa endpoint privado, nunca listado general ni filtro clienteId', async () => {
  mockFetch.mockResolvedValue(answer([reserva])); expect(await client.reservas()).toEqual([reserva]);
  expect(mockFetch.mock.calls[0][0]).toMatch(/\/reservas\/mias$/);
  expect(new Headers(mockFetch.mock.calls[0][1].headers).get('Authorization')).toBe('Bearer token-ficticio');
});
test('crear propia proyecta payload sin clienteId ni estado arbitrarios', async () => {
  mockFetch.mockResolvedValue(answer(reserva, 201));
  await client.reservar({ fecha: reserva.fecha, turnoId: 1, mesaId: 1, cantidadPersonas: 2, observaciones: ' Hola ', ...{ clienteId: 99, estado: 'CONFIRMADA' } });
  expect(mockFetch.mock.calls[0][0]).toMatch(/\/reservas$/);
  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ fecha: reserva.fecha, turnoId: 1, mesaId: 1, cantidadPersonas: 2, observaciones: 'Hola' });
});
test('cancelar propia usa PATCH cancelar, no estado ni DELETE', async () => {
  mockFetch.mockResolvedValue(answer({ ...reserva, estado: 'CANCELADA' }));
  await client.cancelar(7); expect(mockFetch.mock.calls[0][0]).toMatch(/\/reservas\/7\/cancelar$/); expect(mockFetch.mock.calls[0][1].method).toBe('PATCH'); expect(mockFetch.mock.calls[0][1].body).toBeUndefined();
});
test('perfil se limita a me y no permite cambiar rol/email/activo', async () => {
  mockFetch.mockResolvedValue(answer(cliente)); await client.guardarPerfil(' Ana ', ' 123 ');
  expect(mockFetch.mock.calls[0][0]).toMatch(/\/clientes\/me$/); expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ nombre: 'Ana', telefono: '123' });
});
test('disponibilidad codifica filtros, interpreta mesas reales y lista vacía', async () => {
  mockFetch.mockResolvedValue(answer(disponibilidad));
  expect((await client.disponibilidad({ fecha: reserva.fecha, turnoId: 1, cantidadPersonas: 2, zonaId: 1 })).mesas).toHaveLength(1);
  expect(mockFetch.mock.calls[0][0]).toContain('zonaId=1');
  expect(disponibilidadDto({ ...disponibilidad, mesas: [] }).mesas).toEqual([]);
  expect(() => disponibilidadDto({ ...disponibilidad, mesas: [{}] })).toThrow();
});
test('carta excluye no disponibles incluso ante servidor inconsistente', async () => {
  mockFetch.mockResolvedValue(answer([producto, { ...producto, id: 2, disponible: false }])); expect(await client.carta()).toEqual([producto]);
});
test('feedback tipado y avisos paginados no inventan datos', async () => {
  mockFetch.mockResolvedValueOnce(answer({ id: 1, reservaId: 7, puntuacion: 5, comentario: 'Bien', creadoEn: '2026-12-06T12:00:00Z' }, 201));
  await client.opinar(7, 5, ' Bien '); expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ reservaId: 7, puntuacion: 5, comentario: 'Bien' });
  mockFetch.mockResolvedValueOnce(answer({ eventos: [], ultimoId: 50, hayMas: false })); await client.avisos(50);
  expect(mockFetch.mock.calls[1][0]).toMatch(/despuesDeId=50&limite=50$/);
  expect(() => avisosDto({ eventos: [{ id: 1, reservaId: 7, tipo: 'CREACION', estado: 'INVENTADO', creadoEn: '' }], ultimoId: 1, hayMas: false })).toThrow();
  expect(() => opinionDto({ id: 1, reservaId: 7, puntuacion: 6, comentario: '', creadoEn: '' })).toThrow();
});
test.each([400, 403, 404, 409, 422, 500])('rechazo HTTP %s preserva el error, no devuelve éxito ficticio', async status => {
  mockFetch.mockResolvedValue(answer({ message: 'Rechazado' }, status)); await expect(client.cancelar(7)).rejects.toHaveProperty('status', status); expect(mockFetch).toHaveBeenCalledTimes(1);
});
test('401 invalida sesión; 403 no borra token ni cambia rol', async () => {
  const vence = jest.fn(), api = crearClienteAppApi('x', vence);
  mockFetch.mockResolvedValue(answer({}, 401)); await expect(api.reservas()).rejects.toHaveProperty('status', 401); expect(vence).toHaveBeenCalledTimes(1);
  mockFetch.mockResolvedValue(answer({}, 403)); await expect(api.reservas()).rejects.toHaveProperty('status', 403); expect(vence).toHaveBeenCalledTimes(1);
});
test('sin token ni ID válido no se hace una escritura', async () => {
  await expect(crearClienteAppApi('').cancelar(7)).rejects.toHaveProperty('status', 401);
  await expect(client.cancelar(-1)).rejects.toThrow(); expect(mockFetch).not.toHaveBeenCalled();
});
test('pedido conserva precios históricos, origen, cantidades y total del servidor', () => {
  expect(pedidoDto(pedido)).toEqual(pedido);
  expect(() => pedidoDto({ ...pedido, totalOperativo: '41' })).toThrow();
  expect(() => pedidoDto({ ...pedido, estado: 'PAGADO' })).toThrow();
});
test('crear pedido no envía responsable ni precios arbitrarios', async () => {
  mockFetch.mockResolvedValue(answer(pedido, 201)); await mesero.crear({ reservaId: 7, ...{ responsableId: 999 } });
  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ reservaId: 7 });
});
test('agregar, cantidad, quitar y transición usan contratos del backend', async () => {
  mockFetch.mockResolvedValue(answer(pedido));
  await mesero.agregar(4, 1, 2); await mesero.cantidad(4, 2, 3); await mesero.quitar(4, 2); await mesero.estado(4, 'CANCELADO', ' Motivo ');
  expect(mockFetch.mock.calls.map(c => c[1].method)).toEqual(['POST', 'PUT', 'DELETE', 'PATCH']);
  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ productoId: 1, cantidad: 2 });
  expect(JSON.parse(mockFetch.mock.calls[3][1].body)).toEqual({ estado: 'CANCELADO', motivo: 'Motivo' });
});
test.each(['SOLICITADA', 'CONFIRMADA', 'SENTADA', 'FINALIZADA', 'CANCELADA', 'NO_SHOW'] as const)('reglas visibles no inventan transiciones para %s', estado => {
  expect(puedeCancelar(estado)).toBe(['SOLICITADA', 'CONFIRMADA'].includes(estado));
  expect(puedeOpinar(estado, false)).toBe(estado === 'FINALIZADA'); expect(puedeOpinar(estado, true)).toBe(false);
});
test('validación de formularios y estados terminales', () => {
  expect(validarConsulta('2030-02-30', '2', 1)).not.toBe(''); expect(validarConsulta('2030-02-20', '2', 1)).toBe('');
  expect(validarConsulta('2030-02-20', '2.5', 1)).not.toBe(''); expect(validarConsulta('2030-02-20', '2', null)).not.toBe('');
  expect(enteroTexto('1000', 999)).toBe(false); expect(enteroTexto('2e2')).toBe(false);
  expect(validarRegistro('Ana', 'a@b.test', 'Ejemplo123', 'Ejemplo123')).toBe('');
  expect(validarRegistro('Ana', 'a@b.test', 'Ejemplo123', 'Otra')).not.toBe('');
  expect(siguientesPedido.CERRADO).toEqual([]); expect(siguientesPedido.SERVIDO).toEqual(['CERRADO']);
});
