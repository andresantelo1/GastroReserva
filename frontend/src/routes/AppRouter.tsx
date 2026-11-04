import { Route, Routes } from 'react-router'
import MainLayout from '../layouts/MainLayout'
import DashboardPage from '../pages/DashboardPage'
import NotFoundPage from '../pages/NotFoundPage'
import AcercaPage from '../pages/AcercaPage'
import ClientesPage from '../features/clientes/pages/ClientesPage'
import CatalogoPage from '../features/administracion/CatalogoPage'
import RecepcionPage from '../features/operacion/RecepcionPage'
import MesasAbiertasPage from '../features/operacion/MesasAbiertasPage'
import PedidosPage from '../features/operacion/PedidosPage'
import ReportesPage from '../features/operacion/ReportesPage'
import OpinionesPage from '../features/operacion/OpinionesPage'
import ReservasPage from '../features/reservas/pages/ReservasPage'
import LoginPage from '../features/auth/LoginPage'
import AccessBoundary from '../features/auth/AccessBoundary'
export default function AppRouter() {
  return <Routes><Route element={<MainLayout />}>
    <Route index element={<DashboardPage />} /><Route path="login" element={<LoginPage />} />
    <Route path="clientes" element={<AccessBoundary roles={['ADMINISTRADOR','HOST']}><ClientesPage /></AccessBoundary>} />
    {(['zonas', 'mesas', 'turnos'] as const).map((tipo) => <Route key={tipo} path={tipo} element={<AccessBoundary roles={['ADMINISTRADOR','HOST','MESERO']}><CatalogoPage key={tipo} tipo={tipo} /></AccessBoundary>} />)}
    <Route path="productos-menu" element={<AccessBoundary roles={['ADMINISTRADOR']}><CatalogoPage key="productos-menu" tipo="productos-menu" /></AccessBoundary>} />
    <Route path="usuarios" element={<AccessBoundary roles={['ADMINISTRADOR']}><CatalogoPage key="usuarios" tipo="usuarios" /></AccessBoundary>} />
    <Route path="recepcion" element={<AccessBoundary roles={['ADMINISTRADOR','HOST']}><RecepcionPage /></AccessBoundary>} />
    <Route path="mesas-abiertas" element={<AccessBoundary roles={['ADMINISTRADOR','HOST']}><MesasAbiertasPage /></AccessBoundary>} />
    <Route path="pedidos" element={<AccessBoundary roles={['ADMINISTRADOR','HOST']}><PedidosPage /></AccessBoundary>} />
    <Route path="reportes" element={<AccessBoundary roles={['ADMINISTRADOR','HOST']}><ReportesPage /></AccessBoundary>} />
    <Route path="opiniones" element={<AccessBoundary roles={['ADMINISTRADOR']}><OpinionesPage /></AccessBoundary>} />
    <Route path="reservas" element={<AccessBoundary roles={['ADMINISTRADOR','HOST','MESERO']}><ReservasPage /></AccessBoundary>} />
    <Route path="acerca" element={<AcercaPage />} /><Route path="*" element={<NotFoundPage />} />
  </Route></Routes>
}

