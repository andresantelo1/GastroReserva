import { StyleSheet, Text, View } from 'react-native';
import { palette } from '../theme/palette';

type EmptyStateProps = Readonly<{ titulo: string; mensaje: string }>;

export function EmptyState({ titulo, mensaje }: EmptyStateProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{titulo}</Text>
      <Text style={styles.message}>{mensaje}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.primarySoft, borderRadius: 14, padding: 20, gap: 8 },
  title: { color: palette.text, fontSize: 17, fontWeight: '700' },
  message: { color: palette.muted, fontSize: 15, lineHeight: 22 },
});
