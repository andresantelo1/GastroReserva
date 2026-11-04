import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import { ApiError } from '../../api/httpClient'
import { apiFetch } from '../../api/apiClient'
import { setSession } from '../auth/session'
import type { Rol } from '../auth/session'
import { reserva, clientes } from '../../test/fixtures'
import { accionesRecepcion, createOperacionService, leerResumen, rangoValido, operacionService } from './operacionService'
import { AccionReserva } from './RecepcionPage'
import ReportesPage from './ReportesPage'
import OpinionesPage from './OpinionesPage'
import PedidosPage from './PedidosPage'
import MesasAbiertasPage from './MesasAbiertasPage'
import AppRouter from '../../routes/AppRouter'
import { catalogoService } from '../administracion/catalogos'
import ReservaForm from '../reservas/components/ReservaForm'
import ReservaDetail from '../reservas/components/ReservaDetail'
import { leerEvento, reservaService } from '../reservas/services/reservaService'
import type { Mesa } from '../mesas/types/Mesa'
const mesas: Mesa[] = [{ id: 4, numero: 9, capacidad: 4, activa: true, estado: 'DISPONIBLE', zona: { id: 1, nombre: 'Salón', activa: true } }, { id: 8, numero: 10, capacidad: 6, activa: true, estado: 'DISPONIBLE', zona: { id: 1, nombre: 'Salón', activa: true } }]
const dtoReserva = { ...reserva(3), cliente: { id: 1, nombre: 'Ana' }, mesa: { id: 4, numero: 9 } }
function login(rol: Rol) { setSession({ accessToken: 'prueba', expiresAt: '2099-01-01T00:00:00Z', tokenType: 'Bearer', usuario: { id: 2, nombre: 'Persona', email: 'prueba@example.test', activo: true, rol } }) }
it('la máquina de estados visual respeta RN-03 y no reabre estados terminales', () => {
  expect(accionesRecepcion('SOLICITADA')).toEqual(['CONFIRMADA'])
  expect(accionesRecepcion('CONFIRMADA')).toEqual(['CHECK_IN', 'REASIGNAR', 'NO_SHOW'])
  expect(accionesRecepcion('SENTADA')).toEqual(['REASIGNAR', 'FINALIZADA'])
  for (const e of ['FINALIZADA', 'CANCELADA', 'NO_SHOW'] as const) expect(accionesRecepcion(e)).toEqual([])
})
it('check-in y reasignación usan sus rutas específicas, no el PATCH genérico', async () => {
  const request = vi.fn().mockResolvedValue(dtoReserva), service = createOperacionService(request as typeof apiFetch)
  await service.accion(3, 'CHECK_IN', ' Llegada ', 4)
  expect(request).toHaveBeenLastCalledWith('/reservas/3/check-in', expect.objectContaining({ method: 'PATCH', body: '{"mesaId":4,"motivo":"Llegada"}' }))
  await service.accion(3, 'REASIGNAR', 'Cambio', 8)
  expect(request).toHaveBeenLastCalledWith('/reservas/3/mesa', expect.objectContaining({ body: '{"mesaId":8,"motivo":"Cambio"}' }))
  await service.accion(3, 'CONFIRMADA', 'Recepción')
  expect(request).toHaveBeenLastCalledWith('/reservas/3/estado', expect.objectContaining({ body: '{"estado":"CONFIRMADA","motivo":"Recepción"}' }))
})
it.each([401, 403, 404, 409, 422, 500])('recepción conserva HTTP %s como error', async (status) => {
  const request = vi.fn().mockRejectedValue(new ApiError(status, 'Rechazado'))
  await expect(createOperacionService(request as typeof apiFetch).accion(3, 'FINALIZADA', 'Cierre')).rejects.toMatchObject({ status })
})
it('la acción pide motivo, bloquea doble envío y envía la mesa por id, no por número', async () => {
  let resolve!: (v: typeof dtoReserva & { mesaId: number }) => void
  const action = vi.spyOn(operacionService, 'accion').mockReturnValue(new Promise((r) => { resolve = r }))
  const saved = vi.fn(), user = userEvent.setup()
  render(<AccionReserva reserva={{ ...reserva(3, 'CONFIRMADA'), mesaId: 4 }} mesas={mesas} onSaved={saved} onCancel={vi.fn()} />)
  fireEvent.submit(screen.getByRole('form'))
  expect(screen.getByRole('alert')).toHaveTextContent('motivo'); expect(action).not.toHaveBeenCalled()
  await user.type(screen.getByLabelText('Motivo'), 'Llegó el cliente')
  await user.dblClick(screen.getByRole('button', { name: 'Registrar llegada (check-in)' }))
  expect(action).toHaveBeenCalledTimes(1)
  expect(action).toHaveBeenCalledWith(3, 'CHECK_IN', 'Llegó el cliente', 4, expect.any(AbortSignal))
  expect(screen.getByRole('button', { name: 'Cerrar' })).toBeDisabled()
  await act(async () => resolve({ ...dtoReserva, mesaId: 4 }))
  expect(saved).toHaveBeenCalledOnce()
})
it('422 al finalizar mantiene el motivo y habilita corregir/reintentar', async () => {
  vi.spyOn(operacionService, 'accion').mockRejectedValue(new ApiError(422, 'Primero debe cerrar el pedido pendiente'))
  const saved = vi.fn(), user = userEvent.setup()
  render(<AccionReserva reserva={{ ...reserva(3, 'SENTADA'), mesaId: 4 }} mesas={mesas} onSaved={saved} onCancel={vi.fn()} />)
  await user.selectOptions(screen.getByLabelText('Acción'), 'FINALIZADA')
  await user.type(screen.getByLabelText('Motivo'), 'Terminó la visita')
  await user.click(screen.getByRole('button', { name: 'Finalizar visita' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('422')
  expect(screen.getByLabelText('Motivo')).toHaveValue('Terminó la visita')
  expect(screen.getByRole('button', { name: 'Finalizar visita' })).toBeEnabled(); expect(saved).not.toHaveBeenCalled()
})
it('historial presenta mesa anterior/nueva, actor y motivo de reasignación', () => {
  const evento = leerEvento({ id: 10, tipoEvento: 'REASIGNACION_MESA', estadoAnterior: 'SENTADA', estadoNuevo: 'SENTADA', motivo: 'Prefiere terraza', cambiadoPorNombre: 'Recepción', creadoEn: '2030-01-20T16:00:00Z', clienteAnteriorId: null, clienteNuevoId: null, mesaAnterior: { id: 4, numero: 9 }, mesaNueva: { id: 8, numero: 10 } })
  render(<ReservaDetail reserva={reserva(3)} eventos={[evento]} onClose={vi.fn()} />)
  expect(screen.getByText('Mesa 9 → Mesa 10.')).toBeVisible(); expect(screen.getByText(/Prefiere terraza/)).toHaveTextContent('Recepción')
})
it('rango de reportes valida fecha real, orden y 366 días inclusive', () => {
  expect(rangoValido('2030-01-01', '2031-01-01')).toBe(true)
  expect(rangoValido('2030-01-01', '2031-01-02')).toBe(false)
  expect(rangoValido('2030-02-30', '2030-03-01')).toBe(false)
  expect(rangoValido('2030-02-02', '2030-02-01')).toBe(false)
})
it('reportes sin datos son cero, no error de contrato, NaN ni división por cero', async () => {
  vi.spyOn(operacionService, 'ocupacion').mockResolvedValue({ mesasActivas: 0, mesasOcupadas: 0, porcentaje: 0, consultadoEn: '2030-01-20T16:00:00Z' })
  vi.spyOn(operacionService, 'resumen').mockResolvedValue(leerResumen({ desde: '2030-01-20', hasta: '2030-01-20', reservas: 0, atendidas: 0, noShow: 0, canceladas: 0, tasaNoShow: 0, porFechaTurno: [] }))
  render(<ReportesPage />)
  expect(await screen.findByText('No hay reservas en el rango seleccionado.')).toBeVisible()
  expect(screen.getByText('Ocupación actual: 0.00 %')).toBeVisible()
  expect(screen.queryByText(/NaN/)).not.toBeInTheDocument()
})
it('opiniones se filtran por puntuación y no interpretan comentarios como HTML', async () => {
  const list = vi.spyOn(operacionService, 'opiniones').mockResolvedValue([{ id: 1, reservaId: 3, autorNombre: 'Ana', puntuacion: 5, comentario: '<img src=x onerror=alert(1)>', creadoEn: '2030-01-20T16:00:00Z' }])
  render(<OpinionesPage />); const user = userEvent.setup()
  expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeVisible()
  expect(document.querySelector('img')).toBeNull()
  await user.selectOptions(screen.getByLabelText('Puntuación'), '5'); await user.click(screen.getByRole('button', { name: 'Consultar opiniones' }))
  await waitFor(() => expect(list).toHaveBeenLastCalledWith({ desde: '', hasta: '', puntuacion: '5' }, expect.any(AbortSignal)))
})
it('HOST supervisa pedidos sin consultar usuarios ni asignar responsables', async () => {
  login('HOST'); const users = vi.spyOn(catalogoService, 'listar')
  const pedido = { id: 9, numeroMesa: 3, reservaId: 3, mesaAbiertaId: null, responsableId: 5, responsableNombre: 'Mesero', estado: 'ABIERTO', totalOperativo: 12.5, items: [{ id: 1, nombreProducto: 'Sopa', cantidad: 1, precioUnitarioHistorico: 12.5, subtotal: 12.5 }] }
  vi.spyOn(operacionService, 'pedidos').mockResolvedValue([pedido]); vi.spyOn(operacionService, 'pedido').mockResolvedValue(pedido); vi.spyOn(operacionService, 'historialPedido').mockResolvedValue([])
  render(<PedidosPage />); await userEvent.setup().click(await screen.findByRole('button', { name: 'Ver pedido #9' }))
  expect(await screen.findByText('Sopa')).toBeVisible(); expect(users).not.toHaveBeenCalled()
  expect(screen.queryByRole('button', { name: 'Asignar responsable' })).not.toBeInTheDocument()
})
it('cerrar atención presencial requiere confirmación; error conserva registro', async () => {
  const apertura = { id: 1, mesaId: 4, numeroMesa: 9, cantidadPersonas: 2, inicio: '2030-01-20T12:00:00', finPrevisto: '2030-01-20T13:00:00', abierta: true }
  vi.spyOn(operacionService, 'aperturas').mockResolvedValue([apertura]); vi.spyOn(reservaService, 'mesas').mockResolvedValue(mesas)
  const close = vi.spyOn(operacionService, 'cerrar').mockRejectedValue(new ApiError(422, 'Pedido pendiente'))
  render(<MesasAbiertasPage />); const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Finalizar #1' })); expect(close).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Volver' })); expect(close).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Finalizar #1' })); await user.click(screen.getByRole('button', { name: 'Confirmar finalización' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Pedido pendiente'); expect(screen.getByRole('button', { name: 'Finalizar #1' })).toBeInTheDocument()
})
it.each(['MESERO', 'CLIENTE'] as Rol[])('rol %s no entra a recepción web por URL directa', (rol) => {
  login(rol); const list = vi.spyOn(reservaService, 'listar')
  render(<MemoryRouter initialEntries={['/recepcion']}><AppRouter /></MemoryRouter>)
  expect(screen.getByRole('alert')).toHaveTextContent('Acceso no disponible'); expect(list).not.toHaveBeenCalled()
})
it('reserva consulta disponibilidad real e invalida selección al cambiar fecha', async () => {
  const availability = vi.spyOn(reservaService, 'disponibilidad').mockResolvedValue({ capacidadDisponibleTurno: 20, mesaIds: [4] })
  const create = vi.spyOn(reservaService, 'crear').mockResolvedValue(reserva(3))
  render(<ReservaForm clientes={clientes} mesas={mesas} turnos={[{ id: 1, nombre: 'Almuerzo', activo: true }]} onCreated={vi.fn()} onBusyChange={vi.fn()} />)
  const user = userEvent.setup()
  await user.selectOptions(screen.getByLabelText('Cliente'), '1'); fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2030-01-20' } })
  await user.selectOptions(screen.getByLabelText('Turno'), '1'); fireEvent.change(screen.getByLabelText('Cantidad de personas'), { target: { value: '2' } })
  await screen.findByRole('option', { name: /Mesa 9/ }); expect(screen.queryByRole('option', { name: /Mesa 10/ })).not.toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText('Mesa'), '4')
  availability.mockResolvedValue({ capacidadDisponibleTurno: 0, mesaIds: [] })
  fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2030-01-21' } })
  await waitFor(() => expect(screen.getByLabelText('Mesa')).toHaveValue(''))
  await screen.findByText(/No hay mesas disponibles/)
  fireEvent.submit(screen.getByRole('form', { name: 'Nueva reserva' })); expect(create).not.toHaveBeenCalled()
})
