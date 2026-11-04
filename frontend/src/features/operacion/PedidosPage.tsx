import { useCallback, useState } from 'react'
import QueryState from '../../components/common/QueryState'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useSession } from '../../hooks/useSession'
import { useSubmission } from '../../hooks/useSubmission'
import { operacionService } from './operacionService'
import { catalogoService } from '../administracion/catalogos'

const listar = (signal: AbortSignal) => operacionService.pedidos(signal)
const meseros = async (signal: AbortSignal) => (await catalogoService.listar('usuarios', signal)).filter((u) => u.activo && u.valores.rol === 'MESERO')
export default function PedidosPage() {
  const admin = useSession()?.usuario.rol === 'ADMINISTRADOR'
  const query = useApiQuery(listar, []), usuarios = useApiQuery(admin ? meseros : null, [])
  const [id, setId] = useState<number | null>(null), [estado, setEstado] = useState(''), [mesero, setMesero] = useState(''), [message, setMessage] = useState('')
  const { busy, error, setError, run } = useSubmission()
  const loader = useCallback(async (signal: AbortSignal) => {
    const [pedido, historial] = await Promise.all([operacionService.pedido(id!, signal), operacionService.historialPedido(id!, signal)])
    return { pedido, historial }
  }, [id])
  const detail = useApiQuery(id === null ? null : loader, null)
  const pedidos = query.data.filter((p) => !estado || p.estado === estado), p = detail.data?.pedido
  return <section className="feature-page"><div className="page-heading"><p className="page-heading__eyebrow">Supervisión del restaurante</p><h2>Pedidos</h2><p className="page-heading__description">Consultá consumo, total operativo, responsable e historial. La toma de pedidos y sus estados se implementarán en la app del mesero. No incluye cobros ni facturación.</p></div>
    <QueryState {...query} onRetry={query.reload} label="pedidos" /><QueryState {...detail} onRetry={detail.reload} label="detalle e historial" />
    <div className="ui-toolbar"><label>Estado del pedido<select value={estado} onChange={(e) => setEstado(e.currentTarget.value)}><option value="">Todos</option>{['ABIERTO', 'EN_PREPARACION', 'SERVIDO', 'CERRADO', 'CANCELADO'].map((s) => <option key={s}>{s}</option>)}</select></label><button className="btn-secondary" disabled={busy || query.loading} onClick={() => { query.reload(); detail.reload() }}>Actualizar pedidos</button></div>
    {message && <p role="status" className="form-success">{message}</p>}
    {id !== null && <button className="btn-secondary" disabled={busy} onClick={() => { setId(null); setMessage(''); setError('') }}>Cerrar detalle</button>}
    {p && !detail.error && <section className="entity-form"><h3>Pedido #{p.id} · Mesa {p.numeroMesa}</h3><p>{p.reservaId ? `Reserva #${p.reservaId}` : `Atención presencial #${p.mesaAbiertaId}`} · {p.estado} · Responsable: {p.responsableNombre}</p>
      <div className="table-responsive"><table className="data-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio histórico</th><th>Subtotal</th></tr></thead><tbody>{p.items.map((i) => <tr key={i.id}><th scope="row">{i.nombreProducto}</th><td>{i.cantidad}</td><td>Bs {i.precioUnitarioHistorico.toFixed(2)}</td><td>Bs {i.subtotal.toFixed(2)}</td></tr>)}</tbody></table></div>
      {!p.items.length && <p>El pedido todavía no tiene productos.</p>}<p><strong>Total operativo: Bs {p.totalOperativo.toFixed(2)}</strong>. Importes calculados por el backend.</p>
      {admin && !['CERRADO', 'CANCELADO'].includes(p.estado) && <form onSubmit={(e) => { e.preventDefault(); if (busy) return; if (!usuarios.data.some((u) => u.id === Number(mesero))) return setError('Seleccioná un mesero activo.'); void run((signal) => operacionService.asignar(p.id, Number(mesero), signal), () => { setMesero(''); setMessage('Responsable actualizado y auditado.'); query.reload(); detail.reload() }) }}>
        <QueryState {...usuarios} onRetry={usuarios.reload} label="meseros activos" /><label>Asignar mesero<select disabled={busy || usuarios.loading} value={mesero} onChange={(e) => setMesero(e.currentTarget.value)} required><option value="">Seleccioná un mesero</option>{usuarios.data.map((u) => <option key={u.id} value={u.id}>{u.valores.nombre}</option>)}</select></label><button className="btn-primary" disabled={busy || Boolean(usuarios.error) || usuarios.loading}>Asignar responsable</button>{error && <p role="alert">{error}</p>}
      </form>}
      <h4>Historial del pedido</h4><ol className="reserva-history">{detail.data!.historial.map((h) => <li key={h.id}><strong>{h.estadoAnterior ?? 'Inicio'} → {h.estadoNuevo}</strong><p>{h.detalle} · {h.cambiadoPorNombre} · {new Date(h.creadoEn).toLocaleString('es-BO')}</p></li>)}</ol>
    </section>}
    {!query.loading && !query.error && (pedidos.length === 0 ? <p className="state-card">No hay pedidos en esta vista.</p> : <div className="table-responsive"><table className="data-table"><thead><tr><th>Pedido</th><th>Mesa</th><th>Responsable</th><th>Estado</th><th>Total</th><th>Acción</th></tr></thead><tbody>{pedidos.map((pedido) => <tr key={pedido.id}><th scope="row">#{pedido.id}</th><td>{pedido.numeroMesa}</td><td>{pedido.responsableNombre}</td><td>{pedido.estado}</td><td>Bs {pedido.totalOperativo.toFixed(2)}</td><td><button className="btn-secondary" disabled={busy} onClick={() => { setId(pedido.id); setMesero(''); setMessage(''); setError('') }}>Ver pedido #{pedido.id}</button></td></tr>)}</tbody></table></div>)}
  </section>
}
