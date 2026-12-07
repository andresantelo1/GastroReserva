import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { ReservaNavegable } from '../../components/ReservaNavegable';
import { useGastroReserva } from '../../state/GastroReservaContext';
import { palette } from '../../theme/palette';
import { useGastroReservaStats } from '../../hooks/useGastroReservaStats';

export default function ReservasScreen() {
  const { state } = useGastroReserva();
  const resumen = useGastroReservaStats();
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <FlatList data={state.reservas} keyExtractor={(reserva) => String(reserva.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={<View>
          <Text style={styles.intro}>Todas las reservas de ejemplo. Tocá una para ver su detalle.</Text>
          <Link href="/reservas/nuevo" asChild><Pressable accessibilityRole="link" style={styles.boton}>
            <Text style={styles.botonTexto}>+ Crear reserva local</Text>
          </Pressable></Link>
          <Text style={styles.intro}>Crear, corregir y cancelar sólo en memoria. Las canceladas conservan su historial.</Text>
        </View>}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <ReservaNavegable reserva={item}
            nombreCliente={state.clientes.find((cliente) => cliente.id === item.clienteId)?.nombre ?? 'Cliente no disponible'} />
        )}
        ListEmptyComponent={<EmptyState titulo="Sin reservas" mensaje="No hay reservas de ejemplo para mostrar." />}
        ListFooterComponent={<Text style={styles.footer}>{resumen.reservas} reservas locales · {resumen.vigentes} vigentes. No se crean ni modifican reservas reales.</Text>} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  intro: { color: palette.text, fontSize: 17, lineHeight: 24, marginBottom: 20 },
  separator: { height: 14 },
  boton: { minHeight: 48, padding: 16, backgroundColor: palette.primary, borderRadius: 12, marginBottom: 14 },
  botonTexto: { color: palette.onPrimary, fontWeight: '800', textAlign: 'center', fontSize: 16 },
  footer: { color: palette.muted, lineHeight: 21, marginTop: 20 },
});
