// Ejecuta los adaptadores TypeScript REALES de mobile contra PostgreSQL descartable.
// Nunca contra 8080 ni con credenciales del usuario. No imprime contraseñas/JWT.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const base = process.env.SMOKE_API_URL, url = new URL(base);
assert(url.hostname === '127.0.0.1' && url.protocol === 'http:' && url.pathname === '/api' && Number(url.port) >= 1024 && url.port !== '8080');
assert.equal(process.env.SMOKE_DISPOSABLE, 'YES'); assert.match(process.env.DB_URL ?? '', /\/gastro_mobile_test$/);
process.env.EXPO_PUBLIC_API_URL = base;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts')) {
      const candidate = new URL(specifier + '.ts', context.parentURL);
      if (existsSync(fileURLToPath(candidate))) return { url: candidate.href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith('.ts')) return { format: 'module', source: stripTypeScriptTypes(readFileSync(fileURLToPath(url), 'utf8')), shortCircuit: true };
    return next(url, context);
  },
});
const { iniciarSesionApp, registrarCliente } = await import('../mobile/src/infra/http/authApi.ts');
const { crearClienteAppApi } = await import('../mobile/src/infra/http/clienteAppApi.ts');
const { crearMeseroApi } = await import('../mobile/src/infra/http/meseroApi.ts');
let requests = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (...args) => { requests++; return realFetch(...args); };
async function raw(path, token, method = 'GET', body, status = 200) {
  const response = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, status, `${method} ${path}: estado inesperado`); return response.status === 204 ? null : response.json();
}
const admin = await iniciarSesionApp(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
const password = randomUUID() + 'A1!';
await registrarCliente('Cliente móvil A', 'cliente-app-a@ejemplo.test', password);
await registrarCliente('Cliente móvil B', 'cliente-app-b@ejemplo.test', password);
await assert.rejects(() => registrarCliente('Repetido', 'cliente-app-a@ejemplo.test', password), e => e.status === 409);
const a = await iniciarSesionApp('cliente-app-a@ejemplo.test', password), b = await iniciarSesionApp('cliente-app-b@ejemplo.test', password);
const clienteA = crearClienteAppApi(a.token), clienteB = crearClienteAppApi(b.token);
assert.equal((await clienteA.perfil()).nombre, 'Cliente móvil A');
assert.equal((await clienteA.guardarPerfil('Cliente A actualizado', '1234567')).telefono, '1234567');
await raw('/clientes', a.token, 'GET', undefined, 403);
const zona = await raw('/zonas', admin.token, 'POST', { nombre: 'Terraza prueba app', descripcion: 'Temporal' }, 201);
const mesa = await raw('/mesas', admin.token, 'POST', { numero: 101, capacidad: 4, zonaId: zona.id }, 201);
const mesa2 = await raw('/mesas', admin.token, 'POST', { numero: 102, capacidad: 4, zonaId: zona.id }, 201);
const turno = await raw('/turnos', admin.token, 'POST', { nombre: 'Turno app', horaInicio: '12:00:00', horaFin: '15:00:00', capacidadMaxima: 4 }, 201);
const plato = await raw('/productos-menu', admin.token, 'POST', { nombre: 'Plato app', descripcion: 'Temporal', precio: 25.50 }, 201);
const mozo = await raw('/usuarios', admin.token, 'POST', { nombre: 'Mesero app', email: 'mesero-app@ejemplo.test', rol: 'MESERO', password }, 201);
await raw('/usuarios', admin.token, 'POST', { nombre: 'Mesero ajeno', email: 'mesero-ajeno-app@ejemplo.test', rol: 'MESERO', password }, 201);
const mesero = await iniciarSesionApp('mesero-app@ejemplo.test', password), ajeno = await iniciarSesionApp('mesero-ajeno-app@ejemplo.test', password);
assert.equal(mesero.usuarioId, mozo.id);
const apiMesero = crearMeseroApi(mesero.token), apiAjeno = crearMeseroApi(ajeno.token);
assert.equal((await clienteA.opciones()).turnos.length, 1);
assert.equal((await clienteA.carta())[0].precio, 25.5);
const fecha = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
const consulta = { fecha, turnoId: turno.id, cantidadPersonas: 4, zonaId: zona.id };
assert.equal((await clienteA.disponibilidad(consulta)).mesas.length, 2);
const entrada = { fecha, turnoId: turno.id, mesaId: mesa.id, cantidadPersonas: 4, observaciones: 'Prueba descartable' };
let reserva = await clienteA.reservar(entrada);
assert.equal(reserva.estado, 'SOLICITADA'); assert.equal((await clienteA.reservas()).length, 1); assert.equal((await clienteB.reservas()).length, 0);
assert.equal((await clienteB.disponibilidad(consulta)).mesas.length, 0);
await assert.rejects(() => clienteB.cancelar(reserva.id), e => e.status === 404);
await assert.rejects(() => clienteA.reservar(entrada), e => e.status === 422);
await assert.rejects(() => clienteA.opinar(reserva.id, 5, 'Antes de tiempo'), e => e.status === 422);
assert.equal((await clienteA.cancelar(reserva.id)).estado, 'CANCELADA');
assert.equal((await clienteB.disponibilidad(consulta)).mesas.length, 2);
reserva = await clienteA.reservar(entrada);
await raw(`/reservas/${reserva.id}/estado`, admin.token, 'PATCH', { estado: 'CONFIRMADA', motivo: 'Prueba' });
await raw(`/reservas/${reserva.id}/check-in`, admin.token, 'PATCH', { mesaId: mesa.id, motivo: 'Prueba' });
assert.equal((await apiMesero.agenda()).reservas[0].id, reserva.id);
let pedido = await apiMesero.crear({ reservaId: reserva.id });
await assert.rejects(() => apiMesero.estado(pedido.id, 'EN_PREPARACION', ''), e => e.status === 422);
pedido = await apiMesero.agregar(pedido.id, plato.id, 2); assert.equal(pedido.totalOperativo, 51);
await assert.rejects(() => apiAjeno.cantidad(pedido.id, pedido.items[0].id, 3), e => e.status === 403);
await raw(`/productos-menu/${plato.id}`, admin.token, 'PUT', { nombre: 'Plato app', descripcion: 'Temporal', precio: 40, disponible: true });
assert.equal((await apiMesero.pedido(pedido.id)).items[0].precioUnitarioHistorico, 25.5);
pedido = await apiMesero.cantidad(pedido.id, pedido.items[0].id, 3); assert.equal(pedido.totalOperativo, 76.5);
pedido = await apiMesero.agregar(pedido.id, plato.id, 1); assert.equal(pedido.totalOperativo, 116.5);
pedido = await apiMesero.quitar(pedido.id, pedido.items.at(-1).id); assert.equal(pedido.totalOperativo, 76.5);
await assert.rejects(() => apiMesero.finalizarReserva(reserva.id), e => e.status === 422);
pedido = await apiMesero.estado(pedido.id, 'EN_PREPARACION', 'Preparar');
await assert.rejects(() => apiMesero.agregar(pedido.id, plato.id, 1), e => e.status === 422);
await apiMesero.estado(pedido.id, 'SERVIDO', 'Servido'); await apiMesero.estado(pedido.id, 'CERRADO', 'Cerrado');
assert.equal((await apiMesero.finalizarReserva(reserva.id)).estado, 'FINALIZADA');
await clienteA.opinar(reserva.id, 5, 'Visita de prueba completa');
await assert.rejects(() => clienteA.opinar(reserva.id, 4, 'Duplicada'), e => e.status === 409);
assert.equal((await clienteA.opiniones()).length, 1); assert.equal((await clienteB.opiniones()).length, 0);
const avisos = await clienteA.avisos(); assert(avisos.eventos.length >= 4); assert(avisos.eventos.some(e => e.estado === 'FINALIZADA'));
assert.equal((await clienteA.avisos(avisos.ultimoId)).eventos.length, 0); assert.equal((await clienteB.avisos()).eventos.length, 0);
assert((await apiMesero.historial(pedido.id)).length >= 7);
assert((await apiMesero.mesas()).some(m => m.id === mesa2.id));
// Horario futuro del restaurante para atención presencial (no UTC implícito).
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(Date.now() + 3600000)).map(p => [p.type, p.value]));
const fin = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
const abierta = await apiMesero.abrir(mesa2.id, 2, fin);
const p2 = await apiMesero.crear({ mesaAbiertaId: abierta.id });
await assert.rejects(() => apiMesero.estado(p2.id, 'CANCELADO', ''), e => e.status === 422);
await apiMesero.estado(p2.id, 'CANCELADO', 'Cliente cambió de idea');
assert.equal((await apiMesero.finalizarApertura(abierta.id)).abierta, false);
await raw('/pedidos', a.token, 'GET', undefined, 403);
console.log(JSON.stringify({ result: 'PASS', requests, adapter: 'mobile/src/infra/http TypeScript real', database: 'PostgreSQL temporal', scope: 'registro, login, perfil, disponibilidad, reserva propia/cancelación, carta, atención/pedidos/precios históricos, cierre, opiniones, avisos y acceso ajeno', credentialsLogged: false }));
