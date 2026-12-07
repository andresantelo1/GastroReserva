import { useState } from 'react';
import { Text } from 'react-native';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useAppMutation } from '../../hooks/useAppMutation';
import type { ClienteDto } from '../../infra/http/clientesApi';
import { AppPage, ErrorText, Field, Logout } from '../../components/AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';
function PerfilForm({ perfil }: { perfil: ClienteDto }) {
  const { clienteAppApi: api } = useRemoteSession();
  const [nombre, setNombre] = useState(perfil.nombre), [telefono, setTelefono] = useState(perfil.telefono ?? ''), [aviso, setAviso] = useState('');
  const m = useAppMutation();
  function guardar() {
    if (!nombre.trim() || nombre.trim().length > 120 || telefono.trim().length > 30) { m.setError('Completá tu nombre (hasta 120 caracteres) y un teléfono de hasta 30.'); return; }
    setAviso(''); void m.run(signal => api.guardarPerfil(nombre, telefono, signal), p => { setNombre(p.nombre); setTelefono(p.telefono ?? ''); setAviso('Tu perfil se guardó correctamente.'); });
  }
  return <><Text style={s.body}>{perfil.email}</Text>{!perfil.activo && <Text style={s.notice}>Tu perfil está inactivo. Contactá con el restaurante para poder reservar.</Text>}
    <Field label="Tu nombre" value={nombre} onChangeText={v => { setNombre(v); setAviso(''); }} maxLength={120} editable={!m.busy} />
    <Field label="Tu teléfono (opcional)" value={telefono} onChangeText={v => { setTelefono(v); setAviso(''); }} maxLength={30} keyboardType="phone-pad" editable={!m.busy} />
    <ErrorText error={m.error} />{!!aviso && <Text accessibilityRole="alert" style={s.notice}>{aviso}</Text>}
    <RemoteButton title={m.busy ? 'Guardando…' : 'Guardar mi perfil'} disabled={m.busy} onPress={guardar} />
  </>;
}
export default function MiPerfil() {
  const { clienteAppApi: api } = useRemoteSession();
  const q = useRemoteQuery(api.perfil);
  return <AppPage title="Mi perfil"><RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} />{q.data && <PerfilForm key={`${q.data.id}:${q.data.actualizadoEn}`} perfil={q.data} />}<Logout /></AppPage>;
}
