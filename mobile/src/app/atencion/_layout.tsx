import { Stack } from 'expo-router';
import { RoleGate } from '../../components/AppUi';
import { palette } from '../../theme/palette';
export default function AtencionLayout() {
  return <RoleGate rol="MESERO"><Stack screenOptions={{ headerStyle: { backgroundColor: palette.primary }, headerTintColor: palette.onPrimary, contentStyle: { backgroundColor: palette.background } }}>
    <Stack.Screen name="index" options={{ title: 'GastroReserva · Atención' }} />
    <Stack.Screen name="abrir" options={{ title: 'Mesa sin reserva' }} />
    <Stack.Screen name="pedido/[id]" options={{ title: 'Pedido de la mesa' }} />
    <Stack.Screen name="carta" options={{ title: 'Carta disponible' }} />
  </Stack></RoleGate>;
}
