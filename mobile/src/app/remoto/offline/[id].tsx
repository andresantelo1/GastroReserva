import { useCallback, useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClienteForm } from '../../../components/ClienteForm';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../../components/RemoteUi';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useOfflineCache } from '../../../offline/useOfflineCache';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function EditorOffline() {
  const id = leerIdPositivo(useLocalSearchParams<{ id: string }>().id);
  const cache = useOfflineCache(); const router = useRouter(); const montado = useRef(true);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);
  const query = useRemoteQuery(useCallback(async () => {
    if (!id) throw new Error('ID de cliente inválido.');
    const copia = (await cache.listar()).find(c => c.cliente.id === id);
    if (!copia) throw new Error('Este cliente no está descargado para tu cuenta. Volvé al listado.');
    return copia;
  }, [cache, id]));
  if (!query.data) return <RemotePage>
    <RemoteButton title="Volver a la copia local" onPress={() => router.replace('/remoto/offline')} />
    <Text style={s.title}>Editar copia local</Text><RemoteFeedback {...query} retry={query.reload} />
  </RemotePage>;
  const { cliente, pendiente } = query.data;
  const base = pendiente?.version ?? cliente.version;
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ClienteForm key={`${cliente.id}:${base}:${query.data.descargadoEn}`} clientes={[]} contexto="offline"
      cliente={{ ...cliente, telefono: cliente.telefono ?? '', ...pendiente?.datos }} textoBoton="Guardar cambio PENDIENTE"
      alGuardar={async valor => {
        await cache.guardar(cliente.id, base, valor);
        if (montado.current) router.replace('/remoto/offline');
      }} />
  </SafeAreaView>;
}
