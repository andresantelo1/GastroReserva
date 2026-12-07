import { StyleSheet, Text, View } from 'react-native';
import type { EstadoReserva, Reserva } from '../models/gastroreserva';
import { palette } from '../theme/palette';

type ReservaCardProps = Readonly<{ reserva: Reserva; nombreCliente: string }>;

const etiquetas: Record<EstadoReserva, string> = {
  SOLICITADA: 'Solicitada', CONFIRMADA: 'Confirmada', SENTADA: 'Sentada',
  FINALIZADA: 'Finalizada', CANCELADA: 'Cancelada', NO_SHOW: 'No asistió',
};

export function ReservaCard({ reserva, nombreCliente }: ReservaCardProps) {
  // Fecha de calendario, sin convertir a UTC ni cambiar de día por la zona horaria.
  const fechaVisible = reserva.fecha.split('-').reverse().join('/');
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>Reserva #{reserva.id} · Mesa {reserva.mesaNumero}</Text>
        <Text style={styles.badge}>{etiquetas[reserva.estado]}</Text>
      </View>
      <Text style={styles.owner}>{nombreCliente}</Text>
      <Text style={styles.detail}>{fechaVisible} · {reserva.horaInicio}–{reserva.horaFin}</Text>
      <Text style={styles.detail}>{reserva.cantidadPersonas} {reserva.cantidadPersonas === 1 ? 'persona' : 'personas'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: 14, padding: 16, gap: 8 },
  heading: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  title: { flexGrow: 1, flexShrink: 1, color: palette.text, fontSize: 16, fontWeight: '700' },
  badge: { color: palette.primary, backgroundColor: palette.primarySoft, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, fontSize: 12, fontWeight: '700' },
  owner: { color: palette.text, fontSize: 15, fontWeight: '600' },
  detail: { color: palette.muted, fontSize: 14, lineHeight: 20 },
});
