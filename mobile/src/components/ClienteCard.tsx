import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Cliente } from '../models/gastroreserva';
import { palette } from '../theme/palette';

type ClienteCardProps = Readonly<{
  cliente: Cliente;
  cantidadReservas: number;
  seleccionado: boolean;
  alSeleccionar: () => void;
  ayudaAccesible?: string;
}>;

export function ClienteCard({ cliente, cantidadReservas, seleccionado, alSeleccionar, ayudaAccesible = 'Muestra sus reservas debajo de la lista de clientes' }: ClienteCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${cliente.nombre}, ${cliente.activo ? 'activo' : 'inactivo'}, ${cantidadReservas} reservas`}
      accessibilityHint={ayudaAccesible}
      accessibilityState={{ selected: seleccionado }}
      onPress={alSeleccionar}
      style={({ pressed }) => [styles.card, seleccionado && styles.selected, pressed && styles.pressed]}
    >
      <View style={styles.heading}>
        <Text style={styles.name}>{cliente.nombre}</Text>
        <Text style={styles.status}>{cliente.activo ? 'Activo' : 'Inactivo'}</Text>
      </View>
      <Text style={styles.email}>{cliente.email}</Text>
      <Text style={styles.detail}>{cantidadReservas} {cantidadReservas === 1 ? 'reserva' : 'reservas'} · {seleccionado ? 'Seleccionado' : 'Ver detalle'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 48, backgroundColor: palette.surface, borderWidth: 2, borderColor: palette.border, borderRadius: 14, padding: 16, gap: 7 },
  selected: { borderColor: palette.primary, backgroundColor: palette.primarySoft },
  pressed: { opacity: 0.75 },
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  name: { flexGrow: 1, flexShrink: 1, color: palette.text, fontSize: 17, fontWeight: '700' },
  status: { color: palette.muted, fontSize: 13, fontWeight: '600' },
  email: { color: palette.muted, fontSize: 14 },
  detail: { color: palette.primary, fontSize: 14, fontWeight: '600' },
});
