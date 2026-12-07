import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReservaForm } from '../../components/ReservaForm';
import { useGastroReserva } from '../../state/GastroReservaContext';
import { mesasFormDemo, turnosFormDemo } from '../../data/reservaFormOptions';
import { errorAltaReserva } from '../../domain/reservasLocales';

/** Guía 06: guarda en memoria, no en PostgreSQL. */
export default function NuevaReservaScreen() {
  const { state, dispatch } = useGastroReserva();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const catalogos = { clientes: state.clientes, mesas: mesasFormDemo, turnos: turnosFormDemo };
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ReservaForm {...catalogos} modo="crear" textoBoton="Guardar reserva local" errorGuardado={error} alGuardar={valor => {
      const problema = errorAltaReserva(valor, catalogos, state.reservas);
      setError(problema);
      if (problema) return false;
      dispatch({ type: 'RESERVA_CREAR', payload: valor, instante: new Date().toISOString() });
      router.replace('/reservas');
      return true;
    }} />
  </SafeAreaView>;
}
