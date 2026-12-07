import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '../theme/palette';
export function RemotePage({ children, includeTop = false }: PropsWithChildren<{ includeTop?: boolean }>) {
  return <SafeAreaView style={{ flex: 1 }} edges={includeTop ? ['top', 'bottom', 'left', 'right'] : ['bottom', 'left', 'right']}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={remoteStyles.content}>{children}</ScrollView></SafeAreaView>;
}
export function RemoteButton({ title, onPress, disabled = false }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[remoteStyles.button, disabled && { opacity: 0.6 }]}><Text style={remoteStyles.buttonText}>{title}</Text></Pressable>;
}
export function RemoteFeedback({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
  return <>{loading && <ActivityIndicator accessibilityLabel="Cargando datos reales" color={palette.primary} />}
    {!!error && <><Text accessibilityRole="alert" style={remoteStyles.error}>{error}</Text><RemoteButton title="Reintentar" onPress={retry} /></>}</>;
}
export const remoteStyles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 48, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  title: { color: palette.text, fontSize: 24, fontWeight: '700' },
  body: { color: palette.muted, fontSize: 16, lineHeight: 23 },
  notice: { padding: 14, borderRadius: 12, backgroundColor: palette.notice, color: palette.noticeText, lineHeight: 22 },
  error: { color: '#A12D24', padding: 12, lineHeight: 22 },
  button: { minHeight: 50, padding: 16, borderRadius: 12, backgroundColor: palette.primary },
  buttonText: { color: palette.onPrimary, fontWeight: '700', textAlign: 'center', fontSize: 16 },
  input: { minHeight: 50, padding: 12, borderWidth: 1, borderColor: palette.border, borderRadius: 10, backgroundColor: palette.surface, color: palette.text, fontSize: 17 },
  card: { padding: 16, gap: 8, borderRadius: 12, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
});
