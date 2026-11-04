import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import type { Rol } from '../auth/session'
import { getSession, setSession } from '../auth/session'
import { ApiError } from '../../api/httpClient'
import { apiFetch } from '../../api/apiClient'
import { camposCatalogo, catalogoService, createCatalogoService, leerFila, prepararCatalogo, validarCampos } from './catalogos'
import CatalogoPage from './CatalogoPage'
import EditorCampos from './EditorCampos'
import Sidebar from '../../components/common/Sidebar'
import AppRouter from '../../routes/AppRouter'

function sesionPrueba(rol: Rol = 'ADMINISTRADOR') {
  setSession({ accessToken: 'token-local-prueba', tokenType: 'Bearer', expiresAt: '2099-01-01T00:00:00Z', usuario: { id: 1, nombre: 'Prueba', email: 'prueba@example.test', rol, activo: true } })
}
const zona = { id: 7, nombre: 'Terraza', descripcion: null, activa: true }
const fila = leerFila('zonas', zona)
it('los catálogos producen DTO explícitos y no permiten cambiar ocupación por PUT de mesa', () => {
  expect(prepararCatalogo('mesas', { numero: '4', capacidad: '6', zonaId: '7', estado: 'OCUPADA', extra: 'no' }, true, false)).toEqual({ numero: 4, capacidad: 6, zonaId: 7, activa: false })
  expect(prepararCatalogo('productos-menu', { nombre: ' Sopa ', descripcion: '', precio: '10.25' }, false, true)).toEqual({ nombre: 'Sopa', descripcion: null, precio: '10.25' })
  expect(prepararCatalogo('usuarios', { nombre: ' Ana ', email: 'ANA@EXAMPLE.TEST', rol: 'HOST', password: 'no reenviar' }, true, true)).toEqual({ nombre: 'Ana', email: 'ana@example.test', rol: 'HOST', activo: true })
})
it('validaciones rechazan correo, precio, capacidad, FK y horas iguales; aceptan turno nocturno', () => {
  expect(validarCampos(camposCatalogo('productos-menu', false), { nombre: 'Sopa', precio: '1.234' })).toHaveProperty('precio')
  expect(validarCampos(camposCatalogo('mesas', false, [fila]), { numero: '1', capacidad: '2.5', zonaId: '999' })).toMatchObject({ capacidad: expect.any(String), zonaId: expect.any(String) })
  expect(validarCampos(camposCatalogo('turnos', false), { nombre: 'Noche', horaInicio: '22:00', horaFin: '02:00', capacidadMaxima: '20' })).toEqual({})
  expect(validarCampos(camposCatalogo('turnos', false), { nombre: 'Noche', horaInicio: '22:00', horaFin: '22:00', capacidadMaxima: '20' })).toHaveProperty('horaFin')
  expect(validarCampos(camposCatalogo('usuarios', false), { nombre: 'Ana', email: 'no', rol: 'SUPERUSER', password: '123' })).toMatchObject({ email: expect.any(String), rol: expect.any(String), password: expect.any(String) })
})
it('el catálogo valida respuestas y conserva estado inactivo', () => {
  expect(leerFila('zonas', { ...zona, activa: false })).toMatchObject({ activo: false, valores: { descripcion: '' } })
  expect(() => leerFila('zonas', { ...zona, id: '7' })).toThrow()
  expect(() => leerFila('productos-menu', { id: 1, nombre: 'Sopa', descripcion: null, precio: '10', disponible: true })).toThrow()
})
it('el servicio usa POST/PUT y PATCH de contraseña sin inventar DELETE', async () => {
  const request = vi.fn().mockResolvedValue(zona)
  const service = createCatalogoService(request as typeof apiFetch)
  await service.guardar('zonas', null, { nombre: 'Terraza', descripcion: null })
  expect(request).toHaveBeenLastCalledWith('/zonas', expect.objectContaining({ method: 'POST', body: '{"nombre":"Terraza","descripcion":null}' }))
  await service.guardar('zonas', 7, { nombre: 'Terraza', descripcion: null, activa: false })
  expect(request).toHaveBeenLastCalledWith('/zonas/7', expect.objectContaining({ method: 'PUT' }))
  request.mockResolvedValue(undefined)
  await service.password(1, 'Prueba-segura-123')
  expect(request).toHaveBeenLastCalledWith('/usuarios/1/password', expect.objectContaining({ method: 'PATCH' }))
})
it.each([400, 401, 403, 404, 409, 422, 500])('catálogo propaga HTTP %s sin éxito ficticio', async (status) => {
  const request = vi.fn().mockRejectedValue(new ApiError(status, 'Rechazado'))
  await expect(createCatalogoService(request as typeof apiFetch).guardar('zonas', 7, {})).rejects.toMatchObject({ status })
})
it('editar obtiene primero el detalle vigente y aplica la respuesta real', async () => {
  sesionPrueba(); vi.spyOn(catalogoService, 'listar').mockResolvedValue([fila])
  const detail = vi.spyOn(catalogoService, 'detalle').mockResolvedValue({ ...fila, valores: { nombre: 'Terraza actual', descripcion: '' } })
  const save = vi.spyOn(catalogoService, 'guardar').mockResolvedValue(fila)
  render(<CatalogoPage tipo="zonas" />); const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Editar zona #7' }))
  expect(detail).toHaveBeenCalledWith('zonas', 7, expect.any(AbortSignal))
  expect(await screen.findByLabelText('Nombre')).toHaveValue('Terraza actual')
  await user.clear(screen.getByLabelText('Nombre')); await user.type(screen.getByLabelText('Nombre'), ' Jardín ')
  await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
  await waitFor(() => expect(save).toHaveBeenCalledWith('zonas', 7, { nombre: 'Jardín', descripcion: null, activa: true }, expect.any(AbortSignal)))
  expect(await screen.findByText('Cambios guardados en el servidor.')).toBeVisible()
})
it('un 409 mantiene lo escrito, presenta campos y permite reintentar', async () => {
  const save = vi.fn().mockRejectedValue(new ApiError(409, 'Nombre duplicado', 'CONFLICT', { nombre: 'Ya existe.' }))
  const saved = vi.fn(); render(<EditorCampos titulo="Crear zona" campos={camposCatalogo('zonas', false)} guardar={save} onSaved={saved} onCancel={vi.fn()} />)
  const user = userEvent.setup(); await user.type(screen.getByLabelText('Nombre'), 'Terraza')
  await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('409')
  expect(screen.getByLabelText('Nombre')).toHaveValue('Terraza'); expect(screen.getByText('Ya existe.')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeEnabled(); expect(saved).not.toHaveBeenCalled()
})
it('cancelar un editor no envía HTTP', async () => {
  const save = vi.fn(), cancel = vi.fn(); render(<EditorCampos titulo="Crear zona" campos={camposCatalogo('zonas', false)} guardar={save} onSaved={vi.fn()} onCancel={cancel} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Cancelar' })); expect(cancel).toHaveBeenCalledOnce(); expect(save).not.toHaveBeenCalled()
})
it('HOST consulta catálogos sin controles de escritura ni menú de usuarios', async () => {
  sesionPrueba('HOST'); vi.spyOn(catalogoService, 'listar').mockResolvedValue([fila])
  render(<MemoryRouter><Sidebar /><CatalogoPage tipo="zonas" /></MemoryRouter>)
  await screen.findByRole('table'); expect(screen.queryByRole('button', { name: 'Crear zona' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Recepción' })).toBeVisible()
})
it.each(['HOST', 'MESERO', 'CLIENTE'] as Rol[])('ruta usuarios bloquea al rol %s antes de consultar el API', async (rol) => {
  sesionPrueba(rol); const list = vi.spyOn(catalogoService, 'listar')
  render(<MemoryRouter initialEntries={['/usuarios']}><AppRouter /></MemoryRouter>)
  expect(screen.getByRole('alert')).toHaveTextContent('Acceso no disponible'); expect(list).not.toHaveBeenCalled()
})
it('editar la cuenta propia advierte y cierra la sesión después de guardar', async () => {
  sesionPrueba()
  const propia = leerFila('usuarios', { id: 1, nombre: 'Prueba', email: 'prueba@example.test', rol: 'ADMINISTRADOR', activo: true })
  vi.spyOn(catalogoService, 'listar').mockResolvedValue([propia])
  vi.spyOn(catalogoService, 'detalle').mockResolvedValue(propia)
  vi.spyOn(catalogoService, 'guardar').mockResolvedValue(propia)
  render(<CatalogoPage tipo="usuarios" />)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Editar usuario #1' }))
  expect(await screen.findByText(/Estás editando tu propia cuenta/)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
  await waitFor(() => expect(getSession()).toBeNull())
})
