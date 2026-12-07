import { useCallback } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../../components/RemoteUi';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function ReservasRemotas() {
  const { clienteId: parametro } = useLocalSearchParams<{ clienteId?: string }>();
  const clienteId = parametro === undefined ? undefined : leerIdPositivo(parametro);
  const { reservasApi } = useRemoteSession();
  const router = useRouter();
  const query = useRemoteQuery(useCallback((signal: AbortSignal) => clienteId === null
    ? Promise.reject(new Error('ID de cliente inválido.')) : reservasApi.listar(clienteId, signal), [reservasApi, clienteId]));
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}><FlatList
    contentContainerStyle={s.content} data={query.data ?? []} keyExtractor={r => String(r.id)} refreshing={query.loading} onRefresh={query.reload}
    ListHeaderComponent={<View style={{ gap: 14 }}>
      <RemoteButton title="Volver a datos reales" onPress={() => router.replace('/remoto')} />
      <Text style={s.title}>Reservas guardadas · API</Text>
      <Text style={s.body}>{clienteId ? `Filtro del servidor: cliente #${clienteId}.` : 'Agenda real del restaurante.'} Incluye reservas canceladas para conservar su historial.</Text>
      {parametro !== undefined && <RemoteButton title="Ver todas las reservas" onPress={() => router.replace('/remoto/reservas')} />}
      <RemoteButton title="Crear reserva real" onPress={() => router.push('/remoto/reservas/nuevo')} />
      <RemoteButton title="Actualizar reservas" disabled={query.loading} onPress={query.reload} />
      <RemoteFeedback {...query} retry={query.reload} />
    </View>}
    ListEmptyComponent={!query.loading && !query.error ? <Text style={s.body}>No hay reservas para esta consulta.</Text> : null}
    renderItem={({ item: r }) => <Pressable accessibilityRole="button" accessibilityLabel={`Ver reserva real ${r.id}`} style={s.card}
      onPress={() => router.push({ pathname: '/remoto/reservas/[id]', params: { id: String(r.id) } })}>
      <Text style={s.title}>Reserva #{r.id}</Text><Text style={s.body}>{r.cliente.nombre} · cliente #{r.cliente.id}</Text>
      <Text style={s.body}>{r.fecha} · {r.turno.nombre} · Mesa {r.mesa.numero}</Text>
      <Text style={s.body}>{r.cantidadPersonas} personas · {r.estado} · versión {r.version}</Text>
    </Pressable>} /></SafeAreaView>;
}
