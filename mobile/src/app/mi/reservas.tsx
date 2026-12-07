import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useAppMutation } from '../../hooks/useAppMutation';
import { puedeCancelar, etiquetasEstado } from '../../domain/appRules';
import { AppPage, AppLink, Choice, Confirm, ErrorText } from '../../components/AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';
export default function MisReservas() {
  const { clienteAppApi: api } = useRemoteSession();
  const q = useRemoteQuery(api.reservas), m = useAppMutation();
  const [soloProximas, setSoloProximas] = useState(false), [aviso, setAviso] = useState('');
  const filas = q.data?.filter(r => !soloProximas || ['SOLICITADA', 'CONFIRMADA', 'SENTADA'].includes(r.estado));
  return <AppPage title="Mis reservas">
    <AppLink title="Hacer una reserva" href="/mi/reservar" />
    <RemoteButton title="Actualizar reservas" onPress={q.reload} disabled={q.loading || m.busy} />
    <Choice title="Mostrar sólo reservas vigentes" selected={soloProximas} onPress={() => setSoloProximas(!soloProximas)} />
    <RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} /><ErrorText error={m.error} />
    {!!aviso && <Text accessibilityRole="alert" style={s.notice}>{aviso}</Text>}
    {filas?.length === 0 && <Text style={s.body}>No tenés reservas en esta vista.</Text>}
    {filas?.map(r => <View key={r.id} style={s.card}>
      <Text style={s.title}>Reserva #{r.id}</Text><Text style={s.notice}>{etiquetasEstado[r.estado]}</Text>
      <Text style={s.body}>{r.fecha} · {r.turno.nombre} · {r.turno.horaInicio.slice(0, 5)}–{r.turno.horaFin.slice(0, 5)}</Text>
      <Text style={s.body}>Mesa {r.mesa.numero} · {r.mesa.zona.nombre} · {r.cantidadPersonas} personas</Text>
      {!!r.observaciones && <Text style={s.body}>{r.observaciones}</Text>}
      {puedeCancelar(r.estado) && <Confirm title={`Cancelar reserva #${r.id}`} message="Se liberará tu mesa. La cancelación se conserva en tu historial y no puede deshacerse." disabled={m.busy} onConfirm={() => { void m.run(signal => api.cancelar(r.id, signal), () => { setAviso(`Reserva #${r.id} cancelada.`); q.reload(); }); }} />}
      {r.estado === 'FINALIZADA' && <AppLink title="Valorar mi visita" href="/mi/opiniones" />}
    </View>)}
  </AppPage>;
}
