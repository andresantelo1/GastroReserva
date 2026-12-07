import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReservaForm } from '../../../components/ReservaForm';
import { EmptyState } from '../../../components/EmptyState';
import { ReturnButton } from '../../../components/ReturnButton';
import { useGastroReserva } from '../../../state/GastroReservaContext';
import { mesasFormDemo, turnosFormDemo } from '../../../data/reservaFormOptions';
import { errorCorreccionReserva } from '../../../domain/reservasLocales';
import { permiteCorregir } from '../../../domain/gastroReservaRules';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function EditarReservaScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const reservaId = leerIdPositivo(id);
  const { state, dispatch } = useGastroReserva();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const reserva = state.reservas.find(r => r.id === reservaId);
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    {!reserva || !permiteCorregir(reserva.estado) ? <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <EmptyState titulo={!reserva ? reservaId === null ? 'ID de reserva inválido' : 'Reserva no encontrada' : 'No se puede corregir'}
        mensaje="Sólo una reserva SOLICITADA permite cambiar cliente y observaciones. La programación y el historial se conservan." />
      <ReturnButton destinoSiNoHayHistorial="/reservas" />
    </ScrollView> : <ReservaForm key={`${reserva.id}:${reserva.version}`} modo="corregir" textoBoton="Guardar corrección local" errorGuardado={error}
      clientes={state.clientes} mesas={mesasFormDemo} turnos={turnosFormDemo}
      valorInicial={{ clienteId: reserva.clienteId, mesaId: reserva.mesaId, turnoId: reserva.turnoId, fecha: reserva.fecha,
        cantidadPersonas: String(reserva.cantidadPersonas), observaciones: reserva.observaciones }}
      alGuardar={(valor, motivo) => {
        const datos = { id: reserva.id, clienteId: valor.clienteId, observaciones: valor.observaciones, motivo, version: reserva.version };
        const problema = errorCorreccionReserva(datos, state.reservas.find(r => r.id === reserva.id), state.clientes);
        setError(problema);
        if (problema) return false;
        dispatch({ type: 'RESERVA_CORREGIR', payload: datos, instante: new Date().toISOString() });
        router.replace({ pathname: '/reservas/[id]', params: { id: String(reserva.id) } });
        return true;
      }} />}
  </SafeAreaView>;
}
