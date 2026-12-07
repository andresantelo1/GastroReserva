import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClienteForm } from '../../../components/ClienteForm';
import { EmptyState } from '../../../components/EmptyState';
import { ReturnButton } from '../../../components/ReturnButton';
import { useGastroReserva } from '../../../state/GastroReservaContext';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function EditarClienteScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const clienteId = leerIdPositivo(id);
  const { state, dispatch } = useGastroReserva();
  const router = useRouter();
  const cliente = state.clientes.find(c => c.id === clienteId);
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    {cliente ? <ClienteForm key={cliente.id} cliente={cliente} clientes={state.clientes} textoBoton="Guardar cambios" alGuardar={valor => {
      dispatch({ type: 'CLIENTE_EDITAR', payload: { ...valor, id: cliente.id } });
      router.replace({ pathname: '/clientes/[id]', params: { id: String(cliente.id) } });
    }} /> : <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <EmptyState titulo={clienteId === null ? 'ID de cliente inválido' : 'Cliente no encontrado'} mensaje="No se puede editar este cliente. Volvé al listado." />
      <ReturnButton destinoSiNoHayHistorial="/clientes" />
    </ScrollView>}
  </SafeAreaView>;
}
