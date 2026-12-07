import { Link, useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { ReservaCard } from '../../components/ReservaCard';
import { ReturnButton } from '../../components/ReturnButton';
import { useGastroReserva } from '../../state/GastroReservaContext';
import { palette } from '../../theme/palette';
import { leerIdPositivo } from '../../utils/routeParams';
import { permiteCancelar, permiteCorregir } from '../../domain/gastroReservaRules';

export default function ReservaDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const reservaId = leerIdPositivo(id);
  const { state, dispatch } = useGastroReserva();
  const confirmando = useRef(false);
  const reserva = state.reservas.find((item) => item.id === reservaId);
  const cliente = reserva ? state.clientes.find((item) => item.id === reserva.clienteId) : undefined;
  const historial = state.historialReservas.filter(e => e.reservaId === reservaId);

  function cancelar() {
    if (!reserva || !permiteCancelar(reserva.estado) || confirmando.current) return;
    confirmando.current = true;
    Alert.alert('Cancelar reserva de práctica', `¿Cancelar la reserva #${reserva.id}? Se conserva el registro y su historial. Sólo cambia esta demo.`, [
      { text: 'Volver', style: 'cancel', onPress: () => { confirmando.current = false; } },
      { text: 'Sí, cancelar', style: 'destructive', onPress: () => {
        dispatch({ type: 'RESERVA_CANCELAR', payload: { id: reserva.id, version: reserva.version }, instante: new Date().toISOString() });
        confirmando.current = false;
      } },
    ], { cancelable: true, onDismiss: () => { confirmando.current = false; } });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReturnButton destinoSiNoHayHistorial="/reservas" />
        {!reserva ? (
          <>
            <EmptyState titulo={reservaId === null ? 'ID de reserva inválido' : 'Reserva no encontrada'}
              mensaje={reservaId === null ? 'La dirección necesita un número entero positivo.' : 'No existe esa reserva en los datos de ejemplo.'} />
            <Link href="/reservas" replace asChild>
              <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Ir a reservas</Text></Pressable>
            </Link>
          </>
        ) : (
          <>
            <Text accessibilityRole="header" style={styles.title}>Reserva #{reserva.id}</Text>
            <ReservaCard reserva={reserva} nombreCliente={cliente?.nombre ?? 'Cliente no disponible'} />
            {cliente ? (
              <Link href={{ pathname: '/clientes/[id]', params: { id: String(cliente.id) } }} asChild>
                <Pressable accessibilityRole="link" style={styles.button}>
                  <Text style={styles.link}>Ver cliente: {cliente.nombre} →</Text>
                </Pressable>
              </Link>
            ) : <EmptyState titulo="Cliente no disponible" mensaje="La reserva no tiene un cliente coincidente en los datos de ejemplo." />}
            <Text style={styles.body}>Observaciones: {reserva.observaciones || 'Sin observaciones'} · Versión {reserva.version}</Text>
            {permiteCorregir(reserva.estado) && <Link href={{ pathname: '/reservas/editar/[id]', params: { id: String(reserva.id) } }} asChild>
              <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Corregir cliente y observaciones</Text></Pressable>
            </Link>}
            {permiteCancelar(reserva.estado) && <Pressable accessibilityRole="button" style={styles.button} onPress={cancelar}>
              <Text style={styles.link}>Cancelar reserva local</Text>
            </Pressable>}
            <Text style={styles.body}>Sólo memoria: no se modifica PostgreSQL. Cancelar no elimina la reserva ni su historial.</Text>
            <Text accessibilityRole="header" style={styles.heading}>Historial de esta sesión</Text>
            {!historial.length && <Text style={styles.body}>No hay movimientos registrados en esta sesión para este ejemplo inicial.</Text>}
            {historial.map(e => <View key={e.id} style={styles.evento}>
              <Text style={styles.link}>{({ CREACION: 'Creación', CORRECCION_CLIENTE: 'Corrección de cliente / observaciones', CANCELACION: 'Cancelación' })[e.tipo]}</Text>
              <Text style={styles.body}>{e.motivo}</Text>
              <Text style={styles.body}>Cliente #{e.antes?.clienteId ?? '—'} → #{e.despues.clienteId} · {e.antes?.estado ?? 'Sin estado'} → {e.despues.estado}</Text>
              {e.tipo === 'CORRECCION_CLIENTE' && <Text style={styles.body}>Observaciones: {e.antes?.observaciones || '(vacías)'} → {e.despues.observaciones || '(vacías)'}</Text>}
              <Text style={styles.body}>{e.actor} (sin usuario real) · {e.creadoEn}</Text>
            </View>)}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  title: { color: palette.text, fontSize: 26, fontWeight: '700' },
  heading: { color: palette.text, fontSize: 20, fontWeight: '700' },
  evento: { backgroundColor: palette.surface, padding: 14, gap: 8, borderColor: palette.border, borderWidth: 1, borderRadius: 12 },
  body: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  button: { padding: 16, minHeight: 48, backgroundColor: palette.primarySoft, borderRadius: 10 },
  link: { color: palette.primary, fontSize: 16, fontWeight: '600' },
});
