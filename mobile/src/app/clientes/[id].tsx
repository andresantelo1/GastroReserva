import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { ReservaNavegable } from '../../components/ReservaNavegable';
import { ReturnButton } from '../../components/ReturnButton';
import { useGastroReserva } from '../../state/GastroReservaContext';
import { puedeEliminarCliente, reservasDe } from '../../domain/gastroReservaRules';
import { palette } from '../../theme/palette';
import { leerIdPositivo } from '../../utils/routeParams';

export default function ClienteDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const clienteId = leerIdPositivo(id);
  const router = useRouter();
  const { state, dispatch } = useGastroReserva();
  const cliente = state.clientes.find((item) => item.id === clienteId);
  const reservas = cliente ? reservasDe(cliente.id, state.reservas) : [];

  function eliminar() {
    if (!cliente) return;
    if (!puedeEliminarCliente(cliente.id, state.reservas, state.historialReservas)) {
      Alert.alert('No se puede eliminar', 'Este cliente tiene reservas o movimientos históricos. Conservamos su historial; podés desactivarlo desde Editar cliente.');
      return;
    }
    Alert.alert('Eliminar cliente de práctica', `¿Eliminar a ${cliente.nombre} de la memoria de esta demo? No modifica la base de datos.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {
        dispatch({ type: 'CLIENTE_ELIMINAR', payload: { id: cliente.id } });
        router.replace('/clientes');
      } },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReturnButton destinoSiNoHayHistorial="/clientes" />
        {!cliente ? (
          <>
            <EmptyState titulo={clienteId === null ? 'ID de cliente inválido' : 'Cliente no encontrado'}
              mensaje={clienteId === null ? 'La dirección necesita un número entero positivo.' : 'No existe ese cliente en los datos de ejemplo.'} />
            <Link href="/clientes" replace asChild>
              <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Ir a clientes</Text></Pressable>
            </Link>
          </>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.body}>Cliente #{cliente.id}</Text>
              <Text accessibilityRole="header" style={styles.title}>{cliente.nombre}</Text>
              <Text style={styles.body}>{cliente.email}</Text>
              {cliente.telefono ? <Text style={styles.body}>Teléfono: {cliente.telefono}</Text> : null}
              <Text style={styles.status}>{cliente.activo ? 'Activo' : 'Inactivo'}</Text>
              {!cliente.activo && <Text style={styles.body}>Se conserva su historial. No se permiten nuevas reservas para un cliente inactivo.</Text>}
            </View>
            <Link href={{ pathname: '/clientes/editar/[id]', params: { id: String(cliente.id) } }} asChild>
              <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Editar cliente</Text></Pressable>
            </Link>
            <Pressable accessibilityRole="button" style={styles.button} onPress={eliminar}>
              <Text style={styles.link}>Eliminar cliente de práctica</Text>
            </Pressable>
            <Text accessibilityRole="header" style={styles.heading}>Reservas de {cliente.nombre}</Text>
            <Text style={styles.body}>{reservas.length} {reservas.length === 1 ? 'reserva asociada' : 'reservas asociadas'}</Text>
            {reservas.length === 0
              ? <EmptyState titulo="Sin reservas" mensaje="Este cliente todavía no tiene reservas de ejemplo." />
              : reservas.map((reserva) => <ReservaNavegable key={reserva.id} reserva={reserva} nombreCliente={cliente.nombre} />)}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  card: { padding: 18, gap: 10, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: 14 },
  title: { color: palette.text, fontSize: 26, fontWeight: '700' },
  heading: { color: palette.text, fontSize: 20, fontWeight: '700' },
  body: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  status: { color: palette.primary, fontWeight: '700' },
  button: { padding: 14, minHeight: 48, backgroundColor: palette.primarySoft, borderRadius: 10 },
  link: { color: palette.primary, fontSize: 16, fontWeight: '600' },
});
