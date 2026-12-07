import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useAppMutation } from '../../hooks/useAppMutation';
import { puedeOpinar } from '../../domain/appRules';
import { AppPage, Choice, Confirm, ErrorText, Field } from '../../components/AppUi';
import { RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';
export default function MisOpiniones() {
  const { clienteAppApi: api } = useRemoteSession();
  const q = useRemoteQuery(useCallback(async (signal: AbortSignal) => { const [reservas, opiniones] = await Promise.all([api.reservas(signal), api.opiniones(signal)]); return { reservas, opiniones }; }, [api]));
  const m = useAppMutation(), [reserva, setReserva] = useState<number | null>(null), [puntos, setPuntos] = useState(5), [comentario, setComentario] = useState(''), [aviso, setAviso] = useState('');
  const elegibles = q.data?.reservas.filter(r => puedeOpinar(r.estado, q.data!.opiniones.some(o => o.reservaId === r.id)));
  function enviar() {
    if (!reserva || !elegibles?.some(r => r.id === reserva)) { m.setError('Elegí una visita finalizada que aún no tenga opinión.'); return; }
    if (!comentario.trim() || comentario.trim().length > 1000) { m.setError('Escribí tu comentario (hasta 1000 caracteres).'); return; }
    void m.run(signal => api.opinar(reserva, puntos, comentario, signal), () => { setReserva(null); setComentario(''); setAviso('¡Gracias! Tu opinión quedó guardada.'); q.reload(); });
  }
  return <AppPage title="¿Cómo estuvo tu visita?">
    <Text style={s.body}>Una opinión por reserva, después de que el restaurante finalice la visita.</Text>
    <RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} /><ErrorText error={m.error} />{!!aviso && <Text accessibilityRole="alert" style={s.notice}>{aviso}</Text>}
    {elegibles?.length === 0 && <Text style={s.notice}>No tenés visitas finalizadas pendientes de valorar.</Text>}
    {!!elegibles?.length && <>
      {elegibles.map(r => <Choice key={r.id} title={`Reserva #${r.id} · ${r.fecha} · ${r.turno.nombre}`} selected={reserva === r.id} disabled={m.busy} onPress={() => setReserva(r.id)} />)}
      <Text style={s.body}>Puntuación: 1 es muy mala y 5 es excelente.</Text>
      {[1, 2, 3, 4, 5].map(p => <Choice key={p} title={`${p} de 5`} selected={puntos === p} disabled={m.busy} onPress={() => setPuntos(p)} />)}
      <Field label="Tu comentario" value={comentario} onChangeText={setComentario} maxLength={1000} multiline editable={!m.busy} />
      <Confirm title="Enviar opinión" message="¿Guardar tu valoración? Se admite una sola opinión por visita." disabled={m.busy || !reserva} onConfirm={enviar} />
    </>}
    <Text style={s.title}>Mis opiniones enviadas</Text>
    {q.data?.opiniones.length === 0 && <Text style={s.body}>Todavía no enviaste opiniones.</Text>}
    {q.data?.opiniones.map(o => <View key={o.id} style={s.card}><Text style={s.body}>Reserva #{o.reservaId} · {o.puntuacion}/5</Text><Text style={s.body}>{o.comentario}</Text></View>)}
  </AppPage>;
}
