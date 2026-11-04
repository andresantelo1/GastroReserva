import { Link } from 'react-router'
import AccessBoundary from '../features/auth/AccessBoundary'
import DashboardData from '../features/dashboard/components/DashboardData'

const modules = [
  { to: '/clientes', title: 'Clientes', number: '01', description: 'Las personas detrás de cada visita. Un espacio para organizar sus perfiles.' },
  { to: '/mesas', title: 'Mesas', number: '02', description: 'El espacio del restaurante. Zonas, capacidad y estado de cada mesa.' },
  { to: '/reservas', title: 'Reservas', number: '03', description: 'Cada visita, en su momento. El punto de partida para organizar la agenda.' },
  { to: '/recepcion', title: 'Recepción', number: '04', description: 'Confirmaciones, llegadas, cambios de mesa y finalización de visitas.' },
  { to: '/mesas-abiertas', title: 'Sin reserva', number: '05', description: 'Abrí una mesa para las visitas presenciales y controlá su cierre.' },
  { to: '/reportes', title: 'Reportes', number: '06', description: 'Consultá ocupación, reservas y ausencias con datos del servidor.' },
]

export default function DashboardPage() {
  return (
    <section aria-labelledby="dashboard-title">
      <div className="page-heading">
        <p className="page-heading__eyebrow">Administración y recepción</p>
        <h2 id="dashboard-title">Bienvenido a GastroReserva</h2>
        <p className="page-heading__description">Clientes y reservas en un solo lugar. Revisá el resumen y continuá con la gestión del restaurante.</p>
      </div>
      <AccessBoundary roles={['ADMINISTRADOR', 'HOST']}><DashboardData /></AccessBoundary>
      <div className="section-heading">
        <h3>Tu restaurante, por módulos</h3>
        <span className="demo-label">Navegación disponible</span>
      </div>
      <div className="module-grid">
        {modules.map((module) => (
          <Link className="module-link" to={module.to} key={module.to}>
            <span className="module-link__number" aria-hidden="true">{module.number}</span>
            <h3>{module.title}</h3>
            <p>{module.description}</p>
            <span className="module-link__action">Explorar módulo <span aria-hidden="true">↗</span></span>
          </Link>
        ))}
      </div>
      <section className="stage-summary" aria-labelledby="stage-title">
        <div>
          <p className="page-heading__eyebrow">Dónde estamos</p>
          <h3 id="stage-title">Del formulario a la base de datos.<br />Conexión real.</h3>
        </div>
        <div>
          <p>Usá la agenda y recepción para coordinar las visitas; configurá salón, turnos, usuarios y carta con una cuenta administradora. Consultá pedidos, reportes y opiniones. El autoservicio del cliente y la toma de pedidos del mesero corresponden a la siguiente etapa: React Native para Android.</p>
          <Link className="text-link" to="/acerca">Conocer el alcance de esta etapa <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </section>
  )
}
