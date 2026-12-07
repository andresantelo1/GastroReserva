import { StyleSheet, Text, View } from 'react-native';
import { palette } from '../theme/palette';

type MetricCardProps = Readonly<{ etiqueta: string; valor: number }>;

export function MetricCard({ etiqueta, valor }: MetricCardProps) {
  return (
    <View accessible accessibilityLabel={`${etiqueta}: ${valor}`} style={styles.card}>
      <Text style={styles.value}>{valor}</Text>
      <Text style={styles.label}>{etiqueta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 120, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: 16, padding: 18, gap: 4 },
  value: { color: palette.primary, fontSize: 30, fontWeight: '800' },
  label: { color: palette.muted, fontSize: 15 },
});
