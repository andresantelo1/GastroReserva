import { NavLink } from 'react-router'
import { useSession } from '../../hooks/useSession'
import type { Rol } from '../../features/auth/session'

const operativos: Rol[] = ['ADMINISTRADOR', 'HOST']
const personal: Rol[] = ['ADMINISTRADOR', 'HOST', 'MESERO']
const menuItems: { to: string; label: string; end?: boolean; roles?: Rol[] }[] = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/clientes', label: 'Clientes', roles: operativos },
  { to: '/reservas', label: 'Reservas', roles: personal },
  { to: '/recepcion', label: 'Recepción', roles: operativos },
  { to: '/mesas-abiertas', label: 'Mesas abiertas', roles: operativos },
  { to: '/pedidos', label: 'Supervisar pedidos', roles: operativos },
  { to: '/zonas', label: 'Zonas', roles: personal },
  { to: '/mesas', label: 'Mesas', roles: personal },
  { to: '/turnos', label: 'Turnos', roles: personal },
  { to: '/productos-menu', label: 'Carta y productos', roles: ['ADMINISTRADOR'] },
  { to: '/usuarios', label: 'Usuarios', roles: ['ADMINISTRADOR'] },
  { to: '/reportes', label: 'Reportes', roles: operativos },
  { to: '/opiniones', label: 'Opiniones', roles: ['ADMINISTRADOR'] },
  { to: '/acerca', label: 'Acerca' },
]

export default function Sidebar() {
  const session = useSession()
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark" aria-hidden="true">G.</span>
        <div><strong>GastroReserva</strong><small>Administración</small></div>
      </div>
      <p className="sidebar__label">ESPACIO DE TRABAJO</p>
      <nav className="sidebar__nav" aria-label="Navegación principal">
        {menuItems.filter((item) => !item.roles || session && item.roles.includes(session.usuario.rol)).map((item, index) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `sidebar__link${isActive ? ' sidebar__link--active' : ''}`
            }
          >
            <span className="sidebar__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__note">
        <p>Un lugar para cada visita.</p>
        <small>React + TypeScript + Vite</small>
      </div>
    </aside>
  )
}
