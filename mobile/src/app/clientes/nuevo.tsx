import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClienteForm } from '../../components/ClienteForm';
import { useGastroReserva } from '../../state/GastroReservaContext';

export default function NuevoClienteScreen() {
  const { state, dispatch } = useGastroReserva();
  const router = useRouter();
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ClienteForm clientes={state.clientes} alGuardar={valor => {
      dispatch({ type: 'CLIENTE_CREAR', payload: valor });
      router.replace('/clientes');
    }} />
  </SafeAreaView>;
}
