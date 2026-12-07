import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Seccion } from '../models/gastroreserva';
import { palette } from '../theme/palette';

type TabSelectorProps = Readonly<{
  seccion: Seccion;
  alCambiar: (seccion: Seccion) => void;
}>;

const opciones: ReadonlyArray<{ id: Seccion; titulo: string }> = [
  { id: 'clientes', titulo: 'Clientes' },
  { id: 'reservas', titulo: 'Reservas' },
];

export function TabSelector({ seccion, alCambiar }: TabSelectorProps) {
  return (
    <View style={styles.container}>
      {opciones.map((opcion) => {
        const seleccionado = seccion === opcion.id;
        return (
          <Pressable
            key={opcion.id}
            accessibilityRole="button"
            accessibilityLabel={`Ver ${opcion.titulo.toLowerCase()}`}
            accessibilityState={{ selected: seleccionado }}
            onPress={() => alCambiar(opcion.id)}
            style={({ pressed }) => [styles.button, seleccionado && styles.selected, pressed && styles.pressed]}
          >
            <Text style={[styles.text, seleccionado && styles.selectedText]}>{opcion.titulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { flex: 1, minWidth: 120, minHeight: 48, justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: palette.primary },
  selected: { backgroundColor: palette.primary },
  pressed: { opacity: 0.75 },
  text: { color: palette.primary, fontSize: 16, fontWeight: '700' },
  selectedText: { color: palette.onPrimary },
});
