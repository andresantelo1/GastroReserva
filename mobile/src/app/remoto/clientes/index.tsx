import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../../components/RemoteUi';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
export default function ClientesRemotos() {
  const { clientesApi } = useRemoteSession();
  const router = useRouter();
  const query = useRemoteQuery(useCallback((signal: AbortSignal) => clientesApi.listar(signal), [clientesApi]));
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}><FlatList
    contentContainerStyle={s.content} data={query.data ?? []} keyExtractor={item => String(item.id)}
    refreshing={query.loading} onRefresh={query.reload}
    ListHeaderComponent={<View style={{ gap: 14 }}>
      <RemoteButton title="Volver a datos reales" onPress={() => router.replace('/remoto')} />
      <Text style={s.title}>Clientes guardados · API</Text>
      <Text style={s.body}>Incluye activos e inactivos. No son los cuatro ejemplos de la práctica local.</Text>
      <RemoteButton title="Crear cliente real" onPress={() => router.push('/remoto/clientes/nuevo')} />
      <RemoteButton title="Actualizar listado" disabled={query.loading} onPress={query.reload} />
      <RemoteFeedback loading={query.loading} error={query.error} retry={query.reload} />
    </View>}
    ListEmptyComponent={!query.loading && !query.error ? <Text style={s.body}>No existen clientes en esta base.</Text> : null}
    renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityLabel={`Ver cliente real ${item.nombre}`} style={s.card}
      onPress={() => router.push({ pathname: '/remoto/clientes/[id]', params: { id: String(item.id) } })}>
      <Text style={s.title}>{item.nombre}</Text><Text style={s.body}>{item.email}</Text>
      <Text style={s.body}>#{item.id} · {item.activo ? 'Activo' : 'Inactivo'}</Text>
    </Pressable>} />
  </SafeAreaView>;
}
