import { useCallback, useState } from 'react'
import QueryState from '../../components/common/QueryState'
import { useApiQuery } from '../../hooks/useApiQuery'
import { operacionService, rangoValido, estadosReserva } from './operacionService'
const cargarOcupacion = (signal: AbortSignal) => operacionService.ocupacion(signal)
function fechaRestaurante() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()) }
export default function ReportesPage() {
  const [desde, setDesde] = useState(fechaRestaurante), [hasta, setHasta] = useState(fechaRestaurante)
  const [rango, setRango] = useState({ desde, hasta }), [validation, setValidation] = useState('')
  const ocupacion = useApiQuery(cargarOcupacion, null)
  const loader = useCallback((signal: AbortSignal) => operacionService.resumen(rango.desde, rango.hasta, signal), [rango])
  const query = useApiQuery(loader, null), r = query.data, o = ocupacion.data
  return <section className="feature-page"><div className="page-heading"><p className="page-heading__eyebrow">Indicadores del servidor</p><h2>Reportes</h2><p className="page-heading__description">Ocupación actual y reservas por rango. No son indicadores en tiempo real: actualizá para obtener una nueva consulta.</p></div>
    <QueryState {...ocupacion} onRetry={ocupacion.reload} label="ocupación actual" />
    {o && <section className="entity-form"><h3>Ocupación actual: {o.porcentaje.toFixed(2)} %</h3><p>{o.mesasOcupadas} mesas ocupadas de {o.mesasActivas} activas.</p><p>Consultado: {new Date(o.consultadoEn).toLocaleString('es-BO')}. Este valor no depende del rango de fechas de abajo.</p>{o.mesasActivas === 0 && <p>No hay mesas activas configuradas.</p>}</section>}
    <form className="ui-toolbar" onSubmit={(e) => { e.preventDefault(); if (!rangoValido(desde, hasta)) return setValidation('Seleccioná un rango ordenado de hasta 366 días inclusive.'); setValidation(''); setRango({ desde, hasta }); ocupacion.reload() }}><label>Desde<input type="date" required value={desde} onChange={(e) => setDesde(e.currentTarget.value)} /></label><label>Hasta<input type="date" required value={hasta} onChange={(e) => setHasta(e.currentTarget.value)} /></label><button className="btn-primary">Consultar reportes</button></form>
    {validation && <p role="alert" className="form-error-summary">{validation}</p>}<QueryState {...query} onRetry={query.reload} label="reservas del rango" />
    {r && <><h3>Resultados: {r.desde} a {r.hasta}</h3><div className="stats-grid">{[['Reservas', r.reservas], ['Atendidas', r.atendidas], ['Ausencias', r.noShow], ['Canceladas', r.canceladas], ['Tasa de no-show', `${r.tasaNoShow.toFixed(2)} %`]].map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
      <p className="table-help">Atendidas = SENTADA + FINALIZADA. Tasa de no-show = ausencias / (ausencias + atendidas) × 100; sin casos, 0 %. La capacidad reservada usa SOLICITADA, CONFIRMADA y SENTADA y la capacidad actual del turno.</p>
      {!r.porFechaTurno.length ? <p className="state-card">No hay reservas en el rango seleccionado.</p> : <div className="table-responsive"><table className="data-table"><thead><tr><th>Fecha</th><th>Turno</th><th>Personas / capacidad actual</th><th>Capacidad reservada</th>{estadosReserva.map((s) => <th key={s}>{s.replaceAll('_', ' ')}</th>)}</tr></thead><tbody>{r.porFechaTurno.map((fila) => <tr key={`${fila.fecha}-${fila.turnoId}`}><th scope="row">{fila.fecha}</th><td>{fila.turnoNombre}</td><td>{fila.personasReservadasActivas} / {fila.capacidadActualTurno}</td><td>{fila.porcentajeCapacidadReservada.toFixed(2)} %</td>{estadosReserva.map((s) => <td key={s}>{fila.reservasPorEstado[s]}</td>)}</tr>)}</tbody></table></div>}</>}
  </section>
}
