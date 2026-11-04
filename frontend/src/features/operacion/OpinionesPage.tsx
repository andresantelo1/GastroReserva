import { useCallback, useState } from 'react'
import QueryState from '../../components/common/QueryState'
import { useApiQuery } from '../../hooks/useApiQuery'
import { operacionService, rangoValido } from './operacionService'
export default function OpinionesPage() {
  const [desde, setDesde] = useState(''), [hasta, setHasta] = useState(''), [puntuacion, setPuntuacion] = useState(''), [error, setError] = useState('')
  const [filtros, setFiltros] = useState({ desde: '', hasta: '', puntuacion: '' })
  const loader = useCallback((signal: AbortSignal) => operacionService.opiniones(filtros, signal), [filtros])
  const query = useApiQuery(loader, [])
  return <section className="feature-page"><div className="page-heading"><p className="page-heading__eyebrow">Experiencia del restaurante</p><h2>Opiniones</h2><p className="page-heading__description">Comentarios posteriores a visitas finalizadas. Sólo consulta administrativa; la creación corresponde al cliente en la app. Sin clasificación por IA.</p></div>
    <form className="ui-toolbar" onSubmit={(e) => { e.preventDefault(); if ((desde || hasta) && !rangoValido(desde, hasta)) return setError('Indicá ambas fechas, en orden y con hasta 366 días.'); setError(''); setFiltros({ desde, hasta, puntuacion }) }}>
      <label>Desde (comentario)<input type="date" value={desde} onChange={(e) => setDesde(e.currentTarget.value)} /></label><label>Hasta (comentario)<input type="date" value={hasta} onChange={(e) => setHasta(e.currentTarget.value)} /></label><label>Puntuación<select value={puntuacion} onChange={(e) => setPuntuacion(e.currentTarget.value)}><option value="">Todas</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} de 5</option>)}</select></label><button className="btn-primary">Consultar opiniones</button>
    </form>{error && <p role="alert" className="form-error-summary">{error}</p>}<QueryState {...query} onRetry={query.reload} label="opiniones" />
    {!query.loading && !query.error && (query.data.length === 0 ? <p className="state-card">No hay opiniones para estos filtros.</p> : <div className="admin-opiniones">{query.data.map((f) => <article className="entity-form" key={f.id}><h3>{f.puntuacion} / 5 · {f.autorNombre}</h3><p>Reserva #{f.reservaId} · {new Date(f.creadoEn).toLocaleString('es-BO')}</p><p className="admin-comentario">{f.comentario}</p></article>)}</div>)}
  </section>
}
