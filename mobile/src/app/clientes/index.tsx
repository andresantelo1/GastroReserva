import { Link, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClienteCard } from '../../components/ClienteCard';
import { EmptyState } from '../../components/EmptyState';
import { useGastroReserva } from '../../state/GastroReservaContext';
import { reservasDe } from '../../domain/gastroReservaRules';
import { palette } from '../../theme/palette';

export default function ClientesScreen() {
  const router = useRouter();
  const { state } = useGastroReserva();
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <FlatList data={state.clientes} keyExtractor={(cliente) => String(cliente.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={<View>
          <Text style={styles.intro}>Elegí un cliente para abrir su ficha y sus reservas.</Text>
          <Link href="/clientes/nuevo" asChild><Pressable accessibilityRole="link" style={styles.button}>
            <Text style={styles.buttonText}>+ Crear cliente</Text>
          </Pressable></Link>
        </View>}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <ClienteCard cliente={item} seleccionado={false}
            cantidadReservas={reservasDe(item.id, state.reservas).length}
            ayudaAccesible="Abre la ficha del cliente con sus reservas"
            alSeleccionar={() => router.push({ pathname: '/clientes/[id]', params: { id: String(item.id) } })} />
        )}
        ListEmptyComponent={<EmptyState titulo="Sin clientes" mensaje="No hay clientes de ejemplo para mostrar." />}
        ListFooterComponent={<Text style={styles.footer}>{state.clientes.length} clientes locales. Directorio ficticio; los cambios se pierden al recargar.</Text>} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  intro: { color: palette.text, fontSize: 17, lineHeight: 24, marginBottom: 20 },
  separator: { height: 14 },
  button: { minHeight: 48, padding: 16, backgroundColor: palette.primary, borderRadius: 12, marginBottom: 20 },
  buttonText: { color: palette.onPrimary, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  footer: { color: palette.muted, lineHeight: 21, marginTop: 20 },
});
