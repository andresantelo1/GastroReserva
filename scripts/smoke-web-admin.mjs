// Sólo para una API local con base desechable. No iniciar contra la base del restaurante.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const base = process.env.SMOKE_API_URL
const url = base && new URL(base)
assert(url && ['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol === 'http:' && url.port === '18086' && url.pathname === '/api', 'Usar API temporal http://127.0.0.1:18086/api')
assert.equal(process.env.SMOKE_DISPOSABLE, 'YES', 'Confirmar SMOKE_DISPOSABLE=YES para la base temporal')
assert(process.env.SMOKE_ADMIN_EMAIL && process.env.SMOKE_ADMIN_PASSWORD, 'Configurar credenciales temporales por entorno')
const suffix = randomUUID().slice(0, 8), password = randomUUID() + 'aA1!'
let checks = 0
async function request(path, token, method = 'GET', body, expected = 200) {
  const response = await fetch(base + path, {
    method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000),
  })
  const data = response.status === 204 ? null : await response.json()
  assert.equal(response.status, expected, `${method} ${path}: ${data?.message ?? 'estado inesperado'}`)
  checks++; return data
}
const login = async (email, pass) => (await request('/auth/login', null, 'POST', { email, password: pass })).accessToken
const admin = await login(process.env.SMOKE_ADMIN_EMAIL, process.env.SMOKE_ADMIN_PASSWORD)
const hostEmail = `host-${suffix}@demo.test`, clientEmail = `cliente-${suffix}@demo.test`
await request('/usuarios', admin, 'POST', { nombre: 'Recepción QA', email: hostEmail, password, rol: 'HOST' }, 201)
const mesero = await request('/usuarios', admin, 'POST', { nombre: 'Mesero QA', email: `mesero-${suffix}@demo.test`, password, rol: 'MESERO' }, 201)
const host = await login(hostEmail, password)
await request('/auth/register', null, 'POST', { nombre: 'Cliente QA', email: clientEmail, password }, 201)
const client = await login(clientEmail, password)
const profile = await request('/clientes/me', client)
await request('/usuarios', host, 'GET', undefined, 403)
await request('/reportes/ocupacion-actual', client, 'GET', undefined, 403)
await request('/zonas', null, 'GET', undefined, 401)
const zona = await request('/zonas', admin, 'POST', { nombre: `Terraza QA ${suffix}`, descripcion: 'Base temporal' }, 201)
await request('/zonas', admin, 'POST', { nombre: zona.nombre }, 409)
await request('/zonas', host, 'POST', { nombre: 'No permitido' }, 403)
const mesas = []
const numeroBase = Math.floor(Math.random() * 1000000) + 100
for (let n = 0; n < 3; n++) mesas.push(await request('/mesas', admin, 'POST', { numero: numeroBase + n, capacidad: 4, zonaId: zona.id }, 201))
const turno = await request('/turnos', admin, 'POST', { nombre: `Almuerzo QA ${suffix}`, horaInicio: '12:00:00', horaFin: '15:30:00', capacidadMaxima: 40 }, 201)
const producto = await request('/productos-menu', admin, 'POST', { nombre: `Sopa QA ${suffix}`, descripcion: 'Producto temporal', precio: '10.25' }, 201)
const fecha = '2030-12-20'
const availability = await request(`/disponibilidad?fecha=${fecha}&turnoId=${turno.id}&cantidadPersonas=4`, client)
assert(availability.mesas.some((m) => m.id === mesas[0].id))
const reserva = await request('/reservas', client, 'POST', { fecha, turnoId: turno.id, mesaId: mesas[0].id, cantidadPersonas: 4 }, 201)
await request('/reservas', client, 'POST', { fecha, turnoId: turno.id, mesaId: mesas[0].id, cantidadPersonas: 4 }, 422)
await request(`/reservas/${reserva.id}/estado`, host, 'PATCH', { estado: 'CONFIRMADA', motivo: 'QA confirmación' })
await request(`/reservas/${reserva.id}/check-in`, host, 'PATCH', { mesaId: mesas[0].id, motivo: 'QA llegada' })
await request(`/reservas/${reserva.id}/mesa`, host, 'PATCH', { mesaId: mesas[1].id, motivo: 'QA cambio de mesa' })
const history = await request(`/reservas/${reserva.id}/historial`, admin)
assert(history.some((h) => h.mesaAnterior?.id === mesas[0].id && h.mesaNueva?.id === mesas[1].id))
const pedido = await request('/pedidos', admin, 'POST', { reservaId: reserva.id }, 201)
await request(`/pedidos/${pedido.id}/items`, host, 'POST', { productoId: producto.id, cantidad: 2 }, 403)
await request(`/pedidos/${pedido.id}/items`, admin, 'POST', { productoId: producto.id, cantidad: 2 })
await request(`/productos-menu/${producto.id}`, admin, 'PUT', { nombre: producto.nombre, descripcion: producto.descripcion, precio: '15.00', disponible: true })
const historico = await request(`/pedidos/${pedido.id}`, host)
assert.equal(historico.items[0].precioUnitarioHistorico, 10.25); assert.equal(historico.totalOperativo, 20.5)
await request(`/pedidos/${pedido.id}/responsable`, admin, 'PATCH', { usuarioId: mesero.id })
await request(`/reservas/${reserva.id}/estado`, host, 'PATCH', { estado: 'FINALIZADA', motivo: 'QA cierre prematuro' }, 422)
for (const estado of ['EN_PREPARACION', 'SERVIDO', 'CERRADO']) await request(`/pedidos/${pedido.id}/estado`, admin, 'PATCH', { estado, motivo: 'QA' })
await request(`/reservas/${reserva.id}/estado`, host, 'PATCH', { estado: 'FINALIZADA', motivo: 'QA cierre' })
await request('/feedback', client, 'POST', { reservaId: reserva.id, puntuacion: 5, comentario: 'Atención de prueba en base temporal.' }, 201)
assert((await request('/feedback?puntuacion=5', admin)).some((f) => f.reservaId === reserva.id))
const report = await request(`/reportes/reservas?desde=${fecha}&hasta=${fecha}`, host)
assert(report.atendidas >= 1); assert.equal(typeof report.tasaNoShow, 'number')
await request('/reportes/reservas?desde=2030-12-20&hasta=2030-01-01', host, 'GET', undefined, 422)
const zero = await request('/reportes/reservas?desde=2020-01-01&hasta=2020-01-01', admin)
assert.equal(zero.reservas, 0); assert.equal(zero.tasaNoShow, 0)
const finPrevisto = new Date(Date.now() + 2 * 3600000 - 4 * 3600000).toISOString().slice(0, 19)
const abierta = await request('/mesas-abiertas', host, 'POST', { mesaId: mesas[2].id, cantidadPersonas: 2, finPrevisto }, 201)
const pedidoApertura = await request('/pedidos', admin, 'POST', { mesaAbiertaId: abierta.id }, 201)
await request(`/mesas-abiertas/${abierta.id}/finalizar`, host, 'PATCH', undefined, 422)
await request(`/pedidos/${pedidoApertura.id}/estado`, admin, 'PATCH', { estado: 'CANCELADO', motivo: 'Prueba sin consumo' })
assert.equal((await request(`/mesas-abiertas/${abierta.id}/finalizar`, host, 'PATCH')).abierta, false)
const browserReservation = await request('/reservas/operativas', host, 'POST', { clienteId: profile.id, fecha: '2030-12-21', turnoId: turno.id, mesaId: mesas[0].id, cantidadPersonas: 2, observaciones: 'Recorrido visual' }, 201)
console.log(JSON.stringify({ result: 'PASS', requests: checks, browserReservation: browserReservation.id, zona: zona.id, mesas: mesas.map((m) => ({ id: m.id, numero: m.numero })), turno: turno.id, pedido: pedido.id }, null, 2))
