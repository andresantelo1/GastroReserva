import { useCallback, useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReservaForm } from '../../../../components/ReservaForm';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../../../components/RemoteUi';
import { useRemoteQuery } from '../../../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../../../state/RemoteSessionContext';
import { leerIdPositivo } from '../../../../utils/routeParams';
import { permiteCorregir } from '../../../../domain/gastroReservaRules';
export default function CorregirReservaRemota() {
  const id = leerIdPositivo(useLocalSearchParams<{ id: string }>().id);
  const { clientesApi, reservasApi } = useRemoteSession();
  const router = useRouter();
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const query = useRemoteQuery(useCallback(async (signal: AbortSignal) => {
    if (!id) throw new Error('ID de reserva inválido.');
    const [reserva, clientes] = await Promise.all([reservasApi.obtener(id, signal), clientesApi.listar(signal)]);
    return { reserva, clientes: clientes.map(c => ({ ...c, telefono: c.telefono ?? '' })) };
  }, [id, reservasApi, clientesApi]));
  if (!query.data || !permiteCorregir(query.data.reserva.estado)) return <RemotePage>
    <RemoteButton title="Volver a reservas reales" onPress={() => router.replace('/remoto/reservas')} />
    <Text style={s.title}>Corregir reserva real</Text><RemoteFeedback {...query} retry={query.reload} />
    {query.data && <Text style={s.notice}>Sólo una reserva SOLICITADA permite corregir cliente y observaciones. Estado actual: {query.data.reserva.estado}.</Text>}
  </RemotePage>;
  const { reserva: r, clientes } = query.data;
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ReservaForm key={`${r.id}:${r.version}`} clientes={clientes} mesas={[]} turnos={[]} contexto="remoto" modo="corregir"
      valorInicial={{ clienteId: r.cliente.id, mesaId: r.mesa.id, turnoId: r.turno.id, fecha: r.fecha, cantidadPersonas: String(r.cantidadPersonas), observaciones: r.observaciones ?? '' }}
      programacion={`${r.fecha} · ${r.turno.nombre} · Mesa ${r.mesa.numero} · ${r.cantidadPersonas} personas · versión ${r.version}`}
      textoBoton="Guardar corrección en PostgreSQL" alVolver={() => router.replace('/remoto/reservas')} alRecargar={query.reload} alGuardar={async (valor, motivo) => {
        await reservasApi.corregir(r.id, { clienteId: valor.clienteId, observaciones: valor.observaciones, motivo, version: r.version });
        if (mounted.current) router.replace({ pathname: '/remoto/reservas/[id]', params: { id: String(r.id) } });
      }} />
  </SafeAreaView>;
}
