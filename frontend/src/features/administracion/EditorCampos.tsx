import { useState, type FormEvent } from 'react'
import FormField from '../../components/common/FormField'
import { useSubmission } from '../../hooks/useSubmission'
import { validarCampos, type Campo, type Valores } from './catalogos'

interface Props {
  titulo: string; campos: Campo[]; inicial?: Valores; estadoInicial?: boolean; etiquetaEstado?: string
  guardar: (valores: Valores, activo: boolean, signal: AbortSignal) => Promise<unknown>
  onSaved: () => void; onCancel: () => void
}
export default function EditorCampos({ titulo, campos, inicial = {}, estadoInicial = true, etiquetaEstado, guardar, onSaved, onCancel }: Props) {
  const [valores, setValores] = useState(inicial), [activo, setActivo] = useState(estadoInicial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { busy, error, run } = useSubmission()
  const cambiar = (key: string, value: string) => { setValores((prev) => ({ ...prev, [key]: value })); setErrors((prev) => ({ ...prev, [key]: '' })) }
  const submit = (event: FormEvent) => {
    event.preventDefault(); if (busy) return
    const validation = validarCampos(campos, valores); setErrors(validation)
    if (Object.keys(validation).length) return
    void run((signal) => guardar(valores, activo, signal), onSaved, setErrors)
  }
  return <form className="entity-form" onSubmit={submit} noValidate aria-busy={busy} aria-label={titulo}>
    <h3>{titulo}</h3><fieldset className="form-fields" disabled={busy}><legend className="sr-only">Datos a guardar</legend><div className="form-grid">
      {campos.map((campo) => {
        const id = `admin-${campo.key}`
        const common = { id, name: campo.key, value: valores[campo.key] ?? '', required: campo.required, 'aria-invalid': Boolean(errors[campo.key]), 'aria-describedby': errors[campo.key] ? `${id}-error` : undefined }
        return <FormField key={campo.key} id={id} label={campo.label} error={errors[campo.key]} wide={campo.type === 'textarea'}>
          {campo.type === 'select' ? <select {...common} onChange={(e) => cambiar(campo.key, e.currentTarget.value)}><option value="">Seleccioná una opción</option>{campo.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            : campo.type === 'textarea' ? <textarea {...common} maxLength={campo.max} rows={3} onChange={(e) => cambiar(campo.key, e.currentTarget.value)} />
              : <input {...common} type={campo.type ?? 'text'} maxLength={campo.max} min={campo.type === 'number' ? campo.min : undefined} step={campo.decimal ? '0.01' : campo.type === 'number' ? '1' : undefined} autoComplete={campo.type === 'password' ? 'new-password' : undefined} onChange={(e) => cambiar(campo.key, e.currentTarget.value)} />}
        </FormField>
      })}
      {etiquetaEstado && <label className="admin-check"><input type="checkbox" checked={activo} onChange={(e) => setActivo(e.currentTarget.checked)} />{etiquetaEstado}</label>}
    </div></fieldset>
    {error && <p className="form-error-summary" role="alert">{error}</p>}
    <div className="form-actions"><button type="button" className="btn-secondary" disabled={busy} onClick={onCancel}>Cancelar</button><button className="btn-primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button></div>
  </form>
}
