import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Text } from 'react-native';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../../components/RemoteUi';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
import { leerIdPositivo } from '../../../utils/routeParams';
export default function DetalleClienteRemoto() {
  const id = leerIdPositivo(useLocalSearchParams<{ id: string }>().id);
  const { clientesApi } = useRemoteSession();
  const router = useRouter();
  const query = useRemoteQuery(useCallback((signal: AbortSignal) => id ? clientesApi.obtener(id, signal) : Promise.reject(new Error('ID de cliente inválido.')), [clientesApi, id]));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const writing = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { setError(''); }, [id]);
  function confirmarBaja() {
    const cliente = query.data;
    if (!cliente || !cliente.activo || writing.current) return;
    writing.current = true; setBusy(true); setError('');
    let confirmado = false;
    const desbloquear = () => { writing.current = false; if (mounted.current) setBusy(false); };
    Alert.alert('Desactivar cliente real', `¿Desactivar a ${cliente.nombre}? Se conservan su registro, reservas e historial. Podés reactivarlo editándolo.`, [
      { text: 'Cancelar', style: 'cancel', onPress: desbloquear },
      { text: 'Desactivar', style: 'destructive', onPress: () => {
        if (!mounted.current || confirmado) return;
        confirmado = true;
        void clientesApi.desactivar(cliente.id).then(() => { if (mounted.current) query.reload(); })
          .catch(e => { if (mounted.current) setError(e instanceof Error ? e.message : 'No se pudo desactivar.'); }).finally(desbloquear);
      } },
    ], { cancelable: true, onDismiss: () => { if (!confirmado) desbloquear(); } });
  }
  return <RemotePage>
    <RemoteButton title="Volver a clientes reales" disabled={busy} onPress={() => router.replace('/remoto/clientes')} />
    <RemoteFeedback {...query} retry={query.reload} />
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {query.data && <>
      <Text style={s.title}>{query.data.nombre}</Text><Text style={s.body}>Cliente real #{query.data.id}</Text>
      <Text style={s.body}>{query.data.email}</Text><Text style={s.body}>{query.data.telefono || 'Sin teléfono'}</Text>
      <Text style={s.body}>Estado: {query.data.activo ? 'Activo' : 'Inactivo'}</Text>
      <Text style={s.body}>Actualizado: {query.data.actualizadoEn}</Text>
      <RemoteButton title="Ver reservas de este cliente" disabled={busy} onPress={() => router.push({ pathname: '/remoto/reservas', params: { clienteId: String(query.data!.id) } })} />
      <RemoteButton title="Editar cliente real" disabled={busy} onPress={() => router.push({ pathname: '/remoto/clientes/editar/[id]', params: { id: String(query.data!.id) } })} />
      <RemoteButton title={busy ? 'Procesando…' : 'Desactivar cliente real'} disabled={busy || !query.data.activo} onPress={confirmarBaja} />
      <Text style={s.notice}>La baja es lógica: no borra reservas ni la cuenta vinculada. Para reactivar, editá y marcá “Cliente activo”. Crear este perfil no crea una cuenta de acceso.</Text>
    </>}
  </RemotePage>;
}
