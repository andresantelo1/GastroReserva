import { jsonBody } from './apiClient';
import { crearPeticionAutenticada } from './authenticatedRequest';
import { reservaDto } from './reservasApi';
import { mesaDisponibleDto, productoDto } from './clienteAppApi';
import { objeto, texto, entero, numero, booleano, lista, nullable, opcion } from './lectores';
import { estadosPedido, type EstadoPedido } from '../../models/pedido';
export { estadosPedido, type EstadoPedido } from '../../models/pedido';
export function pedidoDto(v: unknown) {
  const p = objeto(v); return { id: entero(p.id), reservaId: nullable(p.reservaId, entero), mesaAbiertaId: nullable(p.mesaAbiertaId, entero), numeroMesa: entero(p.numeroMesa), responsableId: entero(p.responsableId), responsableNombre: texto(p.responsableNombre), estado: opcion(p.estado, estadosPedido), totalOperativo: numero(p.totalOperativo), items: lista(p.items, valor => {
    const i = objeto(valor); return { id: entero(i.id), productoId: entero(i.productoId), nombreProducto: texto(i.nombreProducto), cantidad: entero(i.cantidad), precioUnitarioHistorico: numero(i.precioUnitarioHistorico), subtotal: numero(i.subtotal) };
  }) };
}
export type Pedido = ReturnType<typeof pedidoDto>;
export function aperturaDto(v: unknown) { const a = objeto(v); return { id: entero(a.id), numeroMesa: entero(a.numeroMesa), cantidadPersonas: entero(a.cantidadPersonas), abierta: booleano(a.abierta), finPrevisto: texto(a.finPrevisto) }; }
export function crearMeseroApi(token: string, alVencer?: () => void) {
  const enviar = crearPeticionAutenticada(token, alVencer);
  const cambiar = async (id: number, sufijo: string, method: string, body?: unknown, signal?: AbortSignal) => pedidoDto(await enviar(`/pedidos/${entero(id)}${sufijo}`, { method, signal, ...(body === undefined ? {} : jsonBody(body)) }));
  return {
    async agenda(signal?: AbortSignal) {
      const [r, a, p] = await Promise.all([enviar('/reservas?estado=SENTADA', { signal }), enviar('/mesas-abiertas?abierta=true', { signal }), enviar('/pedidos', { signal })]);
      return { reservas: lista(r, reservaDto), aperturas: lista(a, aperturaDto), pedidos: lista(p, pedidoDto) };
    },
    async pedido(id: number, signal?: AbortSignal) { return pedidoDto(await enviar(`/pedidos/${entero(id)}`, { signal })); },
    async crear(origen: { reservaId: number } | { mesaAbiertaId: number }, signal?: AbortSignal) {
      const body = 'reservaId' in origen ? { reservaId: entero(origen.reservaId) } : { mesaAbiertaId: entero(origen.mesaAbiertaId) };
      return pedidoDto(await enviar('/pedidos', { method: 'POST', signal, ...jsonBody(body) }));
    },
    async carta(signal?: AbortSignal) { return lista(await enviar('/carta', { signal }), productoDto).filter(p => p.disponible); },
    agregar: (id: number, productoId: number, cantidad: number, signal?: AbortSignal) => cambiar(id, '/items', 'POST', { productoId: entero(productoId), cantidad }, signal),
    cantidad: (id: number, itemId: number, cantidad: number, signal?: AbortSignal) => cambiar(id, `/items/${entero(itemId)}`, 'PUT', { cantidad }, signal),
    quitar: (id: number, itemId: number, signal?: AbortSignal) => cambiar(id, `/items/${entero(itemId)}`, 'DELETE', undefined, signal),
    estado: (id: number, estado: EstadoPedido, motivo: string, signal?: AbortSignal) => cambiar(id, '/estado', 'PATCH', { estado, motivo: motivo.trim() }, signal),
    async finalizarReserva(id: number, signal?: AbortSignal) { return reservaDto(await enviar(`/reservas/${entero(id)}/estado`, { method: 'PATCH', signal, ...jsonBody({ estado: 'FINALIZADA', motivo: 'Visita finalizada desde atención móvil' }) })); },
    async finalizarApertura(id: number, signal?: AbortSignal) { return aperturaDto(await enviar(`/mesas-abiertas/${entero(id)}/finalizar`, { method: 'PATCH', signal })); },
    async mesas(signal?: AbortSignal) { return lista(await enviar('/mesas?activa=true&estado=DISPONIBLE', { signal }), mesaDisponibleDto).filter(m => m.zona.activa); },
    async abrir(mesaId: number, cantidadPersonas: number, finPrevisto: string, signal?: AbortSignal) { return aperturaDto(await enviar('/mesas-abiertas', { method: 'POST', signal, ...jsonBody({ mesaId: entero(mesaId), cantidadPersonas, finPrevisto }) })); },
    async historial(id: number, signal?: AbortSignal) { return lista(await enviar(`/pedidos/${entero(id)}/historial`, { signal }), v => { const h = objeto(v); return { id: entero(h.id), detalle: texto(h.detalle), creadoEn: texto(h.creadoEn), cambiadoPorNombre: texto(h.cambiadoPorNombre) }; }); },
  };
}
