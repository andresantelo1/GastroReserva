import { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useAppMutation } from '../../hooks/useAppMutation';
import { enteroTexto } from '../../domain/appRules';
import { esFechaValida } from '../../domain/validaciones';
import { AppPage, Choice, Confirm, ErrorText, Field } from '../../components/AppUi';
import { RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';
export default function AbrirMesaScreen() {
  const { meseroApi: api } = useRemoteSession();
  const q = useRemoteQuery(api.mesas), m = useAppMutation(), router = useRouter();
  const [mesa, setMesa] = useState<number | null>(null), [personas, setPersonas] = useState('2'), [fecha, setFecha] = useState(''), [hora, setHora] = useState('');
  function abrir() {
    const elegida = q.data?.find(t => t.id === mesa);
    if (!elegida || !enteroTexto(personas, elegida.capacidad)) { m.setError('Elegí una mesa y una cantidad de personas dentro de su capacidad.'); return; }
    if (!esFechaValida(fecha) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora.trim())) { m.setError('Ingresá fecha AAAA-MM-DD y hora HH:MM válidas para el final previsto.'); return; }
    void m.run(signal => api.abrir(elegida.id, Number(personas), `${fecha.trim()}T${hora.trim()}:00`, signal), () => router.replace('/atencion'));
  }
  return <AppPage title="Atender sin reserva">
    <Text style={s.body}>Indicá cuándo estimás que terminará la visita, en horario del restaurante. El servidor verificará capacidad y reservas superpuestas.</Text>
    <RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} />
    {q.data?.length === 0 && <Text style={s.notice}>No hay mesas disponibles.</Text>}
    {q.data?.map(t => <Choice key={t.id} title={`Mesa ${t.numero} · ${t.zona.nombre} · hasta ${t.capacidad}`} selected={mesa === t.id} disabled={m.busy} onPress={() => setMesa(t.id)} />)}
    <Field label="Personas" value={personas} onChangeText={setPersonas} keyboardType="number-pad" maxLength={10} editable={!m.busy} />
    <Field label="Fecha de finalización (AAAA-MM-DD)" value={fecha} onChangeText={setFecha} maxLength={10} editable={!m.busy} />
    <Field label="Hora de finalización (HH:MM)" value={hora} onChangeText={setHora} maxLength={5} editable={!m.busy} />
    <ErrorText error={m.error} /><Confirm title="Abrir atención" message="Se ocupará esta mesa para una visita sin reserva." disabled={m.busy || !mesa} onConfirm={abrir} />
  </AppPage>;
}
