import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Text, TextInput, View } from 'react-native';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../../components/RemoteUi';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
import { leerIdPositivo } from '../../../utils/routeParams';
import { permiteCancelar, permiteCorregir } from '../../../domain/gastroReservaRules';
export default function DetalleReservaRemota() {
  const id = leerIdPositivo(useLocalSearchParams<{ id: string }>().id);
  const { reservasApi } = useRemoteSession();
  const router = useRouter();
  const query = useRemoteQuery(useCallback(async (signal: AbortSignal) => {
    if (!id) throw new Error('ID de reserva inválido.');
    const [reserva, historial] = await Promise.all([reservasApi.obtener(id, signal), reservasApi.historial(id, signal)]);
    return { reserva, historial };
  }, [id, reservasApi]));
  const [motivo, setMotivo] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const writing = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { setMotivo(''); setError(''); }, [id]);
  const r = query.data?.reserva;
  function confirmarCancelacion() {
    if (!r || !permiteCancelar(r.estado) || writing.current) return;
    if (!motivo.trim() || motivo.trim().length > 500) { setError('Escribí el motivo de cancelación (máximo 500 caracteres).'); return; }
    writing.current = true; setBusy(true); setError(''); let confirmado = false;
    const desbloquear = () => { writing.current = false; if (mounted.current) setBusy(false); };
    const reservaId = r.id, razon = motivo.trim();
    Alert.alert('Cancelar reserva real', `¿Cancelar la reserva #${reservaId}? Se conserva el registro y su historial. No se puede reactivar.`, [
      { text: 'Volver sin cancelar', style: 'cancel', onPress: desbloquear },
      { text: 'Confirmar cancelación', style: 'destructive', onPress: () => {
        if (!mounted.current || confirmado) return; confirmado = true;
        void reservasApi.cancelar(reservaId, razon).then(() => { if (mounted.current) { setMotivo(''); query.reload(); } })
          .catch(e => { if (mounted.current) setError((e instanceof Error ? e.message : 'No se pudo cancelar.') + ' Si hubo un corte, volvé a consultar antes de repetir.'); })
          .finally(desbloquear);
      } },
    ], { cancelable: true, onDismiss: () => { if (!confirmado) desbloquear(); } });
  }
  return <RemotePage>
    <RemoteButton title="Volver a reservas reales" disabled={busy} onPress={() => router.replace('/remoto/reservas')} />
    <RemoteFeedback {...query} retry={query.reload} />
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {r && <>
      <Text style={s.title}>Reserva real #{r.id}</Text><Text style={s.body}>{r.estado} · versión {r.version}</Text>
      <Text style={s.body}>{r.cliente.nombre} · cliente #{r.cliente.id}</Text>
      <Text style={s.body}>{r.fecha} · {r.turno.nombre} · Mesa {r.mesa.numero} · {r.cantidadPersonas} personas</Text>
      <Text style={s.body}>{r.inicio} → {r.fin}</Text><Text style={s.body}>{r.observaciones || 'Sin observaciones'}</Text>
      <RemoteButton title="Ver cliente asociado" disabled={busy} onPress={() => router.push({ pathname: '/remoto/clientes/[id]', params: { id: String(r.cliente.id) } })} />
      <RemoteButton title="Actualizar ficha e historial" disabled={busy || query.loading} onPress={query.reload} />
      {permiteCorregir(r.estado) && <RemoteButton title="Corregir cliente y observaciones" disabled={busy} onPress={() => router.push({ pathname: '/remoto/reservas/editar/[id]', params: { id: String(r.id) } })} />}
      {permiteCancelar(r.estado) && <>
        <Text style={s.body}>Motivo de cancelación</Text>
        <TextInput accessibilityLabel="Motivo de cancelación" value={motivo} onChangeText={setMotivo} editable={!busy} multiline style={s.input} />
        <RemoteButton title={busy ? 'Procesando…' : 'Cancelar reserva real'} disabled={busy} onPress={confirmarCancelacion} />
      </>}
      <Text style={s.notice}>No se borran reservas ni se reprograman desde esta corrección. El backend valida permisos y estados; cancelar libera capacidad y conserva la auditoría.</Text>
      <Text style={s.title}>Historial del servidor</Text>
      {query.data!.historial.length === 0 && <Text style={s.body}>No hay eventos en esta respuesta.</Text>}
      {query.data!.historial.map(e => <View key={e.id} style={s.card}>
        <Text style={s.body}>{e.tipoEvento} · {e.estadoAnterior ?? 'Inicio'} → {e.estadoNuevo}</Text>
        <Text style={s.body}>{e.motivo ?? 'Sin motivo'} · {e.cambiadoPorNombre}</Text><Text style={s.body}>{e.creadoEn}</Text>
        {e.tipoEvento === 'CORRECCION_CLIENTE' && <Text style={s.body}>Cliente #{e.clienteAnteriorId} → #{e.clienteNuevoId}{'\n'}Observaciones: {e.observacionesAnteriores || 'Sin observaciones'} → {e.observacionesNuevas || 'Sin observaciones'}</Text>}
      </View>)}
    </>}
  </RemotePage>;
}
