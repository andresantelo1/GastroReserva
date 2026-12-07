import { useCallback, useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClienteForm } from '../../../../components/ClienteForm';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../../../components/RemoteUi';
import { useRemoteQuery } from '../../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../../state/RemoteSessionContext';
import { leerIdPositivo } from '../../../../utils/routeParams';
export default function EditarClienteRemoto() {
  const id = leerIdPositivo(useLocalSearchParams<{ id: string }>().id);
  const { clientesApi } = useRemoteSession();
  const router = useRouter();
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const query = useRemoteQuery(useCallback((signal: AbortSignal) => id ? clientesApi.obtener(id, signal) : Promise.reject(new Error('ID de cliente inválido.')), [clientesApi, id]));
  if (!query.data) return <RemotePage><RemoteButton title="Volver a clientes reales" onPress={() => router.replace('/remoto/clientes')} />
    <Text style={s.title}>Editar cliente real</Text><RemoteFeedback {...query} retry={query.reload} /></RemotePage>;
  const cliente = query.data;
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ClienteForm key={`${cliente.id}:${cliente.actualizadoEn}`} clientes={[]} cliente={{ ...cliente, telefono: cliente.telefono ?? '' }} contexto="remoto" textoBoton="Actualizar en PostgreSQL" alGuardar={async valor => {
      await clientesApi.editar(cliente.id, valor);
      if (mounted.current) router.replace({ pathname: '/remoto/clientes/[id]', params: { id: String(cliente.id) } });
    }} />
  </SafeAreaView>;
}
