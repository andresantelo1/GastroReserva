import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { palette } from '../theme/palette';

export default function NotFoundScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <EmptyState titulo="Ruta desconocida" mensaje="Esta dirección no corresponde a ninguna pantalla de GastroReserva. No es un cliente o una reserva inexistente: falta la pantalla." />
        <Link href="/" replace asChild>
          <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Volver al inicio</Text></Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 20, width: '100%', maxWidth: 680, alignSelf: 'center' },
  button: { padding: 16, minHeight: 48, backgroundColor: palette.primarySoft, borderRadius: 10 },
  link: { color: palette.primary, fontSize: 16, fontWeight: '600' },
});
