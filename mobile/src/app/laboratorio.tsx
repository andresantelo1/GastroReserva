import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MetricCard } from '../components/MetricCard';
import { useGastroReservaStats } from '../hooks/useGastroReservaStats';
import { palette } from '../theme/palette';

export default function LaboratorioScreen() {
  const resumen = useGastroReservaStats();
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>GUÍA 12 · COPIA LOCAL Y PENDIENTES</Text>
        <Text accessibilityRole="header" style={styles.title}>GastroReserva Mobile</Text>
        <Text style={styles.body}>Cada encuentro empieza con una mesa.</Text>
        <Text style={styles.notice}>Estos indicadores son locales. “Datos reales” tiene clientes y reservas guardados, con acceso administrativo separado. Diagnóstico comprueba la conexión.</Text>
        <Text style={styles.body}>Clientes y reservas en memoria. Podés crear, corregir y cancelar reservas de prueba. Al recargar se recuperan los ejemplos iniciales.</Text>
        <View style={styles.metrics}>
          <MetricCard etiqueta="Clientes" valor={resumen.clientes} />
          <MetricCard etiqueta="Reservas" valor={resumen.reservas} />
        </View>
        <View style={styles.metrics}>
          <MetricCard etiqueta="Clientes sin reservas" valor={resumen.sinReservas} />
          <MetricCard etiqueta="Reservas vigentes" valor={resumen.vigentes} />
        </View>
        <Text style={styles.body}>Los indicadores siguen los cambios de esta sesión. Las canceladas cuentan en el total, pero no como vigentes.</Text>
        <Link href="/remoto" asChild>
          <Pressable accessibilityRole="link" style={styles.card}>
            <Text style={styles.link}>Datos reales →</Text>
            <Text style={styles.body}>Clientes y reservas en PostgreSQL. Laboratorio con acceso ADMINISTRADOR o HOST.</Text>
          </Pressable>
        </Link>
        <Link href="/diagnostico" asChild>
          <Pressable accessibilityRole="link" style={styles.card}>
            <Text style={styles.link}>Diagnóstico del backend →</Text>
            <Text style={styles.body}>Probá la conexión real con GastroReserva sin modificar datos.</Text>
          </Pressable>
        </Link>
        <Link href="/clientes" asChild>
          <Pressable accessibilityRole="link" style={styles.card}>
            <Text style={styles.link}>Explorar clientes →</Text>
            <Text style={styles.body}>Abrí una ficha y consultá sus reservas de ejemplo.</Text>
          </Pressable>
        </Link>
        <Link href="/reservas" asChild>
          <Pressable accessibilityRole="link" style={styles.card}>
            <Text style={styles.link}>Explorar reservas →</Text>
            <Text style={styles.body}>Mesa, horario, personas y cliente de cada reserva.</Text>
          </Pressable>
        </Link>
        <Link href="/ayuda" asChild>
          <Pressable accessibilityRole="link" style={styles.card}>
            <Text style={styles.link}>Acerca de la práctica →</Text>
            <Text style={styles.body}>Cómo funciona y cómo probar los casos de error.</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  eyebrow: { color: palette.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { color: palette.text, fontSize: 30, fontWeight: '800' },
  body: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  notice: { color: palette.noticeText, backgroundColor: palette.notice, padding: 14, borderRadius: 12, lineHeight: 21 },
  metrics: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  card: { minHeight: 48, padding: 18, gap: 8, backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 14 },
  link: { color: palette.primary, fontSize: 18, fontWeight: '700' },
});
