import { apiFetch } from '../../api/apiClient'
import { booleano, lista, nullableTexto, numero, objeto, texto, contratoInvalido } from '../../api/contracts'
import { leerReserva } from '../reservas/services/reservaService'
import { decimal } from '../administracion/catalogos'
import type { EstadoReserva } from '../reservas/models/Reserva'

const entero = (v: unknown) => { const n = decimal(v); if (!Number.isSafeInteger(n)) throw contratoInvalido(); return n }
export const estadosReserva: EstadoReserva[] = ['SOLICITADA', 'CONFIRMADA', 'SENTADA', 'FINALIZADA', 'CANCELADA', 'NO_SHOW']
export type AccionRecepcion = 'CONFIRMADA' | 'NO_SHOW' | 'FINALIZADA' | 'CHECK_IN' | 'REASIGNAR'
export function accionesRecepcion(estado: EstadoReserva): AccionRecepcion[] {
  if (estado === 'SOLICITADA') return ['CONFIRMADA']
  if (estado === 'CONFIRMADA') return ['CHECK_IN', 'REASIGNAR', 'NO_SHOW']
  return estado === 'SENTADA' ? ['REASIGNAR', 'FINALIZADA'] : []
}
export const etiquetasAccion: Record<AccionRecepcion, string> = { CONFIRMADA: 'Confirmar reserva', CHECK_IN: 'Registrar llegada (check-in)', REASIGNAR: 'Reasignar mesa', NO_SHOW: 'Marcar ausencia (no-show)', FINALIZADA: 'Finalizar visita' }
function leerReservaRecepcion(value: unknown) {
  const v = objeto(value)
  return { ...leerReserva(v), mesaId: numero(objeto(v.mesa).id) }
}
function leerApertura(value: unknown) {
  const v = objeto(value)
  return { id: numero(v.id), mesaId: numero(v.mesaId), numeroMesa: numero(v.numeroMesa), cantidadPersonas: numero(v.cantidadPersonas), inicio: texto(v.inicio), finPrevisto: texto(v.finPrevisto), abierta: booleano(v.abierta) }
}
export function leerPedido(value: unknown) {
  const v = objeto(value), estado = texto(v.estado)
  if (!['ABIERTO', 'EN_PREPARACION', 'SERVIDO', 'CERRADO', 'CANCELADO'].includes(estado)) throw contratoInvalido()
  return { id: numero(v.id), numeroMesa: numero(v.numeroMesa), reservaId: v.reservaId === null ? null : numero(v.reservaId), mesaAbiertaId: v.mesaAbiertaId === null ? null : numero(v.mesaAbiertaId), responsableId: numero(v.responsableId), responsableNombre: texto(v.responsableNombre), estado, totalOperativo: decimal(v.totalOperativo),
    items: lista(v.items, (value) => { const i = objeto(value); return { id: numero(i.id), nombreProducto: texto(i.nombreProducto), cantidad: numero(i.cantidad), precioUnitarioHistorico: decimal(i.precioUnitarioHistorico), subtotal: decimal(i.subtotal) } }) }
}
export function leerResumen(value: unknown) {
  const v = objeto(value)
  return { desde: texto(v.desde), hasta: texto(v.hasta), reservas: entero(v.reservas), atendidas: entero(v.atendidas), noShow: entero(v.noShow), canceladas: entero(v.canceladas), tasaNoShow: decimal(v.tasaNoShow),
    porFechaTurno: lista(v.porFechaTurno, (value) => { const f = objeto(value), estados = objeto(f.reservasPorEstado); return { fecha: texto(f.fecha), turnoId: numero(f.turnoId), turnoNombre: texto(f.turnoNombre), capacidadActualTurno: numero(f.capacidadActualTurno), personasReservadasActivas: entero(f.personasReservadasActivas), porcentajeCapacidadReservada: decimal(f.porcentajeCapacidadReservada), reservasPorEstado: Object.fromEntries(estadosReserva.map((e) => [e, entero(estados[e])])) } }) }
}
export function rangoValido(desde: string, hasta: string) {
  const fechas = [desde, hasta].map((d) => new Date(`${d}T00:00:00Z`))
  return fechas.every((d, i) => Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === [desde, hasta][i]) && desde <= hasta && (fechas[1].getTime() - fechas[0].getTime()) / 86400000 <= 365
}
export function createOperacionService(request = apiFetch) {
  return {
    async detalleReserva(id: number, signal?: AbortSignal) { return leerReservaRecepcion(await request<unknown>(`/reservas/${numero(id)}`, { signal })) },
    async accion(id: number, accion: AccionRecepcion, motivo: string, mesaId?: number, signal?: AbortSignal) {
      const mesa = accion === 'CHECK_IN' || accion === 'REASIGNAR'
      const endpoint = accion === 'CHECK_IN' ? 'check-in' : accion === 'REASIGNAR' ? 'mesa' : 'estado'
      return leerReservaRecepcion(await request<unknown>(`/reservas/${numero(id)}/${endpoint}`, { method: 'PATCH', body: JSON.stringify(mesa ? { mesaId: numero(mesaId), motivo: motivo.trim() } : { estado: accion, motivo: motivo.trim() }), signal }))
    },
    async aperturas(signal?: AbortSignal) { return lista(await request<unknown>('/mesas-abiertas', { signal }), leerApertura) },
    async abrir(body: { mesaId: number; cantidadPersonas: number; finPrevisto: string }, signal?: AbortSignal) { return leerApertura(await request<unknown>('/mesas-abiertas', { method: 'POST', body: JSON.stringify(body), signal })) },
    async cerrar(id: number, signal?: AbortSignal) { return leerApertura(await request<unknown>(`/mesas-abiertas/${numero(id)}/finalizar`, { method: 'PATCH', signal })) },
    async pedidos(signal?: AbortSignal) { return lista(await request<unknown>('/pedidos', { signal }), leerPedido) },
    async pedido(id: number, signal?: AbortSignal) { return leerPedido(await request<unknown>(`/pedidos/${numero(id)}`, { signal })) },
    async historialPedido(id: number, signal?: AbortSignal) { return lista(await request<unknown>(`/pedidos/${numero(id)}/historial`, { signal }), (value) => { const v = objeto(value); return { id: numero(v.id), estadoAnterior: nullableTexto(v.estadoAnterior), estadoNuevo: texto(v.estadoNuevo), detalle: texto(v.detalle), cambiadoPorNombre: texto(v.cambiadoPorNombre), creadoEn: texto(v.creadoEn) } }) },
    async asignar(id: number, usuarioId: number, signal?: AbortSignal) { return leerPedido(await request<unknown>(`/pedidos/${numero(id)}/responsable`, { method: 'PATCH', body: JSON.stringify({ usuarioId: numero(usuarioId) }), signal })) },
    async ocupacion(signal?: AbortSignal) { const v = objeto(await request<unknown>('/reportes/ocupacion-actual', { signal })); return { mesasActivas: entero(v.mesasActivas), mesasOcupadas: entero(v.mesasOcupadas), porcentaje: decimal(v.porcentaje), consultadoEn: texto(v.consultadoEn) } },
    async resumen(desde: string, hasta: string, signal?: AbortSignal) { if (!rangoValido(desde, hasta)) throw new Error('Usá un rango válido de hasta 366 días inclusive.'); return leerResumen(await request<unknown>(`/reportes/reservas?${new URLSearchParams({ desde, hasta })}`, { signal })) },
    async opiniones(filtros: { desde?: string; hasta?: string; puntuacion?: string }, signal?: AbortSignal) { return lista(await request<unknown>(`/feedback?${new URLSearchParams(Object.entries(filtros).filter((entry): entry is [string, string] => Boolean(entry[1])))}`, { signal }), (value) => { const v = objeto(value); return { id: numero(v.id), reservaId: numero(v.reservaId), autorNombre: texto(v.autorNombre), puntuacion: numero(v.puntuacion), comentario: texto(v.comentario), creadoEn: texto(v.creadoEn) } }) },
  }
}
export const operacionService = createOperacionService()
export type ReservaRecepcion = Awaited<ReturnType<typeof operacionService.detalleReserva>>
