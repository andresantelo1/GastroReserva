import { Link } from 'expo-router';
import { Pressable } from 'react-native';
import type { Reserva } from '../models/gastroreserva';
import { ReservaCard } from './ReservaCard';

type Props = Readonly<{ reserva: Reserva; nombreCliente: string }>;

export function ReservaNavegable({ reserva, nombreCliente }: Props) {
  return (
    <Link href={{ pathname: '/reservas/[id]', params: { id: String(reserva.id) } }} asChild>
      <Pressable accessibilityRole="link"
        accessibilityLabel={`Ver detalle de reserva #${reserva.id}, ${nombreCliente}, mesa ${reserva.mesaNumero}`}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <ReservaCard reserva={reserva} nombreCliente={nombreCliente} />
      </Pressable>
    </Link>
  );
}
