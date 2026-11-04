import { useCallback, useState } from 'react'
import QueryState from '../../components/common/QueryState'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useSubmission } from '../../hooks/useSubmission'
import { reservaService } from '../reservas/services/reservaService'
import { operacionService, accionesRecepcion, etiquetasAccion, type AccionRecepcion, type ReservaRecepcion } from './operacionService'
import type { Mesa } from '../mesas/types/Mesa'
import { useSuccessMessage } from '../../hooks/useSuccessMessage'
import ReservaDetail from '../reservas/components/ReservaDetail'

const cargar = async (signal: AbortSignal) => {
  const [reservas, mesas] = await Promise.all([reservaService.listar(signal), reservaService.mesas(signal)])
  return { reservas, mesas }
}
export function AccionReserva({ reserva, mesas, onSaved, onCancel, onBusyChange }: { reserva: ReservaRecepcion; mesas: Mesa[]; onSaved: () => void; onCancel: () => void; onBusyChange?: (busy: boolean) => void }) {
  const opciones = accionesRecepcion(reserva.estado)
  const [accion, setAccion] = useState<AccionRecepcion | ''>(opciones[0] ?? '')
  const [mesa, setMesa] = useState(String(reserva.mesaId)), [motivo, setMotivo] = useState('')
  const { busy, error, setError, run } = useSubmission(onBusyChange)
  const necesitaMesa = accion === 'CHECK_IN' || accion === 'REASIGNAR'
  const candidatas = mesas.filter((m) => m.activa && m.zona.activa && m.capacidad >= reserva.cantidadPersonas && (m.estado === 'DISPONIBLE' || m.id === reserva.mesaId))
  return <form className="entity-form" aria-label="Acción de recepción" onSubmit={(e) => {
    e.preventDefault(); if (busy) return
    if (!accion || !opciones.includes(accion)) return setError('El estado actual no admite esta acción.')
    if (!motivo.trim()) return setError('Ingresá un motivo para conservar la trazabilidad.')
    if (necesitaMesa && !candidatas.some((m) => String(m.id) === mesa)) return setError('Seleccioná una mesa activa con capacidad suficiente.')
    if (accion === 'REASIGNAR' && Number(mesa) === reserva.mesaId) return setError('Seleccioná una mesa diferente a la actual.')
    void run((signal) => operacionService.accion(reserva.id, accion, motivo, necesitaMesa ? Number(mesa) : undefined, signal), onSaved)
  }}>
    <h3>Recepción de reserva #{reserva.id}</h3><p>{reserva.clienteNombre} · {reserva.estado} · Mesa {reserva.mesaNumero} · {reserva.cantidadPersonas} personas</p>
    <fieldset className="form-fields" disabled={busy}><legend className="sr-only">Acción de recepción</legend><div className="form-grid">
      <label>Acción<select value={accion} onChange={(e) => { const next = e.currentTarget.value; if (opciones.includes(next as AccionRecepcion)) { setAccion(next as AccionRecepcion); setError('') } }}>{opciones.length === 0 && <option value="">Estado final: sin cambios permitidos</option>}{opciones.map((a) => <option value={a} key={a}>{etiquetasAccion[a]}</option>)}</select></label>
      {necesitaMesa && <label>Mesa de destino<select value={mesa} onChange={(e) => setMesa(e.currentTarget.value)}><option value="">Seleccioná una mesa</option>{candidatas.map((m) => <option value={m.id} key={m.id}>Mesa {m.numero} · {m.zona.nombre} · {m.capacidad} personas</option>)}</select></label>}
      <label>Motivo<textarea value={motivo} onChange={(e) => setMotivo(e.currentTarget.value)} maxLength={500} required /></label>
    </div></fieldset>
    <p>Spring Boot comprueba nuevamente estado, capacidad y solapamientos. Finalizar requiere no tener pedidos pendientes. La acción se registra en el historial.</p>
    {error && <p role="alert" className="form-error-summary">{error}</p>}
    <div className="form-actions"><button type="button" disabled={busy} className="btn-secondary" onClick={onCancel}>Cerrar</button><button disabled={busy || !accion} className="btn-primary">{busy ? 'Procesando…' : accion ? etiquetasAccion[accion] : 'Sin acciones'}</button></div>
  </form>
}
export default function RecepcionPage() {
  const query = useApiQuery(cargar, { reservas: [], mesas: [] })
  const [id, setId] = useState<number | null>(null), [fecha, setFecha] = useState('')
  const [busy, setBusy] = useState(false)
  const { message, showSuccess } = useSuccessMessage()
  const loader = useCallback(async (signal: AbortSignal) => {
    const [reserva, eventos] = await Promise.all([operacionService.detalleReserva(id!, signal), reservaService.historial(id!, signal)])
    return { reserva, eventos }
  }, [id])
  const detalle = useApiQuery(id === null ? null : loader, null)
  const filtered = query.data.reservas.filter((r) => !fecha || r.fecha === fecha)
  const saved = () => { setId(null); query.reload(); showSuccess('Acción registrada. Consultá el detalle para ver la trazabilidad actualizada.') }
  return <section className="feature-page"><div className="page-heading"><p className="page-heading__eyebrow">Operación del salón</p><h2>Recepción</h2><p className="page-heading__description">Confirmación, llegada, reasignación, ausencias y cierre de visitas. Para crear o cancelar una reserva, usá la agenda de Reservas.</p></div>
    <QueryState {...query} onRetry={query.reload} label="agenda y mesas" />
    {message && <p role="status" className="form-success">{message}</p>}
    <div className="ui-toolbar"><label>Fecha de las reservas<input type="date" value={fecha} onChange={(e) => setFecha(e.currentTarget.value)} /></label><button className="btn-secondary" disabled={id !== null || query.loading} onClick={query.reload}>Actualizar recepción</button></div>
    {id !== null && <><QueryState {...detalle} onRetry={detalle.reload} label="reserva e historial" />{(detalle.error || detalle.loading) && <button onClick={() => setId(null)} className="btn-secondary">Cerrar consulta</button>}</>}
    {detalle.data && !detalle.loading && !detalle.error && <><AccionReserva key={`${id}-${detalle.data.reserva.estado}`} reserva={detalle.data.reserva} mesas={query.data.mesas} onSaved={saved} onCancel={() => setId(null)} onBusyChange={setBusy} /><ReservaDetail {...detalle.data} disabled={busy} onClose={() => { if (!busy) setId(null) }} /></>}
    {!query.loading && !query.error && (filtered.length === 0 ? <p className="state-card">No hay reservas para esta fecha.</p> : <div className="table-responsive"><table className="data-table"><caption className="sr-only">Agenda de recepción</caption><thead><tr><th>Reserva</th><th>Cliente</th><th>Fecha y hora</th><th>Mesa</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{filtered.map((r) => <tr key={r.id}><th scope="row">#{r.id}</th><td>{r.clienteNombre}</td><td>{r.fecha} · {r.inicio.slice(11, 16)}</td><td>{r.mesaNumero}</td><td>{r.estado}</td><td><button className="btn-secondary" disabled={id !== null} onClick={() => { showSuccess(''); setId(r.id) }}>Atender / historial #{r.id}</button></td></tr>)}</tbody></table></div>)}
  </section>
}
