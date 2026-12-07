import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { palette } from '../theme/palette';

type Props = Readonly<{ destinoSiNoHayHistorial: '/' | '/clientes' | '/reservas' }>;

export function ReturnButton({ destinoSiNoHayHistorial }: Props) {
  const router = useRouter();
  function regresar() {
    if (router.canGoBack()) router.back();
    else router.replace(destinoSiNoHayHistorial);
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={regresar}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}>
      <Text style={styles.text}>← Volver</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: palette.primarySoft },
  text: { color: palette.primary, fontSize: 16, fontWeight: '600' },
});
