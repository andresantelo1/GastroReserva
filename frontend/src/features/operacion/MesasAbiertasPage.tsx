import { useState } from 'react'
import QueryState from '../../components/common/QueryState'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useSubmission } from '../../hooks/useSubmission'
import { useSuccessMessage } from '../../hooks/useSuccessMessage'
import { reservaService } from '../reservas/services/reservaService'
import { operacionService } from './operacionService'
const cargar = async (signal: AbortSignal) => {
  const [aperturas, mesas] = await Promise.all([operacionService.aperturas(signal), reservaService.mesas(signal)])
  return { aperturas, mesas }
}
export default function MesasAbiertasPage() {
  const query = useApiQuery(cargar, { aperturas: [], mesas: [] })
  const [mesaId, setMesa] = useState(''), [personas, setPersonas] = useState('2'), [fin, setFin] = useState('')
  const [cerrarId, setCerrarId] = useState<number | null>(null)
  const { busy, error, setError, run } = useSubmission(), { message, showSuccess } = useSuccessMessage()
  const disponibles = query.data.mesas.filter((m) => m.activa && m.zona.activa && m.estado === 'DISPONIBLE')
  const saved = () => { query.reload(); setCerrarId(null); showSuccess('Operación guardada. El estado del salón fue actualizado.') }
  return <section className="feature-page"><div className="page-heading"><p className="page-heading__eyebrow">Recepción sin reserva</p><h2>Mesas abiertas</h2><p className="page-heading__description">Registrá visitas presenciales. El horario se interpreta en la zona del restaurante (America/La_Paz); Spring impide conflictos con reservas.</p></div>
    <QueryState {...query} onRetry={query.reload} label="mesas abiertas y salón" />
    {message && <p className="form-success" role="status">{message}</p>}{error && <p role="alert" className="form-error-summary">{error}</p>}
    {!query.loading && !query.error && <><form className="entity-form" aria-label="Abrir mesa sin reserva" onSubmit={(e) => {
      e.preventDefault(); if (busy) return
      const mesa = disponibles.find((m) => m.id === Number(mesaId)), cantidad = Number(personas)
      if (!mesa || !Number.isSafeInteger(cantidad) || cantidad < 1 || cantidad > mesa.capacidad || !fin) return setError('Revisá la mesa, su capacidad y el fin previsto.')
      showSuccess(''); void run((signal) => operacionService.abrir({ mesaId: mesa.id, cantidadPersonas: cantidad, finPrevisto: fin.length === 16 ? `${fin}:00` : fin }, signal), () => { setMesa(''); setFin(''); saved() })
    }}><h3>Nueva atención presencial</h3><fieldset className="form-fields" disabled={busy || cerrarId !== null}><legend className="sr-only">Datos de apertura</legend><div className="form-grid">
      <label>Mesa disponible<select value={mesaId} required onChange={(e) => setMesa(e.currentTarget.value)}><option value="">Seleccioná una mesa</option>{disponibles.map((m) => <option key={m.id} value={m.id}>Mesa {m.numero} · {m.capacidad} personas</option>)}</select></label>
      <label>Personas<input type="number" min="1" step="1" required value={personas} onChange={(e) => setPersonas(e.currentTarget.value)} /></label>
      <label>Fin previsto (hora del restaurante)<input type="datetime-local" value={fin} required onChange={(e) => setFin(e.currentTarget.value)} /></label>
    </div><button className="btn-primary" disabled={busy || !disponibles.length}>{busy ? 'Procesando…' : 'Abrir mesa'}</button></fieldset></form>
    {cerrarId !== null && <section className="entity-form" aria-label="Confirmar cierre de mesa"><h3>¿Finalizar atención #{cerrarId}?</h3><p>La mesa se liberará. No se permite finalizar si tiene un pedido pendiente.</p><div className="form-actions"><button className="btn-secondary" disabled={busy} onClick={() => { setCerrarId(null); setError('') }}>Volver</button><button className="btn-primary" disabled={busy} onClick={() => { showSuccess(''); void run((signal) => operacionService.cerrar(cerrarId, signal), saved) }}>Confirmar finalización</button></div></section>}
    <button className="btn-secondary" disabled={busy || cerrarId !== null} onClick={query.reload}>Actualizar mesas abiertas</button>
    {query.data.aperturas.length === 0 ? <p className="state-card">No hay atenciones presenciales registradas.</p> : <div className="table-responsive"><table className="data-table"><thead><tr><th>Atención</th><th>Mesa</th><th>Personas</th><th>Inicio / fin previsto</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{query.data.aperturas.map((a) => <tr key={a.id}><th scope="row">#{a.id}</th><td>{a.numeroMesa}</td><td>{a.cantidadPersonas}</td><td>{a.inicio.replace('T', ' ')} / {a.finPrevisto.replace('T', ' ')}</td><td>{a.abierta ? 'Abierta' : 'Finalizada'}</td><td>{a.abierta && <button className="btn-secondary" disabled={busy || cerrarId !== null} onClick={() => { setError(''); setCerrarId(a.id) }}>Finalizar #{a.id}</button>}</td></tr>)}</tbody></table></div>}</>}
  </section>
}
