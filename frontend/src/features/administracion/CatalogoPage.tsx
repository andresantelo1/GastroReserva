import { useCallback, useState } from 'react'
import QueryState from '../../components/common/QueryState'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useSession } from '../../hooks/useSession'
import { setSession } from '../auth/session'
import { useSuccessMessage } from '../../hooks/useSuccessMessage'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import EditorCampos from './EditorCampos'
import { camposCatalogo, catalogoService, configuraciones, prepararCatalogo, type Catalogo, type Fila } from './catalogos'

export default function CatalogoPage({ tipo }: { tipo: Catalogo }) {
  const session = useSession()
  const config = configuraciones[tipo], admin = session?.usuario.rol === 'ADMINISTRADOR'
  const [search, setSearch] = useState(''), [estado, setEstado] = useState('todos')
  const [seleccion, setSeleccion] = useState<{ id: number | null; password?: boolean } | null>(null)
  const load = useCallback((signal: AbortSignal) => catalogoService.listar(tipo, signal), [tipo])
  const query = useApiQuery<Fila[]>(load, [])
  const selectedId = seleccion?.id
  const loadDetail = useCallback((signal: AbortSignal) => catalogoService.detalle(tipo, selectedId!, signal), [tipo, selectedId])
  const detail = useApiQuery(seleccion?.id != null ? loadDetail : null, null as Fila | null)
  const loadZonas = useCallback((signal: AbortSignal) => catalogoService.listar('zonas', signal), [])
  const zonas = useApiQuery(tipo === 'mesas' && seleccion ? loadZonas : null, [] as Fila[])
  const { message, showSuccess } = useSuccessMessage()
  const filtered = query.data.filter((r) => (estado === 'todos' || r.activo === (estado === 'activos')) && `${r.id} ${Object.values(r.valores).join(' ')} ${r.resumen}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  const pagination = usePagination(filtered.length)
  const propiaCuenta = tipo === 'usuarios' && seleccion?.id === session?.usuario.id
  const saved = () => {
    if (propiaCuenta) { setSession(null); return }
    setSeleccion(null); query.reload(); showSuccess('Cambios guardados en el servidor.'); pagination.resetPage()
  }
  const fila = detail.data, listo = seleccion && (seleccion.id === null || fila) && !detail.loading && !detail.error && !zonas.loading && !zonas.error
  return <section className="feature-page">
    <div className="page-heading"><p className="page-heading__eyebrow">Configuración del restaurante</p><h2>{config.titulo}</h2><p className="page-heading__description">{admin ? 'Creá y actualizá los datos del restaurante. Desactivar conserva los registros y su historial.' : 'Consulta del catálogo. Sólo el administrador puede modificarlo.'}</p>
      {tipo === 'mesas' && <p>El estado ocupada/disponible se administra desde recepción, no se cambia manualmente aquí.</p>}
      <div className="form-page-actions">{admin && <button className="btn-primary" disabled={Boolean(seleccion)} onClick={() => { showSuccess(''); setSeleccion({ id: null }) }}>Crear {config.singular}</button>}<button className="btn-secondary" disabled={Boolean(seleccion) || query.loading} onClick={query.reload}>Actualizar catálogo</button></div>
    </div>
    {message && <p role="status" className="form-success">{message}</p>}
    <QueryState {...query} onRetry={query.reload} label={config.titulo} />
    {seleccion && <><QueryState {...detail} onRetry={detail.reload} label="detalle vigente" /><QueryState {...zonas} onRetry={zonas.reload} label="zonas" />
      {!listo && <button className="btn-secondary" onClick={() => setSeleccion(null)}>Cerrar consulta</button>}</>}
    {listo && propiaCuenta && <p role="status">Estás editando tu propia cuenta. Al guardar se cerrará esta sesión; deberás ingresar otra vez con los datos vigentes. Si desactivás la cuenta o cambiás su rol, podrías perder acceso a administración.</p>}
    {listo && admin && <EditorCampos key={`${tipo}-${seleccion.id}-${seleccion.password}`} titulo={seleccion.password ? `Cambiar contraseña de ${fila?.valores.nombre}` : `${seleccion.id === null ? 'Crear' : 'Editar'} ${config.singular}`}
      campos={seleccion.password ? [{ key: 'password', label: 'Nueva contraseña', type: 'password', required: true, min: 8, max: 72 }] : camposCatalogo(tipo, seleccion.id !== null, zonas.data)}
      inicial={seleccion.password ? {} : fila?.valores} estadoInicial={fila?.activo} etiquetaEstado={seleccion.id !== null && !seleccion.password ? tipo === 'productos-menu' ? 'Disponible en la carta' : 'Registro activo' : undefined}
      guardar={(values, activo, signal) => seleccion.password ? catalogoService.password(seleccion.id!, values.password, signal) : catalogoService.guardar(tipo, seleccion.id, prepararCatalogo(tipo, values, seleccion.id !== null, activo), signal)} onSaved={saved} onCancel={() => setSeleccion(null)} />}
    <div className="ui-toolbar"><label>Buscar en {config.titulo.toLowerCase()}<input type="search" value={search} onChange={(e) => { setSearch(e.currentTarget.value); pagination.resetPage() }} /></label>
      <label>Estado<select value={estado} onChange={(e) => { setEstado(e.currentTarget.value); pagination.resetPage() }}><option value="todos">Todos</option><option value="activos">Activos / disponibles</option><option value="inactivos">Inactivos / no disponibles</option></select></label></div>
    {!query.loading && !query.error && (filtered.length === 0 ? <p className="state-card">No hay registros que coincidan.</p> : <div className="table-responsive"><table className="data-table"><caption className="sr-only">{config.titulo}</caption><thead><tr><th>ID</th><th>Nombre / número</th><th>Detalle</th><th>Estado</th>{admin && <th>Acciones</th>}</tr></thead><tbody>
      {filtered.slice(pagination.start, pagination.end).map((row) => <tr key={row.id}><td>#{row.id}</td><th scope="row">{row.valores.nombre || `Mesa ${row.valores.numero}`}</th><td>{row.resumen}</td><td>{row.activo ? 'Activo / disponible' : 'Inactivo / no disponible'}</td>{admin && <td className="actions-cell"><button className="btn-secondary" disabled={Boolean(seleccion)} onClick={() => { showSuccess(''); setSeleccion({ id: row.id }) }} aria-label={`Editar ${config.singular} #${row.id}`}>Editar</button>{tipo === 'usuarios' && <button className="btn-secondary" disabled={Boolean(seleccion)} onClick={() => setSeleccion({ id: row.id, password: true })}>Cambiar contraseña #{row.id}</button>}</td>}</tr>)}
    </tbody></table></div>)}<Pagination {...pagination} label={`Paginación de ${config.titulo}`} />
  </section>
}
