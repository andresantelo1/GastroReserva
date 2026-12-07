import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReservaForm } from '../../../components/ReservaForm';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../../components/RemoteUi';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
export default function NuevaReservaRemota() {
  const { clientesApi, reservasApi } = useRemoteSession();
  const router = useRouter();
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const query = useRemoteQuery(useCallback(async (signal: AbortSignal) => {
    const [clientes, mesas, turnos] = await Promise.all([clientesApi.listar(signal), reservasApi.mesas(signal), reservasApi.turnos(signal)]);
    return { clientes: clientes.map(c => ({ ...c, telefono: c.telefono ?? '' })), mesas, turnos };
  }, [clientesApi, reservasApi]));
  const datos = query.data;
  if (!datos || !datos.clientes.some(c => c.activo) || !datos.mesas.some(m => m.activa) || !datos.turnos.some(t => t.activo)) return <RemotePage>
    <RemoteButton title="Volver a reservas reales" onPress={() => router.replace('/remoto/reservas')} />
    <Text style={s.title}>Nueva reserva real</Text><RemoteFeedback {...query} retry={query.reload} />
    {datos && <><Text style={s.notice}>Necesitás al menos un cliente, una mesa y un turno activos en la base real. Creá el cliente aquí; prepará mesas y turnos desde la administración web.</Text>
      <RemoteButton title="Ir a clientes reales" onPress={() => router.push('/remoto/clientes')} />
      <RemoteButton title="Volver a consultar catálogos" onPress={query.reload} /></>}
  </RemotePage>;
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ReservaForm {...datos} contexto="remoto" modo="crear" textoBoton="Guardar reserva en PostgreSQL" alVolver={() => router.replace('/remoto/reservas')} alGuardar={async valor => {
      const creada = await reservasApi.crear(valor);
      if (mounted.current) router.replace({ pathname: '/remoto/reservas/[id]', params: { id: String(creada.id) } });
    }} />
  </SafeAreaView>;
}
