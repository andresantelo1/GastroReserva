// Sólo para verify-mobile-clientes.ps1 -Scenario reservas: base temporal, nunca datos habituales.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const base = process.env.SMOKE_API_URL;
const url = new URL(base);
assert(url.hostname === '127.0.0.1' && url.protocol === 'http:' && url.pathname === '/api' && Number(url.port) >= 1024 && url.port !== '8080');
assert.equal(process.env.SMOKE_DISPOSABLE, 'YES');
assert.match(process.env.DB_URL ?? '', /\/gastro_mobile_test$/);
let count = 0;
async function request(path, token, method = 'GET', body, status = 200) {
  const r = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  const data = r.status === 204 ? null : await r.json();
  assert.equal(r.status, status, `${method} ${path}: ${data?.message ?? 'estado inesperado'}`);
  count++; return data;
}
const login = async (email, password) => (await request('/auth/login', null, 'POST', { email, password })).accessToken;
const admin = await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
if (process.argv.includes('--persist')) {
  const r = (await request('/reservas', admin)).find(r => r.observaciones === 'guide10-final');
  assert(r); assert.equal(r.estado, 'CANCELADA'); assert.equal(r.cliente.email, 'luis-g10@ejemplo.test');
  assert.equal((await request(`/clientes/${r.cliente.id}`, admin)).activo, false);
  const h = await request(`/reservas/${r.id}/historial`, admin);
  assert(h.some(e => e.tipoEvento === 'CORRECCION_CLIENTE'));
  assert(h.some(e => e.estadoNuevo === 'CANCELADA'));
  console.log(JSON.stringify({ result: 'PASS', phase: 'persistencia tras reinicio Spring y nueva sesión', requests: count }));
  process.exit(0);
}
await request('/reservas', null, 'GET', undefined, 401);
assert.deepEqual(await request('/reservas', admin), []);
const a = await request('/clientes', admin, 'POST', { nombre: 'Rosa Guía10', email: 'rosa-g10@ejemplo.test' }, 201);
const b = await request('/clientes', admin, 'POST', { nombre: 'Luis Guía10', email: 'luis-g10@ejemplo.test' }, 201);
const zona = await request('/zonas', admin, 'POST', { nombre: 'Zona guía10' }, 201);
const mesa = await request('/mesas', admin, 'POST', { numero: 10, capacidad: 4, zonaId: zona.id }, 201);
const turno = await request('/turnos', admin, 'POST', { nombre: 'Almuerzo guía10', horaInicio: '12:00:00', horaFin: '15:00:00', capacidadMaxima: 40 }, 201);
assert((await request('/mesas?activa=true', admin)).some(m => m.id === mesa.id));
assert((await request('/turnos?activo=true', admin)).some(t => t.id === turno.id));
const password = randomUUID() + 'aA1!';
await request('/usuarios', admin, 'POST', { nombre: 'Recepción QA', email: 'host-g10@ejemplo.test', password, rol: 'HOST' }, 201);
const host = await login('host-g10@ejemplo.test', password);
const datos = { clienteId: a.id, fecha: '2030-12-20', mesaId: mesa.id, turnoId: turno.id, cantidadPersonas: 2, observaciones: 'Inicial' };
await request('/reservas/operativas', host, 'POST', { ...datos, clienteId: 999999 }, 404);
await request('/reservas/operativas', host, 'POST', { ...datos, cantidadPersonas: 0 }, 400);
await request('/reservas/operativas', host, 'POST', { ...datos, cantidadPersonas: 5 }, 422);
const r = await request('/reservas/operativas', host, 'POST', datos, 201);
assert.equal(r.cliente.id, a.id); assert.equal(r.estado, 'SOLICITADA'); assert(Number.isSafeInteger(r.version));
await request('/reservas/operativas', host, 'POST', datos, 422); // RN-02: solapamiento, no placa duplicada.
await request('/reservas/999999', host, 'GET', undefined, 404);
assert.equal((await request(`/reservas?clienteId=${a.id}`, host)).length, 1);
assert.deepEqual(await request(`/reservas?clienteId=${b.id}`, host), []);
await request(`/reservas/${r.id}/datos-cliente`, host, 'PUT', { clienteId: 999999, observaciones: 'Cambio', motivo: 'FK inválida', version: r.version }, 404);
const cambio = { clienteId: b.id, observaciones: 'guide10-final', motivo: 'Corregir asociación de prueba', version: r.version };
const editada = await request(`/reservas/${r.id}/datos-cliente`, host, 'PUT', cambio);
assert.equal(editada.cliente.id, b.id); assert(editada.version > r.version);
for (const key of ['fecha', 'inicio', 'fin', 'cantidadPersonas']) assert.equal(editada[key], r[key]);
assert.equal(editada.mesa.id, r.mesa.id); assert.equal(editada.turno.id, r.turno.id);
assert.deepEqual(await request(`/reservas?clienteId=${a.id}`, host), []);
assert.equal((await request(`/reservas?clienteId=${b.id}`, host))[0].id, r.id);
const historial = await request(`/reservas/${r.id}/historial`, host);
const correccion = historial.find(e => e.tipoEvento === 'CORRECCION_CLIENTE');
assert.equal(correccion.clienteAnteriorId, a.id); assert.equal(correccion.clienteNuevoId, b.id);
assert.equal(correccion.observacionesAnteriores, 'Inicial'); assert.equal(correccion.observacionesNuevas, 'guide10-final');
await request(`/reservas/${r.id}/datos-cliente`, host, 'PUT', { ...cambio, observaciones: 'Edición antigua diferente' }, 409);
// Contrato idempotente: repetir exactamente el cambio ya aplicado no duplica auditoría.
await request(`/reservas/${r.id}/datos-cliente`, host, 'PUT', cambio);
assert.deepEqual(await request(`/reservas/${r.id}/historial`, host), historial);
const cancelada = await request(`/reservas/${r.id}/estado`, host, 'PATCH', { estado: 'CANCELADA', motivo: 'Cancelación QA' });
assert.equal(cancelada.estado, 'CANCELADA');
assert.equal((await request(`/reservas/${r.id}`, host)).estado, 'CANCELADA');
assert((await request(`/reservas/${r.id}/historial`, host)).some(e => e.estadoNuevo === 'CANCELADA'));
await request(`/reservas/${r.id}/datos-cliente`, host, 'PUT', { ...cambio, clienteId: a.id, version: cancelada.version }, 422);
await request(`/clientes/${b.id}`, host, 'DELETE', undefined, 204);
assert.equal((await request(`/reservas/${r.id}`, host)).cliente.id, b.id);
await request('/reservas/operativas', host, 'POST', { ...datos, clienteId: b.id }, 422);
// Al cancelar se libera la misma mesa/franja: otra reserva ahora sí cabe.
await request('/reservas/operativas', host, 'POST', datos, 201);
await request('/auth/register', null, 'POST', { nombre: 'Cliente QA', email: 'cliente-g10@ejemplo.test', password }, 201);
const client = await login('cliente-g10@ejemplo.test', password);
await request('/reservas', client, 'GET', undefined, 403);
await request('/reservas/operativas', client, 'POST', datos, 403);
console.log(JSON.stringify({ result: 'PASS', phase: 'CRUD adaptado y relación 1:N', requests: count, database: 'temporal', optimisticLockReserva: '409 verificado' }));
