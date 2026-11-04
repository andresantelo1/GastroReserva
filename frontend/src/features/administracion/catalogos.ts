import { apiFetch } from '../../api/apiClient'
import { booleano, contratoInvalido, lista, numero, objeto, texto } from '../../api/contracts'

export type Catalogo = 'zonas' | 'mesas' | 'turnos' | 'productos-menu' | 'usuarios'
export type Valores = Record<string, string>
export type Fila = { id: number; valores: Valores; resumen: string; activo: boolean }
export interface Campo {
  key: string; label: string; type?: 'text' | 'email' | 'password' | 'number' | 'time' | 'textarea' | 'select'
  required?: boolean; max?: number; min?: number; decimal?: boolean
  options?: { value: string; label: string }[]; createOnly?: boolean; editOnly?: boolean
}
export interface ConfigCatalogo { titulo: string; singular: string; estado: string; campos: Campo[] }
const nombre = (max: number): Campo => ({ key: 'nombre', label: 'Nombre', required: true, max })
const descripcion = (max: number): Campo => ({ key: 'descripcion', label: 'Descripción', type: 'textarea', max })
const positivo = (key: string, label: string): Campo => ({ key, label, type: 'number', required: true, min: 1 })
export const roles = ['ADMINISTRADOR', 'HOST', 'MESERO', 'CLIENTE'] as const
export const configuraciones: Record<Catalogo, ConfigCatalogo> = {
  zonas: { titulo: 'Zonas', singular: 'zona', estado: 'activa', campos: [nombre(255), descripcion(255)] },
  mesas: { titulo: 'Mesas', singular: 'mesa', estado: 'activa', campos: [positivo('numero', 'Número de mesa'), positivo('capacidad', 'Capacidad'), { key: 'zonaId', label: 'Zona', type: 'select', required: true }] },
  turnos: { titulo: 'Turnos', singular: 'turno', estado: 'activo', campos: [nombre(100), { key: 'horaInicio', label: 'Hora de inicio', type: 'time', required: true }, { key: 'horaFin', label: 'Hora de fin', type: 'time', required: true }, positivo('capacidadMaxima', 'Capacidad máxima')] },
  'productos-menu': { titulo: 'Carta y productos', singular: 'producto', estado: 'disponible', campos: [nombre(120), descripcion(500), { key: 'precio', label: 'Precio (Bs)', type: 'number', required: true, min: 0.01, decimal: true }] },
  usuarios: { titulo: 'Usuarios', singular: 'usuario', estado: 'activo', campos: [nombre(120), { key: 'email', label: 'Email', type: 'email', required: true, max: 255 }, { key: 'rol', label: 'Rol', type: 'select', required: true, options: roles.map((rol) => ({ value: rol, label: rol })) }, { key: 'password', label: 'Contraseña inicial', type: 'password', required: true, min: 8, max: 72, createOnly: true }] },
}
export function camposCatalogo(tipo: Catalogo, editando: boolean, zonas: Fila[] = []): Campo[] {
  return configuraciones[tipo].campos.filter((c) => !(editando && c.createOnly) && !(!editando && c.editOnly)).map((c) => c.key === 'zonaId'
    ? { ...c, options: zonas.map((z) => ({ value: String(z.id), label: `${z.valores.nombre}${z.activo ? '' : ' (inactiva)'}` })) } : c)
}
export function validarCampos(campos: Campo[], valores: Valores): Record<string, string> {
  const errores: Record<string, string> = {}
  for (const campo of campos) {
    const raw = valores[campo.key] ?? '', value = campo.type === 'password' ? raw : raw.trim()
    if (!value) { if (campo.required) errores[campo.key] = 'Este campo es obligatorio.'; continue }
    if (campo.type !== 'number' && campo.max && value.length > campo.max) errores[campo.key] = `Máximo ${campo.max} caracteres.`
    if (campo.type === 'password' && campo.min && value.length < campo.min) errores[campo.key] = `Mínimo ${campo.min} caracteres.`
    if (campo.type === 'password' && new TextEncoder().encode(value).length > 72) errores[campo.key] = 'La contraseña no puede superar 72 bytes UTF-8.'
    if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errores[campo.key] = 'Ingresá un correo válido.'
    if (campo.type === 'select' && !campo.options?.some((o) => o.value === value)) errores[campo.key] = 'Seleccioná una opción válida.'
    if (campo.type === 'time' && !/^\d{2}:\d{2}(:\d{2})?$/.test(value)) errores[campo.key] = 'Ingresá una hora válida.'
    if (campo.type === 'number') {
      const n = Number(value)
      if (!Number.isFinite(n) || n < (campo.min ?? 0) || (!campo.decimal && (!Number.isSafeInteger(n) || n > 2147483647))) errores[campo.key] = 'Ingresá un número válido dentro del rango permitido.'
      if (campo.decimal && !/^\d{1,10}(\.\d{1,2})?$/.test(value)) errores[campo.key] = 'El precio admite hasta 10 enteros y 2 decimales.'
    }
  }
  if (valores.horaInicio && valores.horaFin && valores.horaInicio.slice(0, 5) === valores.horaFin.slice(0, 5)) errores.horaFin = 'Inicio y fin deben ser diferentes. Se permiten turnos nocturnos.'
  return errores
}
export function prepararCatalogo(tipo: Catalogo, valores: Valores, editando: boolean, activo: boolean) {
  const body: Record<string, string | number | boolean | null> = {}
  for (const campo of configuraciones[tipo].campos.filter((c) => !(editando && c.createOnly))) {
    const value = valores[campo.key] ?? ''
    body[campo.key] = campo.type === 'password' ? value : campo.type === 'number' && !campo.decimal || campo.key === 'zonaId' ? Number(value)
      : campo.key === 'email' ? value.trim().toLowerCase() : value.trim() || null
  }
  // Precio como decimal textual: nunca se redondea silenciosamente dinero en el navegador.
  if (editando) body[configuraciones[tipo].estado] = activo
  return body
}
export function leerFila(tipo: Catalogo, value: unknown): Fila {
  const v = objeto(value), valores: Valores = {}, config = configuraciones[tipo]
  for (const campo of config.campos.filter((c) => c.type !== 'password')) {
    const field = campo.key === 'zonaId' ? objeto(v.zona).id : v[campo.key]
    valores[campo.key] = campo.key === 'zonaId' || campo.type === 'number' && !campo.decimal ? String(numero(field))
      : campo.decimal ? String(decimal(field)) : field === null && !campo.required ? '' : texto(field)
  }
  if (tipo === 'usuarios' && !roles.some((rol) => rol === valores.rol)) throw contratoInvalido()
  const resumen = tipo === 'mesas' ? `${texto(objeto(v.zona).nombre)} · ${texto(v.estado)} · ${valores.capacidad} personas`
    : tipo === 'turnos' ? `${valores.horaInicio}–${valores.horaFin} · ${valores.capacidadMaxima} personas`
    : tipo === 'usuarios' ? `${valores.email} · ${valores.rol}` : tipo === 'productos-menu' ? `Bs ${valores.precio}` : valores.descripcion
  return { id: numero(v.id), valores, resumen, activo: booleano(v[config.estado]) }
}
export function decimal(value: unknown): number { if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw contratoInvalido(); return value }
export function createCatalogoService(request = apiFetch) {
  return {
    async listar(tipo: Catalogo, signal?: AbortSignal) { return lista(await request<unknown>(`/${tipo}`, { signal }), (v) => leerFila(tipo, v)) },
    async detalle(tipo: Catalogo, id: number, signal?: AbortSignal) { return leerFila(tipo, await request<unknown>(`/${tipo}/${numero(id)}`, { signal })) },
    async guardar(tipo: Catalogo, id: number | null, body: ReturnType<typeof prepararCatalogo>, signal?: AbortSignal) {
      return leerFila(tipo, await request<unknown>(`/${tipo}${id === null ? '' : `/${numero(id)}`}`, { method: id === null ? 'POST' : 'PUT', body: JSON.stringify(body), signal }))
    },
    async password(id: number, password: string, signal?: AbortSignal) {
      await request<unknown>(`/usuarios/${numero(id)}/password`, { method: 'PATCH', body: JSON.stringify({ password }), signal })
    },
  }
}
export const catalogoService = createCatalogoService()
